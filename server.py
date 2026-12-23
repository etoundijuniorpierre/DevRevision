#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
RévisionDev - serveur local.

- Sert l'interface web.
- Exécute le code des exercices sur VOTRE machine (uniquement sur 127.0.0.1) :
  Python, Java, Kotlin, C, C++, Rust, Go, C#, Dart, Bash, Node.
- Enregistre la progression dans une base SQLite : progression.db (à côté de ce fichier).
- Installe les outils manquants (winget sous Windows, pip pour les bibliothèques Python).
- Garde une copie locale des bibliothèques de l'interface (dossier vendor/) : la plateforme marche hors ligne.
- Sauvegarde la base chaque jour dans sauvegardes/.

Lancement :  python server.py                    (ouvre le navigateur)
             python server.py --no-browser --port 8765
             python server.py --preparer         (télécharge les bibliothèques du mode hors ligne, puis s'arrête)
             python server.py --db autre.db      (utilise une autre base de progression)
Compatible Python 3.7+ (bibliothèque standard uniquement).
"""
import base64
import glob
import hashlib
import http.server
import io
import json
import os
import re
import shutil
import socket
import sqlite3
import subprocess
import sys
import tarfile
import tempfile
import threading
import time
import urllib.request
import webbrowser
import zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.abspath(__file__))
OUTILS = os.path.join(ROOT, "outils")              # outils téléchargés par la plateforme (Kotlin…)
DB_PATH = os.environ.get("RD_DB") or os.path.join(ROOT, "progression.db")
VENDOR = os.path.join(ROOT, "vendor")              # bibliothèques de l'interface, embarquées pour le hors ligne
HOST = "127.0.0.1"
PORT = 8765
MAX_BODY = 4 * 1024 * 1024    # 4 Mo max par requête
MAX_OUTPUT = 200 * 1024       # 200 Ko de sortie max
NO_WINDOW = 0x08000000 if os.name == "nt" else 0
WIN = os.name == "nt"
EXE = ".exe" if WIN else ""
KOTLIN_URL = "https://github.com/JetBrains/kotlin/releases/download/v2.1.10/kotlin-compiler-2.1.10.zip"


# =====================================================================
#  Détection des outils
# =====================================================================
TROP_LENT = "installé (version non lue : machine très chargée)"


def _version(cmd, env=None):
    try:
        p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=25, creationflags=NO_WINDOW, env=env)
        out = p.stdout.decode("utf-8", "replace").strip().splitlines()
        out = [l for l in out if not l.startswith("Picked up")]
        return out[0] if out else "?"
    except subprocess.TimeoutExpired:
        return TROP_LENT        # le programme existe, la machine est chargée : ce n'est pas un outil absent
    except Exception:
        return None


def refresh_path():
    """Relit le PATH depuis le registre (Windows) : un outil installé pendant que le serveur tourne devient visible."""
    if not WIN:
        return
    try:
        import winreg
        parts = []
        for hive, key in ((winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
                          (winreg.HKEY_CURRENT_USER, r"Environment")):
            try:
                with winreg.OpenKey(hive, key) as k:
                    v, _ = winreg.QueryValueEx(k, "Path")
                    parts += [os.path.expandvars(x) for x in v.split(";") if x.strip()]
            except OSError:
                pass
        links = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "WinGet", "Links")
        parts.append(links)
        cur = os.environ.get("PATH", "").split(";")
        merged = []
        for p in cur + parts:
            if p and p not in merged:
                merged.append(p)
        os.environ["PATH"] = ";".join(merged)
    except Exception:
        pass


def _first(paths):
    for p in paths:
        if p and os.path.isfile(p):
            return p
    return None


def _globs(*patterns):
    out = []
    for pat in patterns:
        out += sorted(glob.glob(os.path.expandvars(pat)), reverse=True)
    return out


def _java_major(javac):
    """Version lue dans le fichier « release » du JDK (immédiat), sinon demandée à javac."""
    v = ""
    try:
        with open(os.path.join(os.path.dirname(os.path.dirname(javac)), "release"), encoding="utf-8", errors="replace") as fh:
            m = re.search(r'^JAVA_VERSION="([^"]+)"', fh.read(), re.M)
            v = "javac " + m.group(1) if m else ""
    except OSError:
        pass
    v = v or _version([javac, "-version"]) or ""
    m = re.search(r"(\d+)(?:\.(\d+))?", v)
    if not m:
        return 0, v
    major = int(m.group(1))
    if major == 1 and m.group(2):
        major = int(m.group(2))
    return major, v


def find_jdk():
    cands = []
    w = shutil.which("javac")
    if w:
        cands.append(os.path.realpath(w))
    if WIN:
        cands += _globs(r"C:\Program Files\Eclipse Adoptium\jdk-*\bin\javac.exe",
                        r"C:\Program Files\Microsoft\jdk-*\bin\javac.exe",
                        r"C:\Program Files\Java\jdk*\bin\javac.exe",
                        r"C:\Program Files\Zulu\zulu*\bin\javac.exe")
    best = None
    for c in dict.fromkeys(cands):
        major, v = _java_major(c)
        java = os.path.join(os.path.dirname(c), "java" + EXE)
        if os.path.exists(java) and (best is None or major > best[0]):
            best = (major, c, java, v)
    return best


def find_dotnet():
    cands = []
    if WIN:
        cands.append(r"C:\Program Files\dotnet\dotnet.exe")
    w = shutil.which("dotnet")
    if w:
        cands.append(w)
    cands.append(os.path.expanduser("~/.dotnet/dotnet" + EXE))
    for d in dict.fromkeys(cands):
        if not os.path.isfile(d):
            continue
        try:
            p = subprocess.run([d, "--list-sdks"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                               timeout=25, creationflags=NO_WINDOW)
            sdks = [l for l in p.stdout.decode("utf-8", "replace").splitlines() if l.strip()]
        except subprocess.TimeoutExpired:       # machine très chargée : on lit les dossiers à la place
            base = os.path.join(os.path.dirname(d), "sdk")
            sdks = ["%s [%s]" % (v, base) for v in sorted(os.listdir(base) if os.path.isdir(base) else [],
                                                          key=lambda v: [int(x) for x in re.findall(r"\d+", v)])
                    if os.path.isfile(os.path.join(base, v, "dotnet.dll"))]
        except Exception:
            sdks = []
        if not sdks:
            continue
        m = re.match(r"(\S+)\s+\[(.+)\]", sdks[-1].strip())
        if not m:
            continue
        ver, base = m.group(1), m.group(2)
        root = os.path.dirname(base)
        major = ver.split(".")[0]
        info = {"dotnet": d, "version": ".NET SDK " + ver, "root": root, "major": major}
        csc = os.path.join(base, ver, "Roslyn", "bincore", "csc.dll")
        refs = _globs(os.path.join(root, "packs", "Microsoft.NETCore.App.Ref", major + ".*", "ref", "net" + major + ".0"))
        rts = _globs(os.path.join(root, "shared", "Microsoft.NETCore.App", major + ".*"))
        if os.path.isfile(csc) and refs and rts:
            info.update({"csc": csc, "refs": glob.glob(os.path.join(refs[0], "*.dll")),
                         "runtime": os.path.basename(rts[0])})
        return info
    return None


def find_gcc():
    cands = []
    if WIN:
        cands += _globs(r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\BrechtSanders.WinLibs*\mingw64\bin\gcc.exe",
                        r"C:\msys64\ucrt64\bin\gcc.exe", r"C:\msys64\mingw64\bin\gcc.exe", r"C:\mingw64\bin\gcc.exe")
    w = shutil.which("gcc")
    if w:
        cands.append(w)
    g = _first(cands)
    if not g:
        return None
    gpp = os.path.join(os.path.dirname(g), "g++" + EXE)
    return {"gcc": g, "gpp": gpp if os.path.isfile(gpp) else shutil.which("g++"), "bin": os.path.dirname(g)}


def _d_java():
    jdk = find_jdk()
    if jdk:
        return {"java": {"javac": jdk[1], "java": jdk[2], "version": jdk[3], "major": jdk[0],
                         "home": os.path.dirname(os.path.dirname(jdk[1]))}}


def _d_simple(key, path, args, make):
    """Outil détecté par son chemin, puis confirmé en lui demandant sa version."""
    v = _version([path] + args) if path else None
    return {key: dict(make(path), version=v)} if v else None


def _d_node():
    r = _d_simple("node", shutil.which("node"), ["--version"], lambda p: {"cmd": [p]})
    if r:
        r["node"]["version"] = "Node " + r["node"]["version"]
    return r


def _d_dart():
    dart = _first([shutil.which("dart"), shutil.which("dart.bat")] +
                  (_globs(r"C:\Program Files\Dart\dart-sdk\bin\dart.exe", r"C:\tools\dart-sdk\bin\dart.exe",
                          r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\Google.DartSDK*\dart-sdk\bin\dart.exe") if WIN else []))
    return _d_simple("dart", dart, ["--version"], lambda p: {"cmd": [p, "run"]})


def _d_gcc():
    g = find_gcc()
    v = _version([g["gcc"], "--version"]) if g else None
    if not v:
        return None
    out = {"c": {"cc": g["gcc"], "bin": g["bin"], "version": v}}
    if g["gpp"]:
        out["cpp"] = {"cxx": g["gpp"], "bin": g["bin"], "version": v.replace("gcc", "g++")}
    return out


def _d_rust():
    rustc = _first([shutil.which("rustc"), os.path.expanduser("~/.cargo/bin/rustc" + EXE)] +
                   (_globs(r"C:\Program Files\Rust*\bin\rustc.exe") if WIN else []))
    return _d_simple("rust", rustc, ["--version"], lambda p: {"rustc": p})


def _d_go():
    go = _first([shutil.which("go")] + ([r"C:\Program Files\Go\bin\go.exe"] if WIN else ["/usr/local/go/bin/go"]))
    return _d_simple("go", go, ["version"], lambda p: {"go": p})


def _d_csharp():
    dn = find_dotnet()
    return {"csharp": dn} if dn else None


def _d_kotlin():
    kotlinc = _first([shutil.which("kotlinc"), shutil.which("kotlinc.bat"),
                      os.path.join(OUTILS, "kotlinc", "bin", "kotlinc.bat" if WIN else "kotlinc")])
    if not kotlinc:
        return None
    v = "kotlinc"
    try:        # build.txt évite de démarrer une machine virtuelle Java juste pour lire la version
        with open(os.path.join(os.path.dirname(os.path.dirname(kotlinc)), "build.txt"), encoding="utf-8") as fh:
            v = "kotlinc " + fh.read().strip()
    except OSError:
        pass
    return {"kotlin": {"kotlinc": kotlinc, "version": v}}


def _d_bash():
    bash = _first(([r"C:\Program Files\Git\bin\bash.exe", r"C:\Program Files (x86)\Git\bin\bash.exe"] if WIN else []) +
                  ([] if WIN else [shutil.which("bash")]))
    return _d_simple("bash", bash, ["--version"], lambda p: {"bash": p})


def _d_docker():
    out = {}
    docker, kubectl = shutil.which("docker"), shutil.which("kubectl")
    if docker:
        out["docker"] = {"docker": docker, "version": _version([docker, "--version"]) or "Docker"}
    if kubectl:
        out["kubectl"] = {"kubectl": kubectl, "version": "kubectl"}
    return out


def detect_tools():
    """Tous les outils sont cherchés en même temps : le démarrage dure le temps du plus lent, pas la somme."""
    refresh_path()
    tools = {"python": {"cmd": [sys.executable, "-X", "utf8"], "version": "Python %d.%d.%d" % sys.version_info[:3]}}
    finders = [_d_java, _d_node, _d_dart, _d_gcc, _d_rust, _d_go, _d_csharp, _d_kotlin, _d_bash, _d_docker]
    with ThreadPoolExecutor(len(finders)) as pool:
        for found in pool.map(lambda f: f(), finders):
            tools.update(found or {})
    if "java" not in tools:
        tools.pop("kotlin", None)
    return tools


def _java_env(tools):
    env = dict(ENV)
    if "java" in tools:
        env["JAVA_HOME"] = tools["java"]["home"]
        env["PATH"] = os.path.dirname(tools["java"]["java"]) + os.pathsep + env.get("PATH", "")
    return env


_PYMODS = {}


def py_modules(*names):
    """Bibliothèques Python présentes (résultat gardé en mémoire, vidé après une installation)."""
    if names not in _PYMODS:
        code = "import importlib.util as u;print(','.join(m for m in %r if u.find_spec(m)))" % (names,)
        try:
            p = subprocess.run([sys.executable, "-c", code], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                               timeout=60, creationflags=NO_WINDOW)
            _PYMODS[names] = [x for x in p.stdout.decode().strip().split(",") if x]
        except Exception:
            return []
    return _PYMODS[names]


def docker_running():
    if "docker" not in TOOLS:
        return False
    try:
        p = subprocess.run([TOOLS["docker"]["docker"], "info", "--format", "{{.ServerVersion}}"],
                           stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=8, creationflags=NO_WINDOW)
        return p.returncode == 0 and bool(p.stdout.strip())
    except Exception:
        return False


TOOLS = {}
ENV = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1", NO_COLOR="1", PYTHON_COLORS="0",
           JAVA_TOOL_OPTIONS="-Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8", DOTNET_CLI_TELEMETRY_OPTOUT="1",
           DOTNET_NOLOGO="1", DOTNET_SKIP_FIRST_TIME_EXPERIENCE="1")


# =====================================================================
#  Installation automatique des outils manquants
# =====================================================================
CATALOG = {
    # clé : (libellé, langages débloqués, méthode)
    "java":   {"label": "JDK 21 (Java, Kotlin)", "langs": ["java"], "winget": "EclipseAdoptium.Temurin.21.JDK",
               "apt": "openjdk-21-jdk", "brew": "openjdk@21", "size": "190 Mo"},
    "gcc":    {"label": "GCC (C et C++)", "langs": ["c", "cpp"], "winget": "BrechtSanders.WinLibs.POSIX.UCRT",
               "apt": "build-essential", "brew": "gcc", "size": "260 Mo"},
    "rust":   {"label": "Rust", "langs": ["rust"], "winget": "Rustlang.Rust.GNU", "apt": "rustc", "brew": "rust", "size": "350 Mo"},
    "go":     {"label": "Go", "langs": ["go"], "winget": "GoLang.Go", "apt": "golang", "brew": "go", "size": "75 Mo"},
    "dotnet": {"label": ".NET 8 SDK (C#)", "langs": ["csharp"], "winget": "Microsoft.DotNet.SDK.8",
               "apt": "dotnet-sdk-8.0", "brew": "dotnet-sdk", "size": "230 Mo"},
    "kotlin": {"label": "Kotlin (compilateur)", "langs": ["kotlin"], "zip": KOTLIN_URL, "needs": "java", "size": "80 Mo"},
    "dart":   {"label": "Dart SDK", "langs": ["dart"], "winget": "Google.DartSDK", "brew": "dart-lang/dart/dart", "size": "220 Mo"},
    "bash":   {"label": "Bash (Git pour Windows)", "langs": ["bash"], "winget": "Git.Git", "apt": "bash", "size": "65 Mo"},
    "node":   {"label": "Node.js", "langs": ["node"], "winget": "OpenJS.NodeJS.LTS", "apt": "nodejs", "brew": "node", "size": "30 Mo"},
    "docker": {"label": "Docker Desktop", "langs": ["docker"], "winget": "Docker.DockerDesktop", "brew": "--cask docker", "size": "600 Mo"},
    "ml":     {"label": "NumPy, pandas, scikit-learn (IA)", "langs": ["ml"], "pip": ["numpy", "pandas", "scikit-learn"], "size": "120 Mo"},
    "torch":  {"label": "PyTorch (entraîner de vrais réseaux de neurones)", "langs": ["torch"], "pip": ["torch"], "size": "900 Mo", "optionnel": True},
    "kubectl": {"label": "kubectl (client Kubernetes)", "langs": ["kubectl"], "winget": "Kubernetes.kubectl", "brew": "kubectl", "size": "60 Mo", "optionnel": True},
}
CATALOG["docker"]["optionnel"] = True     # les exercices Docker sont simulés : moteur réel facultatif, redémarrage nécessaire
CATALOG["node"]["optionnel"] = True       # JavaScript s'exécute dans le navigateur
INSTALLS = {}          # clé -> {"state": "running|done|error", "log": [...], "t": ...}
INSTALL_LOCK = threading.Lock()


def _tool_ok(key):
    if key == "ml":
        return len(py_modules("numpy", "pandas", "sklearn")) == 3
    if key == "torch":
        return bool(py_modules("torch"))
    return all(l in TOOLS for l in CATALOG[key]["langs"])


def tools_status():
    out = {}
    for k, c in CATALOG.items():
        st = INSTALLS.get(k, {})
        out[k] = {"label": c["label"], "langs": c["langs"], "ok": _tool_ok(k), "size": c.get("size"),
                  "optionnel": bool(c.get("optionnel")), "needs": c.get("needs"), "state": st.get("state"), "log": st.get("log", [])[-12:],
                  "how": "winget" if c.get("winget") and WIN else "pip" if c.get("pip") else "zip" if c.get("zip") else "manuel"}
        if k == "docker" and out[k]["ok"]:
            out[k]["running"] = docker_running()
        # Java trop ancien : il fonctionne, mais les exercices modernes (records, switch, var, text blocks) demandent Java 17+.
        if k == "java" and out[k]["ok"] and TOOLS.get("java", {}).get("major", 99) < 17:
            out[k]["upgrade"] = "Java %s détecté : les exercices récents (records, switch moderne, blocs de texte) demandent Java 17 ou plus." % TOOLS["java"]["major"]
    if not WIN:
        for k, c in CATALOG.items():
            if c.get("apt") or c.get("brew"):
                out[k]["manual"] = "sudo apt install %s   ou   brew install %s" % (c.get("apt", "?"), c.get("brew", "?"))
    return out


def _install_worker(key):
    global TOOLS
    c = CATALOG[key]
    st = INSTALLS[key]
    log = st["log"]

    def run(cmd, timeout=1800):
        log.append("$ " + " ".join(cmd))
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, creationflags=NO_WINDOW, env=ENV)
        t0 = time.time()
        for raw in iter(p.stdout.readline, b""):
            line = raw.decode("utf-8", "replace").rstrip()
            line = re.sub(r"[\x00-\x08\x0b-\x1f]", "", line).strip()
            if line and not re.match(r"^[-\\|/ █▒░]+$", line):
                log.append(line[:300])
            if time.time() - t0 > timeout:
                p.kill()
                log.append("Temps limite dépassé.")
                return -1
        return p.wait()

    try:
        if c.get("pip"):
            code = run([sys.executable, "-m", "pip", "install", "--user", "--disable-pip-version-check"] + c["pip"])
        elif c.get("zip"):
            if "java" not in TOOLS:
                raise RuntimeError("Installez d'abord le JDK (Java) : Kotlin en a besoin.")
            os.makedirs(OUTILS, exist_ok=True)
            dest = os.path.join(OUTILS, "kotlin.zip")
            log.append("Téléchargement de " + c["zip"])
            urllib.request.urlretrieve(c["zip"], dest)
            log.append("Extraction dans " + OUTILS)
            with zipfile.ZipFile(dest) as z:
                z.extractall(OUTILS)
            os.remove(dest)
            if not WIN:
                for f in glob.glob(os.path.join(OUTILS, "kotlinc", "bin", "*")):
                    os.chmod(f, 0o755)
            code = 0
        elif c.get("winget") and WIN:
            if not shutil.which("winget"):
                raise RuntimeError("winget est introuvable. Installez « App Installer » depuis le Microsoft Store, ou installez l'outil à la main.")
            code = run(["winget", "install", "--id", c["winget"], "-e", "--silent",
                        "--accept-source-agreements", "--accept-package-agreements", "--disable-interactivity"])
            if code not in (0, -1978335189, -1978335135):   # 0 = ok ; déjà installé / pas de mise à jour
                log.append("winget a renvoyé le code %s." % code)
        else:
            raise RuntimeError("Installation automatique indisponible sur ce système. Commande : " +
                               "sudo apt install %s  (ou brew install %s)" % (c.get("apt", "?"), c.get("brew", "?")))
        log.append("Détection des outils…")
        TOOLS = detect_tools()
        ok = _tool_ok(key)
        st["state"] = "done" if ok else "error"
        log.append("✔ Installé et détecté." if ok else
                   "L'outil n'est pas encore détecté. Fermez puis relancez la plateforme (Lancer.bat) ; si besoin, redémarrez Windows.")
    except Exception as e:
        st["state"] = "error"
        log.append("Erreur : %s" % e)


INSTALL_QUEUE = []


def _size_mo(key):
    m = re.search(r"(\d+)", CATALOG[key].get("size") or "")
    return int(m.group(1)) if m else 0


def _install_loop():
    """Une installation à la fois : winget et l'installateur Windows refusent d'en mener deux en parallèle."""
    while True:
        with INSTALL_LOCK:
            if not INSTALL_QUEUE:
                return
            key = INSTALL_QUEUE[0]
            INSTALLS[key]["state"] = "running"
        _install_worker(key)
        _PYMODS.clear()
        with INSTALL_LOCK:
            INSTALL_QUEUE.pop(0)


def _to_install(key):
    """Vrai si l'outil manque, ou si c'est un Java trop ancien. Un outil déjà en place n'est jamais réinstallé ni remplacé."""
    return not _tool_ok(key) or (key == "java" and TOOLS.get("java", {}).get("major", 99) < 17)


def start_install(*keys):
    """Ajoute des outils (et leurs dépendances) à la file. Renvoie ceux qui sont réellement ajoutés."""
    todo = []
    for key in keys:
        if key not in CATALOG:
            return {"error": "outil inconnu : %s" % key}
        dep = CATALOG[key].get("needs")
        for k in ([dep] if dep else []) + [key]:
            if k not in todo and (_to_install(k) if k == key else not _tool_ok(k)):
                todo.append(k)
    if not todo:
        return {"state": "ok", "added": []}        # tout est déjà là
    need = sum(_size_mo(k) for k in todo) * 3      # téléchargement + extraction + marge
    free = shutil.disk_usage(ROOT).free // (1024 * 1024)
    if todo and free < need + 500:
        return {"error": "Espace disque insuffisant : %d Mo libres, environ %d Mo nécessaires." % (free, need + 500)}
    with INSTALL_LOCK:
        idle = not INSTALL_QUEUE
        added = [k for k in todo if k not in INSTALL_QUEUE]
        for k in added:
            INSTALLS[k] = {"state": "queued", "log": [], "t": time.time()}
            INSTALL_QUEUE.append(k)
    if idle and added:
        threading.Thread(target=_install_loop, daemon=True).start()
    return {"state": "running", "added": added}


def prepare_tools(keys):
    """Préparation automatique d'une technologie : installe seulement ce qui manque et qui n'a pas déjà échoué."""
    todo = [k for k in keys if k in CATALOG and not _tool_ok(k) and INSTALLS.get(k, {}).get("state") != "error"
            and (CATALOG[k].get("winget") and WIN or CATALOG[k].get("pip") or CATALOG[k].get("zip"))]
    return start_install(*todo) if todo else {"state": "ok", "added": []}


# =====================================================================
#  Mode hors ligne : bibliothèques de l'interface copiées dans vendor/
# =====================================================================
NPM = "https://registry.npmjs.org/%s/-/%s-%s.tgz"
_CM = ["lib/codemirror.js", "lib/codemirror.css", "theme/material-darker.css", "addon/mode/simple.js", "addon/edit/matchbrackets.js",
       "addon/edit/closebrackets.js", "addon/comment/comment.js", "addon/selection/active-line.js", "addon/runmode/runmode.js"] + \
      ["mode/%s/%s.js" % (m, m) for m in ("python", "clike", "javascript", "xml", "jsx", "dart", "go", "rust", "shell", "yaml", "dockerfile", "sql", "css", "htmlmixed")]
# (paquet, version, empreinte sha512 publiée par npm, fichiers gardés : liste ou expression régulière)
VENDORS = [
    ("codemirror", "5.65.16", "sha512-br21LjYmSlVL0vFCPWPfhzUCT34FM/pAdK7rRIZwa0rrtrIdotvP4Oh4GUHsu2E3IrQMCfRkL/fN3ytMNxVQvg==", _CM),
    ("typescript", "5.6.3", "sha512-hjcS1mhfuyi4WW8IWtjP7brDrG2cuDZukyrYrSauoXGNgx0S7zceP07adYkJycEr56BOUTNPzbInooiN3fn1qw==", r"lib/(typescript\.js|lib\.(es\d[\w.]*|decorators[\w.]*)\.d\.ts)$"),
    ("react", "18.3.1", "sha512-wS+hAgJShR0KhEvPJArfuPVN1+Hz1t0Y6n5jLrGQbkb4urgPE/0Rve+1kMB1v/oWgHgm4WIcV+i7F2pTVj+2iQ==", ["umd/react.development.js"]),
    ("scheduler", "0.23.2", "sha512-UOShsPwz7NrMUqhR6t0hWjFduvOzbtv7toDH1/hIrfRNIDBnnBWd0CwJTGvTpngVlmwGCdP9/Zl/tVrDqcuYzQ==", ["umd/scheduler.development.js", "umd/scheduler-unstable_mock.development.js"]),
    ("react-test-renderer", "18.3.1", "sha512-KkAgygexHUkQqtvvx/otwxtuFu5cVjfzTCtjXLH9boS19/Nbtg84zS7wIQn39G8IlrhThBpQsMKkq5ZHZIYFXA==", ["umd/react-test-renderer.development.js"]),
    ("rxjs", "7.8.1", "sha512-AA3TVj+0A2iuIoQkWEK/tqFjBq2j+6PO6Y0zJcvzLAFhEFIO3HL0vls9hWLncZbAAbK0mar7oZ4V079I/qPMxg==", ["dist/bundles/rxjs.umd.min.js"]),
    ("sql.js", "1.10.3", "sha512-H46aWtQkdyjZwFQgraUruy5h/DyJBbAK3EA/WEMqiqF6PGPfKBSKBj/er3dVyYqVIoYfRf5TFM/loEjtQIrqJg==", ["dist/sql-wasm.js", "dist/sql-wasm.wasm"]),
]
OFFLINE = {"state": None, "log": []}


def vendor_missing():
    """Paquets absents ou incomplets (un fichier témoin « .version » est écrit en dernier)."""
    out = []
    for name, ver, _, _ in VENDORS:
        try:
            with open(os.path.join(VENDOR, name, ".version"), encoding="utf-8") as fh:
                ok = fh.read().strip() == ver
        except OSError:
            ok = False
        if not ok:
            out.append(name)
    return out


def vendor_install(log=print):
    missing = vendor_missing()
    for name, ver, integrity, keep in VENDORS:
        if name not in missing:
            continue
        url = NPM % (name, name, ver)
        log("Téléchargement de %s %s…" % (name, ver))
        with urllib.request.urlopen(url, timeout=60) as r:
            data = r.read()
        got = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
        if got != integrity:
            raise RuntimeError("Empreinte inattendue pour %s : fichier refusé (%s)." % (name, got))
        dest = os.path.join(VENDOR, name)
        shutil.rmtree(dest, ignore_errors=True)
        n = 0
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as tar:
            for m in tar.getmembers():
                rel = m.name.split("/", 1)[-1]
                if not m.isfile() or ".." in rel or rel.startswith("/"):
                    continue
                wanted = re.match(keep, rel) if isinstance(keep, str) else rel in keep
                if not wanted and rel.upper() not in ("LICENSE", "LICENSE.MD", "LICENSE.TXT"):
                    continue
                f = os.path.join(dest, *rel.split("/"))
                os.makedirs(os.path.dirname(f), exist_ok=True)
                with open(f, "wb") as fh:
                    fh.write(tar.extractfile(m).read())
                n += 1
        with open(os.path.join(dest, ".version"), "w", encoding="utf-8") as fh:
            fh.write(ver)
        log("  %d fichiers copiés dans vendor/%s" % (n, name))
    return vendor_missing()


def offline_status():
    miss = vendor_missing()
    size = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(VENDOR) for f in fs) if os.path.isdir(VENDOR) else 0
    return {"ready": not miss, "missing": miss, "packages": ["%s %s" % (v[0], v[1]) for v in VENDORS],
            "size": size, "state": OFFLINE["state"], "log": OFFLINE["log"][-8:]}


