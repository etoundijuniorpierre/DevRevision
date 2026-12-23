#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
RévisionDev - serveur local.

- Sert l'interface web.
- Exécute le code des exercices sur VOTRE machine (uniquement sur 127.0.0.1) :
  Python, Java, Kotlin, C, C++, Rust, Go, C#, Dart, Bash, Node.
- Enregistre la progression dans une base SQLite : progression.db (à côté de ce fichier).
- Installe à la demande les outils manquants (winget sous Windows, pip pour les bibliothèques Python).

Lancement :  python server.py          (ouvre le navigateur)
             python server.py --no-browser --port 8765
Compatible Python 3.7+ (bibliothèque standard uniquement).
"""
import glob
import http.server
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
import webbrowser
import zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
OUTILS = os.path.join(ROOT, "outils")              # outils téléchargés par la plateforme (Kotlin…)
DB_PATH = os.path.join(ROOT, "progression.db")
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
def _version(cmd, env=None):
    try:
        p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=25, creationflags=NO_WINDOW, env=env)
        out = p.stdout.decode("utf-8", "replace").strip().splitlines()
        out = [l for l in out if not l.startswith("Picked up")]
        return out[0] if out else "?"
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
    v = _version([javac, "-version"]) or ""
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


def detect_tools():
    refresh_path()
    tools = {}
    tools["python"] = {"cmd": [sys.executable, "-X", "utf8", "-I"],
                       "version": "Python %d.%d.%d" % sys.version_info[:3]}
    jdk = find_jdk()
    if jdk:
        tools["java"] = {"javac": jdk[1], "java": jdk[2], "version": jdk[3], "major": jdk[0],
                         "home": os.path.dirname(os.path.dirname(jdk[1]))}
    node = shutil.which("node")
    if node:
        v = _version([node, "--version"])
        if v:
            tools["node"] = {"cmd": [node], "version": "Node " + v}
    dart = _first([shutil.which("dart"), shutil.which("dart.bat")] +
                  (_globs(r"C:\Program Files\Dart\dart-sdk\bin\dart.exe", r"C:\tools\dart-sdk\bin\dart.exe",
                          r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\Google.DartSDK*\dart-sdk\bin\dart.exe") if WIN else []))
    if dart:
        v = _version([dart, "--version"])
        if v:
            tools["dart"] = {"cmd": [dart, "run"], "version": v}
    g = find_gcc()
    if g:
        v = _version([g["gcc"], "--version"])
        if v:
            tools["c"] = {"cc": g["gcc"], "bin": g["bin"], "version": v}
            if g["gpp"]:
                tools["cpp"] = {"cxx": g["gpp"], "bin": g["bin"], "version": v.replace("gcc", "g++")}
    rustc = _first([shutil.which("rustc"), os.path.expanduser("~/.cargo/bin/rustc" + EXE)] +
                   (_globs(r"C:\Program Files\Rust*\bin\rustc.exe") if WIN else []))
    if rustc:
        v = _version([rustc, "--version"])
        if v:
            tools["rust"] = {"rustc": rustc, "version": v}
    go = _first([shutil.which("go")] + ([r"C:\Program Files\Go\bin\go.exe"] if WIN else ["/usr/local/go/bin/go"]))
    if go:
        v = _version([go, "version"])
        if v:
            tools["go"] = {"go": go, "version": v}
    dn = find_dotnet()
    if dn:
        tools["csharp"] = dn
    kotlinc = _first([shutil.which("kotlinc"), shutil.which("kotlinc.bat"),
                      os.path.join(OUTILS, "kotlinc", "bin", "kotlinc.bat" if WIN else "kotlinc")])
    if kotlinc and "java" in tools:
        tools["kotlin"] = {"kotlinc": kotlinc, "version": "Kotlin (kotlinc)"}
        v = _version([kotlinc, "-version"], env=_java_env(tools))
        if v:
            tools["kotlin"]["version"] = v.replace("info: ", "")
    bash = _first(([r"C:\Program Files\Git\bin\bash.exe", r"C:\Program Files (x86)\Git\bin\bash.exe"] if WIN else []) +
                  ([] if WIN else [shutil.which("bash")]))
    if bash:
        v = _version([bash, "--version"])
        if v:
            tools["bash"] = {"bash": bash, "version": v}
    docker = shutil.which("docker")
    if docker:
        tools["docker"] = {"docker": docker, "version": _version([docker, "--version"]) or "Docker"}
    return tools


def _java_env(tools):
    env = dict(ENV)
    if "java" in tools:
        env["JAVA_HOME"] = tools["java"]["home"]
        env["PATH"] = os.path.dirname(tools["java"]["java"]) + os.pathsep + env.get("PATH", "")
    return env


def ml_status():
    code = "import importlib.util as u;print(','.join(m for m in ('numpy','pandas','sklearn') if u.find_spec(m)))"
    try:
        p = subprocess.run([sys.executable, "-c", code], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                           timeout=20, creationflags=NO_WINDOW)
        return [x for x in p.stdout.decode().strip().split(",") if x]
    except Exception:
        return []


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
ENV = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1",
           JAVA_TOOL_OPTIONS="-Dfile.encoding=UTF-8", DOTNET_CLI_TELEMETRY_OPTOUT="1",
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
}
INSTALLS = {}          # clé -> {"state": "running|done|error", "log": [...], "t": ...}
INSTALL_LOCK = threading.Lock()


def _tool_ok(key):
    if key == "ml":
        return len(ml_status()) == 3
    return all(l in TOOLS for l in CATALOG[key]["langs"])


def tools_status():
    out = {}
    for k, c in CATALOG.items():
        st = INSTALLS.get(k, {})
        out[k] = {"label": c["label"], "langs": c["langs"], "ok": _tool_ok(k), "size": c.get("size"),
                  "state": st.get("state"), "log": st.get("log", [])[-12:],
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


def start_install(key):
    if key not in CATALOG:
        return {"error": "outil inconnu"}
    with INSTALL_LOCK:
        cur = INSTALLS.get(key)
        if cur and cur.get("state") == "running":
            return {"state": "running"}
        INSTALLS[key] = {"state": "running", "log": [], "t": time.time()}
    threading.Thread(target=_install_worker, args=(key,), daemon=True).start()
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
def _run(cmd, cwd, timeout, stdin_text="", env=None):
    start = time.time()
    try:
        p = subprocess.run(cmd, cwd=cwd, input=stdin_text.encode("utf-8"),
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                           timeout=timeout, env=env or ENV, creationflags=NO_WINDOW)
        out = p.stdout.decode("utf-8", "replace")
        err = p.stderr.decode("utf-8", "replace")
        err = "\n".join(l for l in err.splitlines() if not l.startswith("Picked up JAVA_TOOL_OPTIONS"))
        return {"stdout": out[:MAX_OUTPUT], "stderr": err[:MAX_OUTPUT], "exit": p.returncode,
                "timeout": False, "ms": int((time.time() - start) * 1000)}
    except subprocess.TimeoutExpired as e:
        out = (e.stdout or b"").decode("utf-8", "replace")
        return {"stdout": out[:MAX_OUTPUT], "stderr": "Temps limite dépassé (%ss) : boucle infinie ?" % timeout,
                "exit": -1, "timeout": True, "ms": int((time.time() - start) * 1000)}


def _write(tmp, name, content):
    f = os.path.join(tmp, name)
    with open(f, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)
    return f


def _compile_then_run(tmp, compile_cmd, run_cmd, timeout, stdin_text, env=None, ctimeout=90):
    c = _run(compile_cmd, tmp, ctimeout, env=env)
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
                                     [t["java"], "-Dfile.encoding=UTF-8", "-Xss16m", "-cp", tmp, cls], timeout, stdin_text)
        if lang == "kotlin":
            f = _write(tmp, "main.kt", code)
            env = _java_env(TOOLS)
            return _compile_then_run(tmp, [t["kotlinc"], f, "-nowarn", "-include-runtime", "-d", "main.jar"],
                                     [TOOLS["java"]["java"], "-Dfile.encoding=UTF-8", "-Xss16m", "-jar", "main.jar"],
                                     timeout, stdin_text, env=env, ctimeout=180)
        if lang == "c":
            f = _write(tmp, "main.c", code)
            return _compile_then_run(tmp, [t["cc"], "-std=c17", "-O0", "-o", "prog" + EXE, f, "-lm"],
                                     [os.path.join(tmp, "prog" + EXE)], timeout, stdin_text, env=_path_env(t["bin"]))
        if lang == "cpp":
            f = _write(tmp, "main.cpp", code)
            return _compile_then_run(tmp, [t["cxx"], "-std=c++17", "-O0", "-o", "prog" + EXE, f],
                                     [os.path.join(tmp, "prog" + EXE)], timeout, stdin_text, env=_path_env(t["bin"]))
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
            srcs = sorted(n for n in os.listdir(tmp) if n.endswith(".cs"))
            if t.get("csc"):
                rsp = ["-nologo", "-langversion:latest", "-nullable:disable", "-target:exe", "-out:prog.dll",
                       "-nowarn:CS0168,CS0219,CS8321,CS0162"] + ['-r:"%s"' % r for r in t["refs"]] + srcs
                _write(tmp, "build.rsp", "\n".join(rsp))
                _write(tmp, "prog.runtimeconfig.json", json.dumps({"runtimeOptions": {
                    "tfm": "net%s.0" % t["major"], "framework": {"name": "Microsoft.NETCore.App", "version": t["runtime"]}}}))
                return _compile_then_run(tmp, [t["dotnet"], t["csc"], "@build.rsp"], [t["dotnet"], "prog.dll"],
                                         timeout, stdin_text, ctimeout=120)
            _write(tmp, "prog.csproj", '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType>'
                   '<TargetFramework>net%s.0</TargetFramework><Nullable>disable</Nullable><ImplicitUsings>enable</ImplicitUsings>'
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
        shutil.rmtree(tmp, ignore_errors=True)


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
CREATE VIEW IF NOT EXISTS v_modules AS
  SELECT module, COUNT(*) AS commences, SUM(statut >= 2) AS reussis, SUM(echecs) AS echecs
  FROM exercices GROUP BY module;
"""
DB_LOCK = threading.Lock()
_DB = None


