/* Compléments de cours : cybersécurité et réseau. Usage défensif, sur ses propres machines ou avec un accord écrit. */
(function () {
  const R = String.raw;

  RD.moreLessons('cyber-bases', [
    { t: 'Penser comme un attaquant : la modélisation des menaces', md: R`
### Quatre questions, une heure
Avant d'écrire du code, réunissez l'équipe autour d'un schéma (utilisateur → site → API → base) et demandez :
1. **Que construit-on ?** Quelles données, quels échanges ?
2. **Qu'est-ce qui peut mal tourner ?**
3. **Que fait-on contre ?**
4. **L'a-t-on bien fait ?**

### STRIDE : ne rien oublier
| Lettre | Menace | Exemple sur une boutique | Parade |
|---|---|---|---|
| **S** | usurpation | se connecter à la place d'un client | MFA, sessions solides |
| **T** | altération | changer le prix dans la requête | le serveur recalcule |
| **R** | répudiation | « je n'ai jamais commandé » | journaux signés, horodatés |
| **I** | divulgation | voir la facture d'un autre | contrôle de propriété |
| **D** | déni de service | mille recherches par seconde | limitation de débit |
| **E** | élévation | un client devient administrateur | rôle vérifié côté serveur |

### Prioriser
**Risque = probabilité × impact.** Une faille facile à exploiter qui expose tous les clients passe avant une faille théorique sur une page d'aide.

>? Cherchez les **frontières de confiance** : chaque endroit où une donnée passe d'une zone moins sûre à une zone plus sûre (navigateur → API, API → base, fournisseur → vous). C'est là que l'on vérifie tout.

### Le maillon humain
La majorité des intrusions commencent par un message. Reconnaître un hameçonnage : **urgence**, **autorité**, **lien ou pièce jointe**, demande inhabituelle. Le bon réflexe : vérifier **par un autre canal** (rappeler un numéro connu).

>+ Quatre questions, STRIDE pour la liste, risque = probabilité × impact, frontières de confiance d'abord.
` },
    { t: 'Se protéger au quotidien', md: R`
### Vos comptes
- un **gestionnaire de mots de passe**, un mot de passe différent partout ;
- la **double authentification** : clé physique ou passkey > application > SMS ;
- les codes de secours imprimés, rangés ailleurs ;
- vérifiez vos adresses sur Have I Been Pwned.

>? Une **passkey** résiste au hameçonnage : elle est liée au nom de domaine exact. Sur ´boutlque.fr´, elle ne répond tout simplement pas.

### Votre poste de développeur
| Risque | Geste |
|---|---|
| vol du portable | disque chiffré (BitLocker, FileVault, LUKS) |
| paquet piégé | fichier de verrouillage, peu de dépendances, ´npm ci´, ´pip install --require-hashes´ |
| clé publiée | ´.gitignore´, analyse avant commit (´gitleaks´), protection de GitHub |
| extension d'éditeur malveillante | éditeur vérifié, nombre limité |
| script copié d'Internet | le **lire** avant : jamais ´curl … \| bash´ les yeux fermés |

### Les sauvegardes 3-2-1
**3** copies, sur **2** supports, dont **1** hors du site — et une hors ligne contre les rançongiciels. Une sauvegarde qu'on n'a jamais restaurée n'est qu'un espoir.

### En cas de doute
1. Déconnectez l'appareil du réseau.
2. Changez les mots de passe **depuis un autre appareil**, en commençant par la messagerie.
3. Prévenez votre équipe : cacher un clic malheureux coûte bien plus cher que le clic.

>+ Gestionnaire, double authentification, disque chiffré, sauvegarde testée : quatre gestes qui arrêtent l'essentiel des attaques courantes.
` },
  ]);

  RD.moreLessons('cyber-web', [
    { t: 'Sessions, jetons et contrôle d\'accès', md: R`
### Se souvenir de qui est connecté
| | Session côté serveur | Jeton JWT |
|---|---|---|
| Contenu | un identifiant aléatoire | les informations, **signées** |
| Déconnexion immédiate | oui | non, sauf liste de révocation |
| Plusieurs serveurs | stockage commun (Redis) | rien à partager |
| Bon choix pour | un site classique | des échanges entre services |

### Un cookie de session bien réglé
´Set-Cookie: sid=…; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600´
- ´HttpOnly´ : illisible par JavaScript (limite l'effet d'un XSS) ;
- ´Secure´ : HTTPS uniquement ;
- ´SameSite´ : bloque l'essentiel du CSRF.

>! Un jeton rangé dans ´localStorage´ est lisible par **tout** script de la page, y compris une bibliothèque piégée.

### Les erreurs JWT
- accepter ´alg: none´, ou l'algorithme annoncé par le jeton → **imposez** l'algorithme ;
- secret court (´secret´, ´changeme´) → cassé hors ligne en quelques minutes ;
- pas d'expiration ; données sensibles à l'intérieur.

### Le contrôle d'accès, première faille du web
´´´python
# VULNÉRABLE : connecté, mais est-ce SA facture ?
facture = db.get(Facture, id)

# SÛR : la propriété fait partie de la recherche
facture = db.query(Facture).filter_by(id=id, client_id=moi.id).first()
if facture is None:
    raise HTTPException(404)        # 404 plutôt que 403 : on ne confirme pas l'existence
´´´
Vérifiez aussi les **champs** : ´PATCH /moi {"role": "admin"}´ ne doit rien changer.

### Tester soi-même
Créez deux comptes. Avec le second, rejouez toutes les requêtes du premier. Ce test simple, automatisé, trouve plus de failles que beaucoup d'outils.

>+ Cookie ´HttpOnly; Secure; SameSite´, algorithme imposé, propriété vérifiée à **chaque** requête, liste blanche de champs.
` },
    { t: 'Fichiers, requêtes internes et en-têtes', md: R`
### Recevoir un fichier
1. taille maximale, **avant** de lire ;
2. liste blanche d'extensions **et** vérification du contenu (les premiers octets) ;
3. nom choisi par le serveur (UUID), jamais celui de l'utilisateur ;
4. rangé **hors** du dossier web, sans droit d'exécution, idéalement sur un autre domaine ;
5. images recréées, ce qui supprime aussi la position GPS.

>! Un SVG est du XML : il peut contenir du JavaScript. Et une archive de 40 Ko peut en déployer 4 Go : limitez la taille **décompressée**.

### SSRF : votre serveur comme complice
« Donnez l'adresse de votre avatar. » L'attaquant répond ´http://169.254.169.254/´ (les identifiants du serveur, chez un hébergeur cloud) ou ´http://localhost:6379/´.
Parades : liste blanche de domaines, refus des adresses privées **après** résolution DNS, pas de redirection suivie, réseau sortant filtré.

### Les en-têtes utiles
| En-tête | Protège contre |
|---|---|
| ´Content-Security-Policy: default-src 'self'´ | XSS |
| ´Strict-Transport-Security: max-age=31536000´ | retour en HTTP |
| ´X-Content-Type-Options: nosniff´ | fichier interprété autrement |
| ´Content-Security-Policy: frame-ancestors 'none'´ | détournement de clic |
| ´Referrer-Policy: strict-origin-when-cross-origin´ | fuite d'adresses |

Mettez la CSP en place en deux temps : d'abord ´Content-Security-Policy-Report-Only´, puis pour de vrai quand les rapports sont propres.

### Limiter le débit
Par compte **et** par adresse, avec un délai croissant. Mêmes réponses, même durée, que le compte existe ou non.

>+ Un fichier reçu est hostile, une adresse reçue aussi. Les en-têtes sont une deuxième ligne de défense, pas la première.
` },
  ]);

  RD.moreLessons('cyber-crypto', [
    { t: 'Chiffrer pour de vrai, avec du code', md: R`
### Mots de passe : lent et salé, sans rien installer
´´´python
import hashlib, hmac, os

def proteger(mdp: str) -> bytes:
    sel = os.urandom(16)
    return sel + hashlib.scrypt(mdp.encode(), salt=sel, n=2**14, r=8, p=1)

def verifier(mdp: str, stocke: bytes) -> bool:
    sel, attendu = stocke[:16], stocke[16:]
    calcule = hashlib.scrypt(mdp.encode(), salt=sel, n=2**14, r=8, p=1)
    return hmac.compare_digest(calcule, attendu)      # temps constant

s = proteger("correct horse")
print(verifier("correct horse", s), verifier("mauvais", s))
print(proteger("a") == proteger("a"))                 # False : le sel change tout
´´´
Une carte graphique calcule des **milliards** de SHA-256 par seconde. ´scrypt´, ´bcrypt´ et ´Argon2id´ sont lents **exprès**.

### Prouver qu'un message n'a pas changé
´´´python
import hashlib, hmac
cle = b"cle partagee"
message = b'{"montant": 50}'
signature = hmac.new(cle, message, hashlib.sha256).hexdigest()
faux = hmac.new(cle, b'{"montant": 5000}', hashlib.sha256).hexdigest()
print(hmac.compare_digest(signature, faux))
´´´
C'est ainsi que Stripe ou GitHub signent leurs webhooks. Ajoutez une **heure** au message signé pour empêcher de le rejouer.

### Chiffrer
´´´python
from cryptography.fernet import Fernet      # pip install cryptography
f = Fernet(Fernet.generate_key())
jeton = f.encrypt(b"numero de dossier 42")  # chiffré ET signé
f.decrypt(jeton)                            # lève une exception s'il a été modifié
´´´

| Erreur | Conséquence |
|---|---|
| réutiliser un *nonce* avec AES-GCM | la clé d'authentification peut être retrouvée |
| mode ECB | les motifs restent visibles |
| chiffrer sans signer | le message peut être modifié à l'aveugle |
| ´random´ au lieu de ´secrets´ | jetons prévisibles |

>+ ´scrypt´ ou Argon2id pour les mots de passe, HMAC pour l'intégrité, Fernet ou AES-GCM pour le secret. Jamais d'algorithme maison.
` },
    { t: 'Certificats, TLS et gestion des clés', md: R`
### La chaîne de confiance
´´´text
Autorité racine (dans votre système)
   └ Autorité intermédiaire
        └ boutique.fr   (clé publique + noms + dates)
´´´
Le navigateur vérifie : **signature** jusqu'à une racine connue, **nom** demandé, **dates**, révocation.

| Erreur | Cause |
|---|---|
| ´certificate has expired´ | renouvellement raté |
| ´unable to get local issuer certificate´ | certificat **intermédiaire** non envoyé par le serveur |
| ´hostname mismatch´ | nom absent du certificat (´www´ oublié ?) |
| ´self-signed certificate´ | certificat de test |

>! ´verify=False´ ou ´curl -k´ en production supprime toute protection : n'importe qui sur le chemin peut lire et modifier.

### Let's Encrypt
Gratuit, automatique, valable 90 jours. Caddy et Traefik s'en occupent seuls ; avec nginx, ´certbot --nginx´. Surveillez la date d'expiration malgré tout.

### Où ranger les clés
1. jamais dans le code ni dans l'image Docker ;
2. variable d'environnement : acceptable, visible par les processus de la machine ;
3. **gestionnaire de secrets** (Vault, celui du cloud) : accès tracé, renouvellement automatique.

Prévoyez la **rotation** dès le départ : gardez deux clés valables le temps du changement, avec un identifiant de clé dans chaque message.

### Et l'ordinateur quantique ?
Il menacerait RSA et les courbes elliptiques, pas AES-256 ni SHA-256. Les nouveaux algorithmes (ML-KEM, ML-DSA) sont normalisés depuis 2024 et arrivent dans TLS et SSH. À faire aujourd'hui : savoir **où** vous utilisez de la cryptographie, pour pouvoir en changer.

>+ Chaîne complète, renouvellement automatique, clés hors du code, rotation prévue.
` },
  ]);

  RD.moreLessons('cyber-defense', [
    { t: 'Écrire du code sûr : la relecture', md: R`
### Cinq questions sur chaque fonction
1. **D'où vient** cette donnée ? (tout ce qui est extérieur est suspect)
2. **Où va-t-elle** ? SQL, HTML, commande, chemin, URL, journal : chacun a sa protection.
3. **Qui a le droit** d'appeler ceci ?
4. **Que se passe-t-il si** c'est vide, énorme, négatif, en double, dans le désordre ?
5. **Que dit l'erreur** à l'extérieur ?

### Valider ou échapper ?
| | Valider | Échapper |
|---|---|---|
| Quand | à l'entrée | à la **sortie** |
| But | refuser ce qui n'a pas de sens | rendre inoffensif dans un langage |
| Exemple | un âge entre 0 et 130 | ´<´ devient ´&lt;´ dans du HTML |

Il faut **les deux** : « O'Brien » est un nom valide, et il doit pourtant être paramétré en SQL.

### Exemple corrigé
´´´python
from pathlib import Path

RACINE = Path("fichiers").resolve()

def chemin_sur(nom: str) -> Path:
    p = (RACINE / nom).resolve()
    if not p.is_relative_to(RACINE):        # après résolution des ..
        raise ValueError("chemin interdit")
    return p

for nom in ["rapport.pdf", "../secret.txt"]:
    try:
        print(chemin_sur(nom).name)
    except ValueError as e:
        print(e)
´´´

### Les outils qui relisent avec vous
| Outil | Trouve |
|---|---|
| Semgrep, CodeQL, Bandit | motifs dangereux dans le code |
| ´npm audit´, ´pip-audit´, Dependabot | dépendances vulnérables |
| Trivy | images Docker |
| gitleaks | secrets oubliés |
| OWASP ZAP | failles sur l'application lancée |

>! Un outil ne voit pas qu'un client peut lire la commande d'un autre : le **contrôle d'accès** se vérifie avec des tests écrits par vous.

>+ Valider à l'entrée, échapper à la sortie, autoriser à chaque appel, refuser par défaut.
` },
    { t: 'Concurrence, journaux et limites', md: R`
### La faille de la double dépense
´´´python
if solde >= montant:          # deux requêtes passent ici EN MÊME TEMPS
    solde -= montant
´´´
Vérifier puis agir laisse une fenêtre. La base doit faire les deux d'un coup :
´´´sql
UPDATE comptes SET solde = solde - 50 WHERE id = 4 AND solde >= 50;
-- 0 ligne modifiée : refus
´´´
Même problème avec un bon de réduction utilisé vingt fois, un vote, une dernière place de concert.

### Journaliser utilement
| À écrire | À ne **jamais** écrire |
|---|---|
| qui, quoi, quand, depuis où, résultat | mots de passe, jetons, numéros de carte |
| échecs de connexion, refus d'accès | corps complet des requêtes |
| changements de droits, exports | données de santé |

Remplacez les retours à la ligne : sinon un utilisateur nommé ´x\nConnexion réussie : admin´ falsifie votre journal.

### Des limites partout
Taille des requêtes, nombre d'éléments par page, durée des appels, profondeur du JSON, longueur d'un mot de passe (un mot de passe de 1 Mo occupe votre fonction de hachage lente).

>! Une expression régulière comme ´^(a+)+$´ peut demander des **années** sur 40 caractères (ReDoS). Bornez la longueur, évitez les répétitions imbriquées.

### Échouer du bon côté
Si le service d'autorisation ne répond pas, on **refuse**. L'utilisateur voit « erreur, référence 8F2A » ; le détail reste dans vos journaux.

>+ Opérations atomiques, journaux sans secret, limites explicites, refus en cas de doute.
` },
  ]);

  RD.moreLessons('cyber-reseau', [
    { t: 'Attaques réseau et parades', md: R`
### Ce qui se passe sur un réseau local
| Attaque | Principe | Parade |
|---|---|---|
| **usurpation ARP** | « la passerelle, c'est moi » : le trafic passe par l'attaquant | inspection ARP sur le commutateur, TLS partout |
| **faux DHCP** | distribue sa propre passerelle | *DHCP snooping* |
| **faux DNS** | renvoie vers un autre site | DNSSEC, DNS chiffré, et TLS qui signale l'erreur |
| **faux Wi-Fi** | même nom que le vrai | WPA3, VPN, méfiance envers les réseaux ouverts |
| **inondation SYN** | des milliers de connexions à moitié ouvertes | cookies SYN, filtrage en amont |

>? Le point commun : TLS rend la plupart de ces attaques **visibles** (avertissement de certificat). D'où la règle : ne jamais passer outre un avertissement.

### Segmenter
´´´text
Internet ─▶ [ pare-feu ] ─▶ zone publique (site)
                              │ port 8000 seulement
                              ▼
                          zone applicative (API)
                              │ port 5432 seulement
                              ▼
                          zone données (base)
Postes de travail, invités, imprimantes, caméras : chacun son réseau
´´´
Une caméra piratée ne doit pas pouvoir parler à la base de données.

### Durcir un serveur
1. Lister ce qui écoute : ´ss -ltnp´. Tout service inutile est **supprimé**.
2. Pare-feu fermé par défaut, y compris en **sortie** pour les serveurs sensibles.
3. SSH par clé, sans ´root´, éventuellement derrière un VPN.
4. Mises à jour automatiques, fail2ban, journaux envoyés ailleurs.
5. Regarder de l'extérieur : ´nmap´ sur **votre** adresse.

>! Docker modifie lui-même le pare-feu : un port publié contourne ´ufw´. Écrivez ´-p 127.0.0.1:5432:5432´.

### Détecter
Un **IDS** (Suricata) alerte, un **IPS** bloque, un **pot de miel** (faux service) ne reçoit que des visites suspectes : très peu de fausses alertes.

>+ TLS partout, segmenter, fermer par défaut, regarder de l'extérieur.
` },
  ]);

  RD.moreLessons('cyber-pentest', [
    { t: 'Conduire un test d\'intrusion', md: R`
### Avant tout : l'autorisation
Un document **signé** précise le périmètre (adresses, applications), les dates, les techniques exclues, les contacts d'urgence. Sans lui, c'est un délit, même avec de bonnes intentions.

### Les étapes
| Étape | But | Outils |
|---|---|---|
| 1. reconnaissance | comprendre sans toucher | DNS, certificats publics (crt.sh), moteurs de recherche |
| 2. cartographie | que fait tourner la cible ? | ´nmap´, Burp Suite, ´ffuf´ |
| 3. recherche de failles | où cela peut-il céder ? | **lecture** et réflexion d'abord, outils ensuite |
| 4. exploitation | prouver l'impact, au minimum | Burp, ´sqlmap´ (dans le périmètre) |
| 5. après l'accès | jusqu'où irait un attaquant ? | droits, mots de passe réutilisés |
| 6. **rapport** | permettre de corriger | le vrai livrable |

>! Prouver une injection SQL, c'est afficher la version de la base, pas télécharger les clients.

### Un bon constat
´´´text
Titre        Lecture des factures d'autres clients (IDOR)
Gravité      Élevée (CVSS 6,5)
Où           GET /api/factures/{id}
Étapes       1. se connecter avec le compte A  2. demander la facture 1043 du compte B
Preuve       capture jointe, données masquées
Impact       lecture de toutes les factures, avec noms et adresses
Correction   vérifier factures.client_id = utilisateur connecté ; ajouter un test
´´´

### Un laboratoire chez soi, hors ligne
´´´bash
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
´´´
**OWASP Juice Shop** (site moderne truffé de failles), **DVWA** et **WebGoat** tournent sur votre PC. Ne les publiez jamais sur un réseau : gardez ´127.0.0.1´.

### Progresser
PortSwigger Academy (gratuit, excellent pour le web), Root-Me, TryHackMe, HackTheBox. Écrivez un compte rendu pour chaque défi : c'est votre meilleur portfolio.

>+ Autorisation écrite, impact prouvé au minimum, rapport reproductible avec la correction.
` },
    { t: 'Élévation de privilèges : comprendre pour fermer', md: R`
### Pourquoi l'accès initial n'est qu'un début
Un attaquant arrive presque toujours avec un compte **faible** (celui du serveur web). Tout l'enjeu : qu'il y reste.

### Sous Linux, ce qu'il cherche et ce que vous fermez
| Il regarde | Commande de contrôle | Vous corrigez |
|---|---|---|
| droits ´sudo´ trop larges | ´sudo -l´ | commandes précises, jamais ´vim´, ´find´ ni ´less´ (ils ouvrent un shell) |
| programmes SUID | ´find / -perm -4000 -type f 2>/dev/null´ | retirer le bit inutile |
| tâches planifiées modifiables | ´ls -l /etc/cron*´ | scripts détenus par root, non modifiables |
| secrets lisibles | ´grep -rn password /srv 2>/dev/null´ | ´chmod 600´, gestionnaire de secrets |
| groupe ´docker´ | ´id´ | équivaut à root : à réserver |
| noyau ancien | ´uname -r´ | mises à jour, redémarrage |

### Dans un conteneur
Ne lancez jamais avec ´--privileged´ ni avec ´/var/run/docker.sock´ monté : le conteneur contrôle alors toute la machine. Préférez :
´´´bash
docker run --user 1000 --read-only --cap-drop ALL --security-opt no-new-privileges monapp
´´´

### Sous Windows et Active Directory
Mots de passe réutilisés, comptes de service aux droits trop larges, postes d'administration utilisés pour naviguer. Trois mesures à fort effet : **LAPS** (un mot de passe administrateur différent par poste), comptes d'administration séparés, double authentification.

### Auditer ses propres machines
´lynis audit system´ (Linux), le CIS Benchmark correspondant, et *docker-bench-security*. Corrigez, puis relancez : le score doit monter.

>+ Moindre privilège partout, aucun secret lisible, conteneurs sans privilèges, audit régulier.
` },
  ]);

  RD.lessons('cyber-journaux', [
    { t: 'Le métier d\'analyste : voir, comprendre, agir', md: R`
### Le SOC
Une équipe surveille les évènements d'une entreprise, 24 h sur 24. L'analyste de **niveau 1** trie les alertes, le **niveau 2** enquête, le **niveau 3** chasse les menaces et écrit les détections. Tous les journaux arrivent dans un **SIEM** (Wazuh, Elastic, Splunk, Sentinel).

### Quels journaux garder ?
| Source | Ce qu'elle révèle |
|---|---|
| authentification | force brute, connexion inhabituelle |
| serveur web | balayage, injection, web shell |
| processus (Sysmon, 4688) | programme malveillant |
| DNS | contact avec un serveur de commande |
| pare-feu | exfiltration, déplacement interne |
| cloud | création de clés, changement de droits |

Trois conditions : **même heure** partout (NTP, UTC), envoi **immédiat** vers une autre machine, conservation d'au moins six mois à un an (une intrusion est souvent découverte des semaines plus tard).

### Lire une ligne d'accès web
´´´text
203.0.113.9 - - [23/Dec/2026:03:12:07 +0000] "GET /.env HTTP/1.1" 200 512 "-" "curl/8.5"
adresse            date                       demande            code taille      navigateur
´´´
Ici, le code **200** change tout : le fichier ´.env´ a été livré. Les secrets sont à renouveler **maintenant**.

### Les bonnes questions
1. Est-ce normal **pour cette machine, cet utilisateur, cette heure** ?
2. Est-ce que cela a **réussi** ?
3. Qu'y a-t-il **juste avant** et **juste après** ?
4. Voit-on la même chose **ailleurs** ?

>+ Centraliser, synchroniser, comparer à la normale, et toujours chercher si l'attaque a réussi.
` },
    { t: 'Écrire un détecteur en Python', md: R`
### De la ligne à l'alerte
´´´python
import re
from collections import defaultdict

JOURNAL = """\
Dec 23 03:12:07 srv sshd[911]: Failed password for root from 203.0.113.9 port 52144 ssh2
Dec 23 03:12:09 srv sshd[911]: Failed password for root from 203.0.113.9 port 52146 ssh2
Dec 23 03:12:11 srv sshd[911]: Failed password for invalid user test from 203.0.113.9 port 52148 ssh2
Dec 23 03:12:14 srv sshd[911]: Accepted password for root from 203.0.113.9 port 52150 ssh2
Dec 23 08:01:40 srv sshd[950]: Accepted publickey for awa from 192.0.2.17 port 60112 ssh2
"""
MOTIF = re.compile(r"(Failed|Accepted) \S+ for (?:invalid user )?(\S+) from (\S+) port")

echecs = defaultdict(int)
for ligne in JOURNAL.splitlines():
    m = MOTIF.search(ligne)
    if not m:
        continue
    etat, compte, ip = m.groups()
    if etat == "Failed":
        echecs[ip] += 1
    elif echecs[ip] >= 3:
        print(f"CRITIQUE : {ip} est entré comme {compte} après {echecs[ip]} échecs")
´´´

### Régler le seuil
Trop bas : des centaines de fausses alertes, plus personne ne regarde. Trop haut : on rate l'attaque lente. Mesurez sur un mois de journaux réels : combien d'alertes par jour, combien de vraies ?

### Au-delà du seuil
| Technique d'attaque | Pourquoi le seuil simple échoue | Meilleure mesure |
|---|---|---|
| pulvérisation | un essai par compte | comptes **différents** par adresse |
| attaque répartie | une adresse par essai | échecs par **compte** |
| attaque lente | un essai par heure | fenêtre de 24 heures |
| identifiants volés | aucun échec | lieu, appareil ou heure inhabituels |

>! Une détection qui n'a jamais été testée ne détecte rien. Rejouez l'attaque dans un laboratoire, et vérifiez que l'alerte part.

>+ Extraire, compter, croiser, tester. Le succès après des échecs vaut plus que mille échecs.
` },
    { t: 'Répondre à un incident', md: R`
### Le déroulé
| Phase | Objectif | Exemples |
|---|---|---|
| **préparer** | être prêt avant | contacts, sauvegardes testées, procédures imprimées |
| **détecter** | confirmer et mesurer | quelles machines, quels comptes, depuis quand ? |
| **contenir** | arrêter la propagation | isoler du réseau, bloquer un compte |
| **éradiquer** | supprimer la cause | faille corrigée, machine **reconstruite** |
| **rétablir** | revenir en service | restauration, surveillance renforcée |
| **apprendre** | que cela ne recommence pas | compte rendu sans recherche de coupable |

>! Isoler, **pas éteindre** : la mémoire contient des preuves. Et n'effacez rien avant d'avoir une copie.

### La chronologie
´´´text
03:12  connexion réussie de root depuis 203.0.113.9 (auth.log)
03:14  téléchargement de x.sh (historique du shell)
03:15  tâche planifiée ajoutée (/etc/cron.d/upd)
03:20  2 Go envoyés vers 198.51.100.20 (pare-feu)
08:05  alerte : charge inhabituelle du processeur
´´´
Elle répond à : **comment** est-il entré, **qu'a-t-il** fait, **qu'est-il** parti ?

### Communiquer
- Un seul responsable, un canal **séparé** (l'attaquant lit peut-être la messagerie).
- Des faits, pas des suppositions.
- Données personnelles touchées : autorité prévenue sous **72 heures** (RGPD).
- Une plainte se dépose ; en France, *17Cyber* et cybermalveillance.gouv.fr orientent.

### Faut-il payer une rançon ?
Les autorités le déconseillent : aucune garantie, et cela finance la suite. La vraie réponse se prépare avant : des sauvegardes hors ligne, restaurées régulièrement.

>+ Préparer, contenir sans éteindre, reconstruire plutôt que nettoyer, écrire la chronologie, en tirer une leçon.
` },
  ]);

  // ===== Réseau
  RD.moreLessons('reseaux', [
    { t: 'Adresses, sous-réseaux et routage, pas à pas', md: R`
### Une adresse en deux parties
Dans ´192.168.10.77/26´, les **26 premiers bits** désignent le réseau, les 6 restants la machine.
1. taille du bloc : 2^(32−26) = **64** adresses ;
2. les blocs commencent à .0, .64, .128, .192 ;
3. 77 est dans le bloc **.64** : réseau ´192.168.10.64´, diffusion ´192.168.10.127´ ;
4. machines possibles : .65 à .126, soit **62**.

| Préfixe | Masque | Adresses | Machines |
|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /30 | 255.255.255.252 | 4 | 2 |

´´´python
import ipaddress
r = ipaddress.ip_interface("192.168.10.77/26").network
print(r, r.broadcast_address, r.num_addresses - 2)
print([str(s) for s in ipaddress.ip_network("10.0.0.0/24").subnets(new_prefix=26)])
´´´

### Le chemin d'un paquet
Votre machine compare l'adresse de destination à son propre réseau :
- **même réseau** : elle demande l'adresse matérielle par ARP, et envoie directement ;
- **autre réseau** : elle envoie à la **passerelle**, qui recommence avec sa propre table.

La route choisie est toujours la **plus précise** : ´10.1.0.0/16´ l'emporte sur ´0.0.0.0/0´.

### IPv6 en cinq points
- 128 bits, en hexadécimal ; ´::´ remplace **une** suite de zéros ;
- un réseau local fait presque toujours ´/64´ ;
- ´fe80::/10´ : lien local, présent partout ; ´fd00::/8´ : privé ;
- plus de NAT : le **pare-feu** devient indispensable ;
- dans une adresse web : ´http://[2001:db8::1]:8080/´.

>+ Bloc = 2^(32 − préfixe). Première adresse : réseau, dernière : diffusion. La route la plus précise gagne.
` },
    { t: 'TCP, UDP et HTTP dans le détail', md: R`
### Ce que TCP garantit
| Mécanisme | Problème résolu |
|---|---|
| ouverture en 3 temps (SYN, SYN+ACK, ACK) | les deux côtés sont prêts |
| numéros de séquence | ordre et doublons |
| accusés de réception | pertes (renvoi) |
| fenêtre de réception | un destinataire lent |
| contrôle de congestion | un réseau encombré |

**UDP** n'offre rien de tout cela, et c'est sa force : DNS, voix, vidéo en direct, jeux, QUIC.

### Combien coûte une première requête HTTPS ?
Aller-retour de 50 ms : DNS (1), TCP (1), TLS 1.3 (1), requête (1) = **200 ms** avant le premier octet. D'où l'intérêt des connexions réutilisées, d'un CDN proche et de HTTP/3, qui fusionne TCP et TLS.

### Observer chaque étape
´´´bash
curl -s -o /dev/null -w 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  1er octet %{time_starttransfer}  total %{time_total}\n' https://exemple.fr/
´´´
| Ce qui est long | Où chercher |
|---|---|
| dns | serveur DNS |
| tcp | distance, pare-feu |
| 1er octet | l'application ou sa base |
| total | taille de la réponse, débit |

### Trois versions de HTTP
| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Transport | TCP | TCP | QUIC (UDP) |
| Requêtes simultanées | une par connexion | multiplexées | multiplexées |
| Une perte bloque | la requête | **toutes** les requêtes | une seule |

>+ TCP garantit l'ordre et l'arrivée, UDP la rapidité. Mesurez avec ´curl -w´ avant de supposer.
` },
  ]);

  RD.lessons('reseau-pratique', [
    { t: 'La méthode de dépannage', md: R`
### Du bas vers le haut
| Étape | Linux | Windows (PowerShell) | Si ça échoue |
|---|---|---|---|
| 1. ai-je une adresse ? | ´ip -br a´ | ´ipconfig´ | câble, Wi-Fi, DHCP |
| 2. la passerelle ? | ´ping 192.168.1.1´ | ´ping 192.168.1.1´ | box, commutateur |
| 3. Internet, par adresse ? | ´ping 1.1.1.1´ | ´ping 1.1.1.1´ | box, opérateur |
| 4. les noms ? | ´dig +short exemple.fr´ | ´Resolve-DnsName exemple.fr´ | DNS |
| 5. le port ? | ´nc -zv exemple.fr 443´ | ´Test-NetConnection exemple.fr -Port 443´ | pare-feu, service |
| 6. l'application ? | ´curl -v https://exemple.fr´ | ´curl.exe -v https://exemple.fr´ | certificat, serveur |

Dès qu'une étape **réussit**, tout ce qui est en dessous fonctionne : inutile d'y revenir.

>? Sous Windows PowerShell, ´curl´ est un raccourci d'´Invoke-WebRequest´. Tapez ´curl.exe´.

### Refusé, expiré, inconnu
| Message | Ce que cela prouve |
|---|---|
| ´Connection refused´ | la machine a répondu : rien n'écoute sur ce port |
| ´timed out´ | silence : pare-feu, mauvaise adresse, machine éteinte |
| ´No route to host´ | routage ou ARP |
| ´Could not resolve host´ | DNS seulement |
| ´Connection reset by peer´ | connexion acceptée puis coupée : application, proxy, limite |

### Changer une seule chose à la fois
Autre appareil ? Autre réseau (partage du téléphone) ? Autre navigateur ? Sans VPN ? Chaque essai coupe le problème en deux. **Notez** ce que vous faites : vous devrez l'annuler, ou l'expliquer.

>+ Adresse, passerelle, Internet, DNS, port, application. Le type d'erreur dit déjà où chercher.
` },
    { t: 'Programmer un client et un serveur', md: R`
### Une connexion TCP, sans bibliothèque
´´´python
import socket, threading

def servir(s):
    conn, adresse = s.accept()               # attend un client
    with conn:
        donnees = b""
        while not donnees.endswith(b"\n"):    # TCP est un FLUX : on lit jusqu'au séparateur
            morceau = conn.recv(1024)
            if not morceau:
                break
            donnees += morceau
        conn.sendall(b"echo: " + donnees)

s = socket.create_server(("127.0.0.1", 0))    # 0 : un port libre, au choix du système
threading.Thread(target=servir, args=(s,), daemon=True).start()

with socket.create_connection(s.getsockname(), timeout=5) as c:
    c.sendall("bonjour\n".encode())
    print(c.recv(1024).decode().strip())
s.close()
´´´

>! Erreur de débutant numéro un : croire qu'un ´send´ correspond à un ´recv´. TCP transporte une **suite d'octets**, sans frontière. Il faut un séparateur (´\n´) ou annoncer la longueur.

### Toujours un délai
Sans ´timeout´, un serveur muet bloque votre programme **pour toujours**. Fixez-en un pour la connexion et un pour la lecture, puis réessayez avec une attente croissante et un peu de hasard.

### Voir passer les octets
Lancez Wireshark sur l'interface de boucle locale, filtrez ´tcp.port == 8000´, puis *Suivre le flux TCP*. Vous verrez la poignée de main, vos données en clair, la fermeture. Faites-le une fois en HTTP puis une fois en HTTPS : la différence se retient à vie.

### Écouter où ?
| Adresse | Joignable depuis |
|---|---|
| ´127.0.0.1´ | cette machine seulement |
| ´192.168.1.42´ | le réseau local |
| ´0.0.0.0´ | toutes les interfaces : pare-feu obligatoire |

>+ TCP est un flux : délimitez vos messages. Toujours un délai. Écoutez sur ´127.0.0.1´ tant que rien n'oblige à plus.
` },
  ]);
})();