def offline_prepare():
    if OFFLINE["state"] == "running":
        return {"state": "running"}
    OFFLINE.update(state="running", log=[])

    def work():
        try:
            vendor_install(OFFLINE["log"].append)
            OFFLINE["state"] = "done"
        except Exception as e:
            OFFLINE["state"] = "error"
            OFFLINE["log"].append("Erreur : %s" % e)
    threading.Thread(target=work, daemon=True).start()
    return {"state": "running"}


def start_docker():
    if "docker" not in TOOLS:
        return {"error": "Docker n'est pas installé."}
    d = TOOLS["docker"]["docker"]
    cands = [os.path.join(os.path.dirname(d), "..", "..", "Docker Desktop.exe"),
             r"C:\Program Files\Docker\Docker\Docker Desktop.exe"]
    exe = _first([os.path.normpath(x) for x in cands])
    if not exe:
        return {"error": "Docker Desktop introuvable : lancez-le depuis le menu Démarrer."}
    subprocess.Popen([exe], creationflags=NO_WINDOW)
    return {"ok": True, "msg": "Docker Desktop démarre (30 à 60 s)."}


# =====================================================================
#  Exécution du code
# =====================================================================
MEMOIRE_MAX = 3 * 1024 ** 3   # mémoire maximale d'un essai (Windows)