def db():
    global _DB
    if _DB is None:
        _DB = sqlite3.connect(DB_PATH, check_same_thread=False)
        _DB.executescript(SCHEMA)
        _DB.commit()
    return _DB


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
        return {"ex": ex, "kv": kv, "days": days, "db": DB_PATH, "sqlite": sqlite3.sqlite_version}


def progress_put(body):
    now = int(time.time() * 1000)
    with DB_LOCK:
        c = db()
        if body.get("reset"):
            c.executescript("DELETE FROM exercices; DELETE FROM etat; DELETE FROM activite;")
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
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({".js": "application/javascript; charset=utf-8",
                           ".css": "text/css; charset=utf-8",
                           ".html": "text/html; charset=utf-8",
                           ".json": "application/json; charset=utf-8",
                           ".svg": "image/svg+xml"})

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

    def do_GET(self):
        if self.path.startswith("/api/health"):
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
        if self.path.startswith("/api/tools"):
            return self._json(200, tools_status())
        return super().do_GET()

    def do_POST(self):
        if not self._local_only():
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
        if self.path.startswith("/api/docker/start"):
            return self._json(200, start_docker())
        if self.path.startswith("/api/redetect"):
            global TOOLS
            TOOLS = detect_tools()
            return self._json(200, {"tools": {k: v["version"] for k, v in TOOLS.items()}})
        self._json(404, {"error": "inconnu"})


def main():
    global TOOLS, PORT
    args = sys.argv[1:]
    if "--port" in args:
        PORT = int(args[args.index("--port") + 1])
    print("RévisionDev - détection des outils...")
    TOOLS = detect_tools()
    for k, v in TOOLS.items():
        print("  [ok] %-7s %s" % (k, v["version"]))
    missing = [k for k, c in CATALOG.items() if k != "ml" and not _tool_ok(k)]
    if missing:
        print("  [--] absents : %s (installables depuis la page « Outils » de la plateforme)" % ", ".join(missing))
    db()
    print("  [ok] progression enregistrée dans SQLite %s : %s" % (sqlite3.sqlite_version, DB_PATH))
    server = http.server.ThreadingHTTPServer((HOST, PORT), Handler)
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
