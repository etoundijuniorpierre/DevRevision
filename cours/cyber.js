/* Leçons du parcours Cybersécurité & hacking éthique. */
(function () {
  const R = String.raw;

  RD.lessons('cyber-bases', [
    { t: 'Penser comme un défenseur', md: R`
### Ce qu'on protège : la triade CID
| Pilier | Question | Attaque typique | Protection |
|---|---|---|---|
| **Confidentialité** | qui peut lire ? | fuite de base, écoute réseau | chiffrement, contrôle d'accès |
| **Intégrité** | qui peut modifier ? | falsification, injection | signatures, droits, validation |
| **Disponibilité** | le service répond-il ? | déni de service, rançongiciel | redondance, sauvegardes, limitation de débit |

### Authentification et autorisation
- **Authentification** : *qui êtes-vous ?* (mot de passe, MFA, clé, passkey).
- **Autorisation** : *qu'avez-vous le droit de faire ?* (rôles, propriété des données).

>! La faille web la plus fréquente n'est pas technique : c'est un **contrôle d'autorisation oublié**. Être connecté ne donne pas le droit de lire la facture d'un autre (´/factures/1043´).

### Les mots de passe côté serveur
On ne stocke **jamais** un mot de passe, ni chiffré ni en MD5 : on stocke une **empreinte lente et salée** (Argon2id, bcrypt).
´´´python
from argon2 import PasswordHasher
ph = PasswordHasher()
empreinte = ph.hash("soleil2026")         # à stocker
ph.verify(empreinte, "soleil2026")        # à la connexion
´´´

### Principes de conception
- **moindre privilège** : chaque compte, service, jeton n'a que les droits nécessaires ;
- **défense en profondeur** : plusieurs couches indépendantes ;
- **sécurité par défaut** : la configuration livrée est la plus sûre ;
- **ne jamais faire confiance à l'entrée** : tout ce qui vient de l'extérieur (formulaire, URL, en-tête, fichier, API, et même la sortie d'un LLM) est suspect ;
- **mises à jour** : la plupart des intrusions exploitent des failles connues et corrigées.

### Le cadre légal
Accéder sans autorisation à un système est un délit (Code pénal, art. 323-1 et suivants), même sans rien casser. On pratique sur ses machines, des labos, des plateformes d'entraînement (Root-Me, TryHackMe, PortSwigger Academy) ou dans le périmètre d'un programme de bug bounty ou d'un contrat.

>+ CID, authentification ≠ autorisation, empreintes lentes et salées, moindre privilège, et on n'attaque que ce qu'on a le droit de tester.
` },
  ]);

  RD.lessons('cyber-web', [
    { t: 'Les injections : comprendre pour s\'en protéger', md: R`
### Le mécanisme commun
Une **injection** se produit quand une donnée fournie par l'utilisateur est **collée** dans un langage interprété (SQL, HTML, shell, chemin de fichier) et change le sens de la commande.

### Injection SQL
´´´python
# VULNÉRABLE
sql = f"SELECT * FROM utilisateurs WHERE login = '{login}' AND mdp = '{mdp}'"
´´´
Avec le login ´admin' --´, la requête devient ´… WHERE login = 'admin' --' AND mdp = '…'´ : la fin est un commentaire.

´´´python
# SÛR : requête paramétrée
cur.execute("SELECT * FROM utilisateurs WHERE login = ? AND mdp_hash = ?", (login, h))
´´´
| Langage | Requête paramétrée |
|---|---|
| Java | ´PreparedStatement ps = c.prepareStatement("… WHERE id = ?"); ps.setInt(1, id);´ |
| Node (pg) | ´db.query("… WHERE id = $1", [id])´ |
| C# | ´cmd.Parameters.AddWithValue("@id", id)´ |
| PHP | ´$pdo->prepare("… WHERE id = ?")->execute([$id])´ |

### XSS (Cross-Site Scripting)
Du HTML inséré sans échappement permet d'exécuter du JavaScript chez les autres visiteurs (vol de session, actions en leur nom).
´´´javascript
el.innerHTML = "Bonjour " + nom;      // VULNÉRABLE
el.textContent = "Bonjour " + nom;    // SÛR
´´´
Les frameworks (React, Angular, Jinja2, Thymeleaf) échappent par défaut : ne contournez pas ce mécanisme (´dangerouslySetInnerHTML´, ´| safe´, ´bypassSecurityTrust…´). Ajoutez une **Content-Security-Policy** et des cookies **HttpOnly**.

### Injection de commande
´´´python
os.system("ping -c 1 " + hote)                        # VULNÉRABLE : "8.8.8.8; cat /etc/passwd"
subprocess.run(["ping", "-c", "1", hote], check=True) # SÛR : pas de shell
´´´

### Traversée de chemin
´´´python
open("/var/www/fichiers/" + nom)          # "../../../etc/passwd"
´´´
Résolvez le chemin et vérifiez qu'il reste dans le dossier autorisé, ou référencez les fichiers par identifiant.

### Les autres classiques du Top 10 OWASP
| Faille | Parade |
|---|---|
| IDOR / contrôle d'accès | vérifier la propriété à chaque requête |
| CSRF | jeton anti-CSRF, cookies ´SameSite´ |
| SSRF | liste blanche des destinations, refus des adresses internes |
| Mass assignment | n'accepter qu'une liste blanche de champs |
| Désérialisation | JSON + validation, jamais ´pickle´ sur des données externes |
| Configuration | pas de mode debug en production, en-têtes de sécurité |

>+ Ne **jamais** construire une commande en collant des chaînes. Paramétrer (SQL), échapper (HTML), éviter le shell, valider par liste blanche.
` },
  ]);

  RD.lessons('cyber-crypto', [
    { t: 'La cryptographie utile au développeur', md: R`
### Encoder, hacher, chiffrer, signer
| Opération | Réversible ? | Clé ? | Usage | Exemples |
|---|---|---|---|---|
| **Encoder** | oui, par tous | non | transporter des données | Base64, hexadécimal, URL |
| **Hacher** | non | non | intégrité, empreintes | SHA-256, BLAKE3 |
| **Hacher un mot de passe** | non | sel | stockage des mots de passe | Argon2id, bcrypt |
| **Chiffrer (symétrique)** | oui, avec la clé | une clé partagée | confidentialité des données | AES-GCM, ChaCha20-Poly1305 |
| **Chiffrer (asymétrique)** | oui, avec la clé privée | paire de clés | échange de clés | RSA, X25519 |
| **Signer** | vérifiable par tous | clé privée pour signer | authenticité | Ed25519, ECDSA |

>! Base64 n'est **pas** du chiffrement. Un JWT est **signé**, pas chiffré : son contenu est lisible par tous.

### Pourquoi les chiffrements historiques sont cassés
- César : 26 clés, on les essaie toutes ;
- substitution : l'analyse de fréquences trahit le ´e´ ;
- XOR à clé courte réutilisée : les motifs réapparaissent.

Les algorithmes modernes ont un espace de clés astronomique (AES-256 : 2²⁵⁶) et résistent à toutes les attaques connues… **s'ils sont bien utilisés**.

### Les règles d'or
- n'inventez jamais votre propre algorithme ni votre protocole ;
- utilisez des bibliothèques de haut niveau (´cryptography´/Fernet en Python, libsodium) ;
- aléatoire cryptographique uniquement : ´secrets´ (Python), ´crypto.randomBytes´ (Node), ´SecureRandom´ (Java) ;
- comparez les secrets en temps constant (´hmac.compare_digest´) ;
- protégez les clés (gestionnaire de secrets, KMS), et prévoyez leur rotation.

### HTTPS en bref
1. le serveur présente son **certificat** (clé publique + nom de domaine, signé par une autorité) ;
2. client et serveur s'accordent sur une clé de session (échange asymétrique) ;
3. tout le trafic est chiffré en symétrique.

>+ Encoder ≠ chiffrer ≠ hacher. Mots de passe : Argon2/bcrypt. Données : AES-GCM via une bonne bibliothèque. Jetons : ´secrets´.
` },
  ]);

  RD.lessons('cyber-defense', [
    { t: 'Le code sécurisé au quotidien', md: R`
### Valider à l'entrée, échapper à la sortie
- **Valider** : type, longueur, format, plage — par **liste blanche** (Pydantic, Zod, Bean Validation).
- **Échapper** selon le contexte de sortie : HTML, attribut, URL, SQL (paramètres), shell (éviter).

´´´python
from pydantic import BaseModel, EmailStr, conint
class Inscription(BaseModel):
    email: EmailStr
    age: conint(ge=13, le=120)
´´´

### Sessions et authentification
- cookies ´HttpOnly´, ´Secure´, ´SameSite=Lax´ ;
- limitation des tentatives, MFA, vérification contre les mots de passe fuités ;
- messages génériques (« identifiants incorrects ») ;
- jetons de réinitialisation aléatoires, courts dans le temps, à usage unique.

### En-têtes de sécurité
| En-tête | Protège contre |
|---|---|
| ´Content-Security-Policy´ | XSS, chargement de scripts externes |
| ´Strict-Transport-Security´ | retour au HTTP non chiffré |
| ´X-Content-Type-Options: nosniff´ | interprétation erronée des types |
| ´X-Frame-Options: DENY´ | clickjacking |

### Détecter et réagir
- journaliser connexions, échecs, changements de droits (sans données sensibles) ;
- alerter sur les anomalies (force brute, pics d'erreurs 401/403) ;
- limiter le débit (429 Too Many Requests) ;
- préparer la réponse à incident.

### La chaîne d'approvisionnement
´npm audit´, ´pip-audit´, Dependabot ; versions verrouillées ; dépendances minimales ; images Docker scannées (Trivy).

>* Ajoutez des **tests de sécurité** comme des tests normaux : « un client ne peut pas lire la commande d'un autre », « le champ ´role´ est ignoré à l'inscription ».
` },
  ]);

  RD.lessons('cyber-reseau', [
    { t: 'Durcir un serveur Linux', md: R`
### La check-list de base
1. **Mises à jour** : ´sudo apt update && sudo apt upgrade´, puis mises à jour automatiques de sécurité (´unattended-upgrades´).
2. **SSH par clé uniquement** : ´ssh-keygen -t ed25519´, ´ssh-copy-id´, puis dans ´/etc/ssh/sshd_config´ : ´PermitRootLogin no´ et ´PasswordAuthentication no´.
3. **Pare-feu** :
´´´bash
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable
´´´
4. **Services exposés au minimum** : ´sudo ss -tulpn´ ; une base de données écoute sur ´127.0.0.1´, jamais sur ´0.0.0.0´.
5. **Anti-force brute** : fail2ban.
6. **HTTPS** et en-têtes de sécurité dans nginx.
7. **Sauvegardes** chiffrées, hors du serveur, testées.

### Outils de diagnostic réseau
| Besoin | Commande |
|---|---|
| mes adresses | ´ip a´ |
| résoudre un nom | ´dig exemple.fr´, ´dig MX exemple.fr´ |
| en-têtes HTTP | ´curl -I https://exemple.fr´ |
| certificat | ´openssl s_client -connect exemple.fr:443´ |
| ports ouverts localement | ´ss -tulpn´ |
| capture de trafic | ´sudo tcpdump -i eth0 port 80´ |
| intégrité d'un fichier | ´sha256sum fichier.iso´ |

>? Les ports à connaître : 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 25 SMTP, 3306 MySQL, 5432 PostgreSQL, 6379 Redis, 27017 MongoDB, 3389 RDP.
` },
  ]);

  RD.lessons('cyber-pentest', [
    { t: 'La démarche d\'un test d\'intrusion', md: R`
### Les phases
1. **Cadrage** : périmètre, dates, contacts, autorisation **écrite**.
2. **Reconnaissance** : informations publiques (DNS, sous-domaines, technologies).
3. **Scan et énumération** : machines, ports, versions, répertoires.
4. **Exploitation** : prouver qu'une faille est réelle, avec le minimum d'impact.
5. **Post-exploitation** : élévation de privilèges, mouvements latéraux (si autorisés).
6. **Rapport** : chaque faille, sa gravité, comment la reproduire, comment la corriger.

### Les outils (sur votre labo)
| Phase | Outils |
|---|---|
| scan réseau | ´nmap -sn´, ´nmap -sV´, ´nmap -p-´ |
| web | Burp Suite, OWASP ZAP, ´gobuster´/´ffuf´, ´nikto´ |
| vulnérabilités connues | ´searchsploit´, bases CVE |
| injection SQL | ´sqlmap´ |
| mots de passe | John the Ripper, hashcat |
| élévation de privilèges | ´sudo -l´, recherche SUID, GTFOBins, linPEAS |

### Ce que le défenseur en retient
Chaque trouvaille du testeur correspond à une mesure simple : version à jour, service fermé, mot de passe robuste et haché correctement, droits minimaux, dossier ´.git´ non exposé, journaux surveillés.

### Se former
Root-Me (français, gratuit), TryHackMe, Hack The Box, PortSwigger Web Security Academy, machines vulnérables à installer chez soi (DVWA, Juice Shop, Metasploitable), compétitions CTF.

>+ Autorisation d'abord, méthode ensuite, rapport à la fin. Un bon pentesteur est utile parce qu'il aide à **corriger**.
` },
  ]);
})();