def _job(p):
    """Windows : place le programme dans un « job ». Le fermer arrête aussi tous ses programmes enfants."""
    if not WIN:
        return None
    try:
        import ctypes
        from ctypes import wintypes as w

        class Base(ctypes.Structure):
            _fields_ = [("a", ctypes.c_int64), ("b", ctypes.c_int64), ("LimitFlags", w.DWORD), ("c", ctypes.c_size_t),
                        ("d", ctypes.c_size_t), ("e", w.DWORD), ("f", ctypes.c_size_t), ("g", w.DWORD), ("h", w.DWORD)]

        class Ext(ctypes.Structure):
            _fields_ = [("base", Base), ("io", ctypes.c_uint64 * 6), ("ProcessMemoryLimit", ctypes.c_size_t),
                        ("JobMemoryLimit", ctypes.c_size_t), ("i", ctypes.c_size_t), ("j", ctypes.c_size_t)]

        k = ctypes.WinDLL("kernel32", use_last_error=True)
        k.CreateJobObjectW.restype = w.HANDLE
        k.CreateJobObjectW.argtypes = [ctypes.c_void_p, w.LPCWSTR]
        k.SetInformationJobObject.argtypes = [w.HANDLE, ctypes.c_int, ctypes.c_void_p, w.DWORD]
        k.AssignProcessToJobObject.argtypes = [w.HANDLE, w.HANDLE]
        k.CloseHandle.argtypes = [w.HANDLE]
        h = k.CreateJobObjectW(None, None)
        if not h:
            return None
        info = Ext()
        info.base.LimitFlags = 0x2000 | 0x200      # tout arrêter à la fermeture, mémoire totale limitée
        info.JobMemoryLimit = MEMOIRE_MAX
        if k.SetInformationJobObject(h, 9, ctypes.byref(info), ctypes.sizeof(info)) \
                and k.AssignProcessToJobObject(h, int(p._handle)):
            return lambda: k.CloseHandle(h)
        k.CloseHandle(h)
    except (OSError, AttributeError, ImportError):
        pass
    return None


FLOOD = 20 * 1024 * 1024      # au-delà, le programme affiche sans fin : on l'arrête


def _kill_tree(p, fermer=None):
    """Arrête le programme et tous ceux qu'il a lancés."""
    try:
        if fermer:
            fermer()
        elif WIN:
            subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], stdout=subprocess.DEVNULL,
                           stderr=subprocess.DEVNULL, timeout=10, creationflags=NO_WINDOW)
        else:
            os.killpg(p.pid, 9)
    except (OSError, subprocess.SubprocessError):
        pass
    try:
        p.kill()
    except OSError:
        pass


def _run(cmd, cwd, timeout, stdin_text="", env=None):
    start = time.time()
    p = subprocess.Popen(cmd, cwd=cwd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                         env=env or ENV, creationflags=NO_WINDOW, start_new_session=not WIN)
    fermer, verrou = _job(p), threading.Lock()

    def arreter():
        """Une seule fois : ferme le job, ce qui arrête aussi les programmes enfants."""
        nonlocal fermer
        with verrou:
            f, fermer = fermer, None
        return f

    bufs, seen, flood = [bytearray(), bytearray()], [0, 0], threading.Event()

    def lire(k, flux):
        # On garde le début de la sortie et on jette la suite : la mémoire reste bornée.
        try:
            while True:
                bloc = flux.read1(65536)
                if not bloc:
                    return
                seen[k] += len(bloc)
                if len(bufs[k]) < 2 * MAX_OUTPUT:
                    bufs[k] += bloc
                if seen[k] > FLOOD and not flood.is_set():
                    flood.set()
                    _kill_tree(p, arreter())
        except (OSError, ValueError):
            pass

    def ecrire():
        try:
            p.stdin.write(stdin_text.encode("utf-8"))
            p.stdin.close()
        except (OSError, ValueError):
            pass

    fils = [threading.Thread(target=lire, args=(0, p.stdout), daemon=True),
            threading.Thread(target=lire, args=(1, p.stderr), daemon=True),
            threading.Thread(target=ecrire, daemon=True)]
    for f in fils:
        f.start()
    try:
        p.wait(timeout=timeout)
        depasse = False
    except subprocess.TimeoutExpired:
        depasse = True
        _kill_tree(p, arreter())
        try:
            p.wait(timeout=5)
        except subprocess.TimeoutExpired:
            pass
    reste = arreter()
    if reste:
        reste()          # programme terminé : ses éventuels enfants s'arrêtent avec lui
    for f in fils[:2]:
        f.join(3)
    out = bytes(bufs[0]).decode("utf-8", "replace").replace("\r\n", "\n")
    err = bytes(bufs[1]).decode("utf-8", "replace").replace("\r\n", "\n")
    ms = int((time.time() - start) * 1000)
    if flood.is_set() or depasse:
        msg = ("Le programme affiche sans s'arrêter : boucle infinie ?" if flood.is_set()
               else "Temps limite dépassé (%ss) : boucle infinie, ou solution trop lente ?" % timeout)
        return {"stdout": out[:MAX_OUTPUT], "stderr": msg, "exit": -1, "timeout": True, "ms": ms}
    err = "\n".join(l for l in err.splitlines() if not l.startswith("Picked up JAVA_TOOL_OPTIONS"))
    return {"stdout": out[:MAX_OUTPUT], "stderr": err[:MAX_OUTPUT], "exit": p.returncode, "timeout": False, "ms": ms}


def _clean(tmp):
    """Supprime le dossier d'un essai. Sous Windows, le programme qui vient de finir est parfois encore verrouillé."""
    shutil.rmtree(tmp, ignore_errors=True)
    if os.path.exists(tmp):
        def plus_tard():
            for d in (0.5, 2, 10):
                time.sleep(d)
                shutil.rmtree(tmp, ignore_errors=True)
                if not os.path.exists(tmp):
                    return
        threading.Thread(target=plus_tard, daemon=True).start()


def clean_old_runs():
    """Au démarrage : retire les essais oubliés par un arrêt brutal (plus d'une heure)."""
    base = tempfile.gettempdir()
    for n in os.listdir(base):
        f = os.path.join(base, n)
        try:
            if n.startswith("revdev_") and os.path.isdir(f) and time.time() - os.path.getmtime(f) > 3600:
                shutil.rmtree(f, ignore_errors=True)
        except OSError:
            pass


def _write(tmp, name, content):
    f = os.path.join(tmp, name)
    with open(f, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)
    return f


def _compile_then_run(tmp, compile_cmd, run_cmd, timeout, stdin_text, env=None, ctimeout=90):
    c = _run(compile_cmd, tmp, ctimeout, env=env)
    if c["timeout"]:
        c["stderr"] = ("La compilation n'a pas fini en %d s. Votre programme n'est pas en cause : l'ordinateur est sans doute "
                       "très chargé. Fermez quelques applications, puis réessayez." % ctimeout)
    if c["exit"] != 0:
        c["stderr"] = (c["stderr"] + ("\n" + c["stdout"] if c["stdout"].strip() else "")).replace(tmp + os.sep, "").replace(tmp, "")
        c["stdout"] = ""
        c["compile_error"] = True
        return c
    r = _run(run_cmd, tmp, timeout, stdin_text, env=env)
    r["ms"] += c["ms"]
    if r["exit"] not in (0, -1) and not r["stderr"].strip():
        r["stderr"] = "Le programme s'est arrêté brutalement (code %s) : accès mémoire invalide, division par zéro… ?" % r["exit"]
    return r


def _path_env(bindir):
    env = dict(ENV)
    env["PATH"] = bindir + os.pathsep + env.get("PATH", "")
    return env


CS_LOCK = threading.Lock()
JAVA_UTF8 = ["-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8"]
# Fichier ajouté à chaque programme C# : usings habituels d'un projet .NET, et accents corrects sous Windows.
CS_COMMUN = """global using System;
global using System.Collections.Generic;
global using System.IO;
global using System.Linq;
global using System.Net.Http;
global using System.Threading;
global using System.Threading.Tasks;
static class RevisionDevDemarrage
{
    [System.Runtime.CompilerServices.ModuleInitializer]
    internal static void Utf8()
    {
        try { Console.OutputEncoding = new System.Text.UTF8Encoding(false); Console.InputEncoding = new System.Text.UTF8Encoding(false); } catch { }
    }
}
"""
_CXX_STD = {}


def _cxx_std(cxx, env):
    """C++20 si le compilateur le connaît (g++ 10 ou plus), sinon C++17."""
    if cxx not in _CXX_STD:
        try:
            v = subprocess.run([cxx, "-dumpversion"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=10,
                               env=env, creationflags=NO_WINDOW).stdout.decode("ascii", "ignore")
            _CXX_STD[cxx] = "-std=c++20" if int(v.split(".")[0]) >= 10 else "-std=c++17"
        except (OSError, ValueError, subprocess.SubprocessError):
            _CXX_STD[cxx] = "-std=c++17"
    return _CXX_STD[cxx]


def run_code(lang, code, stdin_text="", timeout=10, files=None):
    if lang not in TOOLS:
        return {"stdout": "", "stderr": "Outil '%s' non installé sur cette machine." % lang, "exit": -1,
                "timeout": False, "missing": True}
    tmp = tempfile.mkdtemp(prefix="revdev_")
    try:
        for name, content in (files or {}).items():
            if re.match(r"^[\w.-]+$", name):
                _write(tmp, name, content)
        t = TOOLS[lang]
        if lang == "python":
            f = _write(tmp, "main.py", code)
            return _run(t["cmd"] + [f], tmp, timeout, stdin_text)
        if lang == "java":
            m = re.search(r"public\s+(?:final\s+|abstract\s+)*class\s+([A-Za-z_]\w*)", code)
            cls = m.group(1) if m else "Main"
            f = _write(tmp, cls + ".java", code)
            return _compile_then_run(tmp, [t["javac"], "-encoding", "UTF-8", "-nowarn", "-d", tmp, f],
                                     [t["java"], *JAVA_UTF8, "-Xss16m", "-cp", tmp, cls], timeout, stdin_text)
        if lang == "kotlin":
            f = _write(tmp, "main.kt", code)
            env = _java_env(TOOLS)
            return _compile_then_run(tmp, [t["kotlinc"], f, "-nowarn", "-include-runtime", "-d", "main.jar"],
                                     [TOOLS["java"]["java"], *JAVA_UTF8, "-Xss16m", "-jar", "main.jar"],
                                     timeout, stdin_text, env=env, ctimeout=180)
        if lang == "c":
            f = _write(tmp, "main.c", code)
            return _compile_then_run(tmp, [t["cc"], "-std=c17", "-O0", "-o", "prog" + EXE, f, "-lm"],
                                     [os.path.join(tmp, "prog" + EXE)], timeout, stdin_text, env=_path_env(t["bin"]))
        if lang == "cpp":
            f = _write(tmp, "main.cpp", code)
            env = _path_env(t["bin"])
            return _compile_then_run(tmp, [t["cxx"], _cxx_std(t["cxx"], env), "-O0", "-o", "prog" + EXE, f],
                                     [os.path.join(tmp, "prog" + EXE)], timeout, stdin_text, env=env)
        if lang == "rust":
            f = _write(tmp, "main.rs", code)
            return _compile_then_run(tmp, [t["rustc"], "--edition", "2021", "-C", "debuginfo=0", "-o", "prog" + EXE, f],
                                     [os.path.join(tmp, "prog" + EXE)], timeout, stdin_text)
        if lang == "go":
            _write(tmp, "main.go", code)
            srcs = sorted(n for n in os.listdir(tmp) if n.endswith(".go"))
            env = dict(ENV, GO111MODULE="off", CGO_ENABLED="0")
            return _compile_then_run(tmp, [t["go"], "build", "-o", "prog" + EXE] + srcs,
                                     [os.path.join(tmp, "prog" + EXE)], timeout, stdin_text, env=env, ctimeout=120)
        if lang == "csharp":
            _write(tmp, "Program.cs", code)
            _write(tmp, "RevisionDevCommun.cs", CS_COMMUN)
            srcs = sorted(n for n in os.listdir(tmp) if n.endswith(".cs"))
            if t.get("csc"):
                rsp = ["-nologo", "-langversion:latest", "-nullable:annotations", "-utf8output", "-target:exe", "-out:prog.dll",
                       "-nowarn:CS0168,CS0219,CS8321,CS0162"] + ['-r:"%s"' % r for r in t["refs"]] + srcs
                _write(tmp, "build.rsp", "\n".join(rsp))
                _write(tmp, "prog.runtimeconfig.json", json.dumps({"runtimeOptions": {
                    "tfm": "net%s.0" % t["major"], "framework": {"name": "Microsoft.NETCore.App", "version": t["runtime"]}}}))
                return _compile_then_run(tmp, [t["dotnet"], t["csc"], "@build.rsp"], [t["dotnet"], "prog.dll"],
                                         timeout, stdin_text, ctimeout=120)
            _write(tmp, "prog.csproj", '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType>'
                   '<TargetFramework>net%s.0</TargetFramework><Nullable>annotations</Nullable><ImplicitUsings>enable</ImplicitUsings>'
                   '</PropertyGroup></Project>' % t["major"])
            with CS_LOCK:
                return _compile_then_run(tmp, [t["dotnet"], "build", "-nologo", "-v", "q", "-o", "out"],
                                         [t["dotnet"], os.path.join("out", "prog.dll")], timeout, stdin_text, ctimeout=180)
        if lang == "dart":
            f = _write(tmp, "main.dart", code)
            return _run(t["cmd"] + [f], tmp, max(timeout, 20), stdin_text)
        if lang == "node":
            f = _write(tmp, "main.js", code)
            return _run(t["cmd"] + [f], tmp, timeout, stdin_text)
        if lang == "bash":
            f = _write(tmp, "main.sh", code)
            return _run([t["bash"], "main.sh"], tmp, timeout, stdin_text)
        return {"stdout": "", "stderr": "Langage inconnu : " + lang, "exit": -1, "timeout": False}
    finally:
        _clean(tmp)


# =====================================================================
#  Progression : base SQLite
# =====================================================================
SCHEMA = """
CREATE TABLE IF NOT EXISTS exercices (
  id            TEXT PRIMARY KEY,           -- identifiant « module:numéro »
  module        TEXT NOT NULL,
  statut        INTEGER NOT NULL DEFAULT 0, -- 0 jamais tenté, 1 tenté, 2 réussi, 3 réussi après avoir vu la solution
  echecs        INTEGER NOT NULL DEFAULT 0, -- soumissions ratées (la solution se débloque à 10)
  solution_vue  INTEGER NOT NULL DEFAULT 0,
  code          TEXT,                       -- dernier code écrit
  empreinte     TEXT,                       -- empreinte de la dernière soumission (une soumission identique ne compte pas)
  essais        TEXT,                       -- réponses QCM déjà essayées (JSON)
  reussi_le     INTEGER,                    -- horodatage (ms)
  maj           INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_exercices_module ON exercices(module);
CREATE TABLE IF NOT EXISTS activite (
  jour        TEXT PRIMARY KEY,             -- AAAA-MM-JJ
  reussis     INTEGER NOT NULL DEFAULT 0,
  xp          INTEGER NOT NULL DEFAULT 0,
  tentatives  INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS etat (
  cle    TEXT PRIMARY KEY,                  -- last, lu, sandbox, sql, jeu…
  valeur TEXT NOT NULL,                     -- JSON
  maj    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS historique (       -- chaque soumission, jamais écrasée
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  exercice  TEXT NOT NULL,
  module    TEXT NOT NULL,
  reussi    INTEGER NOT NULL CHECK (reussi IN (0, 1)),
  quand     INTEGER NOT NULL,               -- horodatage (ms)
  UNIQUE (exercice, quand)
);
CREATE INDEX IF NOT EXISTS idx_historique_module ON historique(module, reussi);
CREATE TABLE IF NOT EXISTS revisions (        -- répétition espacée (boîtes de Leitner)
  exercice   TEXT PRIMARY KEY,
  boite      INTEGER NOT NULL DEFAULT 1,    -- 1 à 6 : plus la boîte est haute, plus l'intervalle est long
  prochaine  TEXT NOT NULL,                 -- AAAA-MM-JJ
  maj        INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_revisions_date ON revisions(prochaine);
CREATE TABLE IF NOT EXISTS notes (            -- notes personnelles, par exercice ou par leçon
  cible  TEXT PRIMARY KEY,
  texte  TEXT NOT NULL,
  maj    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS favoris (
  cible  TEXT PRIMARY KEY,
  maj    INTEGER NOT NULL
);
CREATE VIEW IF NOT EXISTS v_modules AS
  SELECT module, COUNT(*) AS commences, SUM(statut >= 2) AS reussis, SUM(echecs) AS echecs
  FROM exercices GROUP BY module;
"""
DB_LOCK = threading.Lock()
SCHEMA_VERSION = 2
BACKUP_KEEP = 14            # nombre de sauvegardes gardées
_DB = None


def db():
    global _DB
    if _DB is None:
        _DB = sqlite3.connect(DB_PATH, check_same_thread=False)
        _DB.execute("PRAGMA journal_mode = WAL")          # lectures et écritures en parallèle, résiste à une coupure
        _DB.execute("PRAGMA synchronous = NORMAL")
        _DB.executescript(SCHEMA)
        _DB.execute("PRAGMA user_version = %d" % SCHEMA_VERSION)
        _DB.commit()
    return _DB


def backup_dir():
    return os.path.join(os.path.dirname(os.path.abspath(DB_PATH)), "sauvegardes")


def backup_now(tag=None):
    """Copie cohérente de la base (API de sauvegarde de SQLite), même pendant une écriture."""
    d = backup_dir()
    os.makedirs(d, exist_ok=True)
    name = "progression-%s.db" % (tag or time.strftime("%Y-%m-%d_%H%M%S"))
    with DB_LOCK:
        dst = sqlite3.connect(os.path.join(d, name))
        try:
            db().backup(dst)
        finally:
            dst.close()
    for old in backups_list()[BACKUP_KEEP:]:
        os.remove(os.path.join(d, old["name"]))
    return name


def backups_list():
    d = backup_dir()
    if not os.path.isdir(d):
        return []
    fs = [f for f in os.listdir(d) if re.match(r"^progression-[\w-]+\.db$", f)]
    out = [{"name": f, "size": os.path.getsize(os.path.join(d, f)), "t": int(os.path.getmtime(os.path.join(d, f)) * 1000)} for f in fs]
    return sorted(out, key=lambda x: -x["t"])


def backup_daily():
    today = time.strftime("%Y-%m-%d")
    if not any(b["name"].startswith("progression-" + today) for b in backups_list()):
        with DB_LOCK:
            empty = not db().execute("SELECT EXISTS(SELECT 1 FROM exercices) OR EXISTS(SELECT 1 FROM etat)").fetchone()[0]
        if not empty:
            backup_now(today)


def backup_restore(name):
    if name not in [b["name"] for b in backups_list()]:
        return {"error": "sauvegarde inconnue"}
    backup_now("avant-restauration-" + time.strftime("%H%M%S"))
    src = sqlite3.connect(os.path.join(backup_dir(), name))
    try:
        with DB_LOCK:
            src.backup(db())
            db().executescript(SCHEMA)
            db().commit()
    finally:
        src.close()
    return {"ok": True}


def stats_get():
    """Statistiques calculées en SQL à partir de l'historique des soumissions."""
    with DB_LOCK:
        c = db()
        mods = [{"module": r[0], "essais": r[1], "reussis": r[2]} for r in c.execute(
            "SELECT module, COUNT(*), SUM(reussi) FROM historique GROUP BY module ORDER BY COUNT(*) DESC")]
        hard = [{"id": r[0], "echecs": r[1]} for r in c.execute(
            "SELECT exercice, COUNT(*) AS n FROM historique WHERE reussi = 0 GROUP BY exercice ORDER BY n DESC LIMIT 10")]
        total = c.execute("SELECT COUNT(*), COALESCE(SUM(reussi), 0) FROM historique").fetchone()
        tables = {t: c.execute("SELECT COUNT(*) FROM " + t).fetchone()[0]
                  for t in ("exercices", "historique", "activite", "revisions", "notes", "favoris", "etat")}
    return {"modules": mods, "difficiles": hard, "soumissions": total[0], "reussies": total[1], "tables": tables,
            "size": os.path.getsize(DB_PATH), "db": DB_PATH, "sqlite": sqlite3.sqlite_version, "backups": backups_list()}


def progress_get():
    with DB_LOCK:
        c = db()
        ex = {}
        for row in c.execute("SELECT id, statut, echecs, solution_vue, code, empreinte, essais, reussi_le FROM exercices"):
            o = {"s": row[1], "f": row[2]}
            if row[3]:
                o["v"] = 1
            if row[4] is not None:
                o["c"] = row[4]
            if row[5]:
                o["h"] = row[5]
            if row[6]:
                try:
                    o["tr"] = json.loads(row[6])
                except ValueError:
                    pass
            if row[7]:
                o["t"] = row[7]
            ex[row[0]] = o
        kv = {}
        for k, v in c.execute("SELECT cle, valeur FROM etat"):
            try:
                kv[k] = json.loads(v)
            except ValueError:
                pass
        days = {r[0]: {"r": r[1], "xp": r[2], "a": r[3]} for r in c.execute("SELECT jour, reussis, xp, tentatives FROM activite")}
        srs = {r[0]: {"b": r[1], "d": r[2]} for r in c.execute("SELECT exercice, boite, prochaine FROM revisions")}
        notes = {r[0]: r[1] for r in c.execute("SELECT cible, texte FROM notes")}
        fav = {r[0]: 1 for r in c.execute("SELECT cible FROM favoris")}
        return {"ex": ex, "kv": kv, "days": days, "srs": srs, "notes": notes, "fav": fav, "db": DB_PATH, "sqlite": sqlite3.sqlite_version}


def progress_put(body):
    now = int(time.time() * 1000)
    if body.get("reset"):
        backup_now("avant-remise-a-zero-" + time.strftime("%Y%m%d-%H%M%S"))
    with DB_LOCK:
        c = db()
        if body.get("reset"):
            c.executescript("DELETE FROM exercices; DELETE FROM etat; DELETE FROM activite; DELETE FROM revisions;"
                            "DELETE FROM notes; DELETE FROM favoris; DELETE FROM historique;")
        for eid, o in (body.get("ex") or {}).items():
            if not isinstance(o, dict):
                continue
            c.execute("""INSERT INTO exercices(id, module, statut, echecs, solution_vue, code, empreinte, essais, reussi_le, maj)
                         VALUES (?,?,?,?,?,?,?,?,?,?)
                         ON CONFLICT(id) DO UPDATE SET statut=excluded.statut, echecs=excluded.echecs,
                           solution_vue=excluded.solution_vue, code=excluded.code, empreinte=excluded.empreinte,
                           essais=excluded.essais, reussi_le=excluded.reussi_le, maj=excluded.maj""",
                      (eid, eid.split(":")[0], int(o.get("s") or 0), int(o.get("f") or 0), 1 if o.get("v") else 0,
                       o.get("c"), o.get("h"), json.dumps(o["tr"]) if o.get("tr") else None, o.get("t"), now))
        for k, v in (body.get("kv") or {}).items():
            c.execute("INSERT INTO etat(cle, valeur, maj) VALUES (?,?,?) ON CONFLICT(cle) DO UPDATE SET valeur=excluded.valeur, maj=excluded.maj",
                      (k, json.dumps(v), now))
        for d, o in (body.get("days") or {}).items():
            c.execute("""INSERT INTO activite(jour, reussis, xp, tentatives) VALUES (?,?,?,?)
                         ON CONFLICT(jour) DO UPDATE SET reussis=excluded.reussis, xp=excluded.xp, tentatives=excluded.tentatives""",
                      (d, int(o.get("r") or 0), int(o.get("xp") or 0), int(o.get("a") or 0)))
        for h in body.get("hist") or []:            # [exercice, réussi, horodatage]
            c.execute("INSERT OR IGNORE INTO historique(exercice, module, reussi, quand) VALUES (?,?,?,?)",
                      (h[0], h[0].split(":")[0], 1 if h[1] else 0, int(h[2])))
        for eid, o in (body.get("srs") or {}).items():
            c.execute("INSERT INTO revisions(exercice, boite, prochaine, maj) VALUES (?,?,?,?) "
                      "ON CONFLICT(exercice) DO UPDATE SET boite=excluded.boite, prochaine=excluded.prochaine, maj=excluded.maj",
                      (eid, int(o["b"]), o["d"], now))
        for k, v in (body.get("notes") or {}).items():
            if v and v.strip():
                c.execute("INSERT INTO notes(cible, texte, maj) VALUES (?,?,?) ON CONFLICT(cible) DO UPDATE SET texte=excluded.texte, maj=excluded.maj", (k, v, now))
            else:
                c.execute("DELETE FROM notes WHERE cible = ?", (k,))
        for k, v in (body.get("fav") or {}).items():
            if v:
                c.execute("INSERT OR IGNORE INTO favoris(cible, maj) VALUES (?,?)", (k, now))
            else:
                c.execute("DELETE FROM favoris WHERE cible = ?", (k,))
        c.commit()
    return {"ok": True}


def progress_bytes():
    """Copie cohérente de la base (pour l'explorer dans le bac à sable SQL du navigateur)."""
    with DB_LOCK:
        tmp = tempfile.mktemp(suffix=".db")
        dst = sqlite3.connect(tmp)
        db().backup(dst)
        dst.close()
    with open(tmp, "rb") as fh:
        data = fh.read()
    os.remove(tmp)
    return data


# =====================================================================
#  HTTP
# =====================================================================
class Server(http.server.ThreadingHTTPServer):
    # La page demande des dizaines de fichiers d'un coup : avec la file par défaut (5), Windows coupait des connexions.
    request_queue_size = 256
    daemon_threads = True

    def handle_error(self, request, client_address):
        # Onglet fermé ou page rechargée pendant une réponse : rien d'anormal, inutile de remplir la console.
        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            super().handle_error(request, client_address)


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"      # connexions persistantes : chargement plus rapide
    timeout = 60
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({".js": "application/javascript; charset=utf-8",
                           ".css": "text/css; charset=utf-8",
                           ".html": "text/html; charset=utf-8",
                           ".json": "application/json; charset=utf-8",
                           ".svg": "image/svg+xml",
                           ".wasm": "application/wasm"})

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, fmt, *args):
        if "/api/run" in (self.path or "") or "/api/install" in (self.path or ""):
            sys.stderr.write("[api] %s\n" % (fmt % args))

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, code, obj):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _local_only(self):
        # Refuse les requêtes d'une autre origine : en-tête Origin local + en-tête X-RD obligatoire
        # (un site tiers ne peut pas envoyer cet en-tête sans autorisation CORS, que ce serveur ne donne jamais).
        origin = self.headers.get("Origin")
        if origin and not re.match(r"^https?://(127\.0\.0\.1|localhost)(:\d+)?$", origin):
            self._json(403, {"error": "origine refusée"})
            return False
        if self.headers.get("X-RD") != "1":
            self._json(403, {"error": "en-tête X-RD manquant"})
            return False
        return True

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ValueError("requête trop longue")
        return json.loads(self.rfile.read(n).decode("utf-8") or "{}")

    def _host_ok(self):
        """Refuse un nom d'hôte étranger : bloque les attaques par « DNS rebinding » depuis un site web."""
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0]
        if host in ("127.0.0.1", "localhost"):
            return True
        self._json(403, {"error": "hôte refusé"})
        return False

    def do_HEAD(self):
        if self._host_ok() and not self._private():
            super().do_HEAD()

    def _private(self):
        """La base, les sauvegardes et le code du serveur ne sont pas des fichiers du site."""
        path = os.path.normcase(self.translate_path(self.path))
        rel = os.path.relpath(path, os.path.normcase(ROOT)).replace(os.sep, "/")
        first = rel.split("/")[0]
        if rel != "." and first not in ("index.html", "css", "js", "data", "cours", "notions", "biblio", "vendor"):
            self._json(404, {"error": "introuvable"})
            return True
        return False

    def do_GET(self):
        if not self._host_ok():
            return
        if self.path.startswith("/api/health"):
            TOOLS_READY.wait(30)
            return self._json(200, {"ok": True, "tools": {k: v["version"] for k, v in TOOLS.items()},
                                    "progress": "sqlite", "sqlite": sqlite3.sqlite_version, "os": sys.platform})
        if self.path.startswith("/api/progress.db"):
            data = progress_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "application/vnd.sqlite3")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if self.path.startswith("/api/progress"):
            return self._json(200, progress_get())
        if self.path.startswith("/api/stats"):
            return self._json(200, stats_get())
        if self.path.startswith("/api/tools"):
            return self._json(200, tools_status())
        if self.path.startswith("/api/offline"):
            return self._json(200, offline_status())
        if not self._private():
            super().do_GET()

    def do_POST(self):
        if not self._host_ok() or not self._local_only():
            self.close_connection = True      # le corps n'a pas été lu : la connexion ne peut pas resservir
            return
        try:
            body = self._body()
        except Exception as e:
            return self._json(400, {"error": "requête invalide : %s" % e})
        if self.path.startswith("/api/run"):
            res = run_code(body.get("lang", ""), body.get("code", ""), body.get("stdin", "") or "",
                           min(int(body.get("timeout", 10)), 30), body.get("files"))
            return self._json(200, res)
        if self.path.startswith("/api/progress"):
            return self._json(200, progress_put(body))
        if self.path.startswith("/api/install"):
            return self._json(200, start_install(body.get("tool", "")))
        if self.path.startswith("/api/prepare"):
            return self._json(200, prepare_tools(body.get("tools") or []))
        if self.path.startswith("/api/offline"):
            return self._json(200, offline_prepare())
        if self.path.startswith("/api/backup"):
            return self._json(200, {"name": backup_now()})
        if self.path.startswith("/api/restore"):
            return self._json(200, backup_restore(body.get("name", "")))
        if self.path.startswith("/api/docker/start"):
            return self._json(200, start_docker())
        if self.path.startswith("/api/redetect"):
            global TOOLS
            _PYMODS.clear()
            TOOLS = detect_tools()
            return self._json(200, {"tools": {k: v["version"] for k, v in TOOLS.items()}})
        self._json(404, {"error": "inconnu"})


def _port_state(port):
    """'libre', 'revisiondev' (la plateforme tourne déjà) ou 'pris'. Windows laisse deux programmes ouvrir le même port : on vérifie avant."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        if s.connect_ex((HOST, port)) != 0:
            return "libre"
    try:
        with urllib.request.urlopen("http://%s:%d/api/health" % (HOST, port), timeout=35) as r:
            return "revisiondev" if json.loads(r.read().decode("utf-8")).get("progress") == "sqlite" else "pris"
    except Exception:
        return "pris"


TOOLS_READY = threading.Event()


def detect_at_start():
    """La page s'affiche tout de suite ; /api/health attend la fin de cette détection (quelques secondes)."""
    global TOOLS
    try:
        TOOLS = detect_tools()
    finally:
        TOOLS_READY.set()
    print("  [ok] outils : " + ", ".join(v["version"].split(" (")[0] for v in TOOLS.values()))
    missing = [CATALOG[k]["label"] for k, c in CATALOG.items() if not c.get("optionnel") and not _tool_ok(k)]
    if missing:
        print("  [--] absents : %s (installés automatiquement quand vous ouvrez la technologie)" % ", ".join(missing))


def main():
    global TOOLS, PORT, DB_PATH
    for out in (sys.stdout, sys.stderr):
        if hasattr(out, "reconfigure"):
            out.reconfigure(encoding="utf-8", errors="replace")
    args = sys.argv[1:]
    connues = {"--port", "--db", "--preparer", "--no-browser"}
    if "--help" in args or "-h" in args or any(a.startswith("-") and a not in connues for a in args):
        print(__doc__.strip())        # une option mal tapée ne doit pas démarrer le serveur sur la vraie base
        return
    if "--port" in args:
        PORT = int(args[args.index("--port") + 1])
    if "--db" in args:
        DB_PATH = os.path.abspath(args[args.index("--db") + 1])
    if "--preparer" in args:
        left = vendor_install()
        print("Mode hors ligne prêt." if not left else "Il manque encore : " + ", ".join(left))
        return
    for _ in range(20):
        state = _port_state(PORT)
        if state == "libre":
            break
        if state == "revisiondev" and "--port" not in args:
            print("RévisionDev est déjà lancé : ouverture du navigateur.")
            if "--no-browser" not in args:
                webbrowser.open("http://%s:%d/" % (HOST, PORT))
            return
        print("Le port %d est occupé, essai du suivant." % PORT)
        PORT += 1
    with DB_LOCK:
        db()
    backup_daily()
    if vendor_missing():
        print("  [..] première utilisation : copie des bibliothèques pour le mode hors ligne…")
        try:
            vendor_install(lambda m: print("       " + m))
        except Exception as e:
            print("  [!!] copie impossible (%s). Connectez-vous à Internet, puis page « Outils » > « Préparer le hors ligne »." % e)
    print("  [ok] mode hors ligne : %s" % ("prêt" if not vendor_missing() else "incomplet"))
    print("  [ok] progression enregistrée dans SQLite %s : %s" % (sqlite3.sqlite_version, DB_PATH))
    server = Server((HOST, PORT), Handler)
    threading.Thread(target=detect_at_start, daemon=True).start()
    threading.Thread(target=clean_old_runs, daemon=True).start()
    url = "http://%s:%d/" % (HOST, PORT)
    print("\nPlateforme disponible sur %s  (Ctrl+C pour arrêter)\n" % url)
    if "--no-browser" not in args:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Arrêt.")


if __name__ == "__main__":
    main()
