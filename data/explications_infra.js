/* Explications des corrigés : CI/CD, Kubernetes, mise en production, cybersécurité. */
(function () {
  const R = String.raw;
  RD.explain({
    // ---------------- CI/CD ----------------
    'cicd:1': R`Un workflow GitHub Actions :
- ´on: push / pull_request´ : quand le lancer ;
- ´jobs´ : les travaux, chacun sur une machine neuve (´runs-on: ubuntu-latest´) ;
- ´steps´ : récupérer le code (´actions/checkout´), installer Python, les dépendances, puis lancer les tests.

Si ´pytest´ échoue, le commit ou la pull request est marqué en rouge. **But** : aucun code cassé n'arrive sur ´main´ sans être vu.`,
    'cicd:2': R`Même structure pour Node. ´cache: npm´ réutilise les paquets téléchargés d'une exécution à l'autre (CI plus rapide), et ´npm ci´ installe exactement les versions verrouillées.

**Ordre** : lint (style, erreurs simples) avant les tests. On échoue au plus tôt, avec le retour le plus rapide.`,
    'cicd:3': R`Une **matrice** (´strategy.matrix´) duplique le job pour chaque valeur : trois jobs, un par version de Python, exécutés en parallèle. La version courante se lit avec l'expression ´matrix.python´ entre doubles accolades.

**Usage** : vérifier qu'une bibliothèque fonctionne sur toutes les versions supportées, voire sur plusieurs systèmes.`,
    'cicd:4': R`- ´needs: tests´ : le job ´image´ ne tourne que **si les tests ont réussi** ;
- ´if: github.ref == 'refs/heads/main'´ : seulement sur ´main´ ;
- connexion au registre avec un **secret** (´secrets.GITHUB_TOKEN´), jamais un mot de passe écrit dans le fichier ;
- construction et publication de l'image.

C'est le cœur de la **livraison continue** : chaque commit validé sur ´main´ produit une image prête à déployer.`,
    'cicd:5': R`Un **service** de job démarre un conteneur à côté des étapes : une vraie base PostgreSQL, jetable, pour les tests d'intégration. ´ports´ la rend joignable sur ´localhost:5432´, et ´--health-cmd pg_isready´ fait attendre qu'elle soit **prête**.

Tester contre le même moteur qu'en production évite les surprises (SQLite et PostgreSQL ne se comportent pas pareil).`,

    // ---------------- Kubernetes ----------------
    'k8s:1': R`Un **Deployment** décrit l'état voulu ; Kubernetes l'atteint et le maintient :
- ´replicas: 3´ : trois pods identiques. Si l'un meurt, il est recréé ;
- ´selector.matchLabels´ doit correspondre aux ´labels´ du ´template´ : c'est ainsi que le Deployment reconnaît « ses » pods ;
- ´template´ : le modèle de pod (image **versionnée**, port).

**Déclaratif** : on décrit le résultat, pas les commandes pour y arriver.`,
    'k8s:2': R`Les pods sont éphémères et leurs IP changent. Un **Service** fournit une adresse et un nom DNS **stables** (´api´), et répartit le trafic entre les pods ´app: api´.
- ´port: 80´ : le port du Service ;
- ´targetPort: 8000´ : le port de l'application ;
- ´ClusterIP´ : interne au cluster (un Ingress ou un LoadBalancer l'expose dehors).`,
    'k8s:4': R`´kubectl apply -f´ crée les ressources absentes et met à jour les autres pour correspondre au fichier. Relancé sans changement, il ne fait rien (**idempotent**). Les manifestes vivent dans Git : c'est la base du **GitOps**.`,
    'k8s:5': R`´kubectl get pods´ liste les pods : état (Running, Pending, CrashLoopBackOff…), redémarrages, âge. ´-o wide´ ajoute le nœud et l'IP.`,
    'k8s:6': R`Les **espaces de noms** isolent des environnements ou des équipes dans un même cluster. ´-n production´ en cible un ; ´-A´ les affiche tous.`,
    'k8s:7': R`´kubectl describe´ affiche la configuration du pod **et ses événements** : image introuvable (´ImagePullBackOff´), ressources insuffisantes, sonde en échec… Première commande quand un pod ne démarre pas.`,
    'k8s:8': R`´kubectl logs´ affiche la sortie du conteneur. ´-f´ pour suivre ; ´--previous´ pour le conteneur **précédent**, indispensable quand il redémarre en boucle.`,
    'k8s:9': R`´kubectl scale´ change le nombre de répliques à la volée. Pour un réglage automatique selon la charge : un **HorizontalPodAutoscaler**.

**Bonne pratique** : reporter la valeur dans le manifeste versionné, sinon le prochain ´apply´ l'écrase.`,
    'k8s:10': R`´kubectl set image´ change l'image d'un conteneur (´conteneur=image´). Kubernetes fait une **mise à jour progressive** : nouveaux pods créés, anciens retirés au fur et à mesure, sans interruption de service.`,
    'k8s:11': R`´kubectl rollout status´ suit la mise à jour jusqu'à la fin ou l'échec. En CI/CD, il fait échouer le pipeline si le déploiement ne réussit pas.`,
    'k8s:12': R`´kubectl rollout undo´ revient à la **révision précédente** en quelques secondes ; ´rollout history´ liste les révisions. Un retour arrière rapide fait partie de tout bon processus de déploiement.`,
    'k8s:13': R`´kubectl port-forward´ ouvre un tunnel du poste local vers un Service : http://localhost:8080 atteint ´api´ **sans l'exposer publiquement**. Idéal pour déboguer.`,
    'k8s:14': R`Un **Secret** stocke des données sensibles, injectées dans les pods (variables ou fichiers).

**Attention** : par défaut, il est seulement encodé en **base64**, pas chiffré. En production : chiffrement au repos, droits restreints, ou gestionnaire externe (Vault…). Jamais en clair dans Git.`,

    // ---------------- Mise en production ----------------
    'cloud:1': R`Un **reverse proxy** reçoit les requêtes publiques et les transmet à l'application, qui n'écoute qu'en local (´127.0.0.1:8000´) :
- ´proxy_pass´ : la destination ;
- ´Host´, ´X-Real-IP´, ´X-Forwarded-Proto´ : transmettent le vrai domaine, l'IP du client et le protocole. Sans eux, l'application ne voit que nginx.

nginx gère en plus HTTPS, la compression, les fichiers statiques et les limites de débit.`,
    'cloud:2': R`Un domaine, deux usages :
- ´location /´ sert le front. ´try_files $uri /index.html´ renvoie ´index.html´ pour toute route inconnue, ce dont une **application monopage** a besoin ;
- ´location /api/´ relaie vers le backend.

**Avantage** : même origine pour le front et l'API, donc pas de problème de CORS.`,
    'cloud:3': R`´nginx -t´ vérifie la syntaxe **sans** rien appliquer. Toujours avant un ´reload´ : une configuration invalide pourrait couper le site.`,
    'cloud:4': R`´certbot --nginx´ obtient un certificat **gratuit** Let's Encrypt (en prouvant que vous contrôlez le domaine), active HTTPS dans nginx et installe le **renouvellement automatique** (certificats de 90 jours). Prérequis : le DNS pointe vers le serveur.`,
    'cloud:6': R`´terraform plan´ compare le code (infrastructure **voulue**) à l'état réel et affiche créations (+), modifications (~) et destructions (-), sans rien appliquer. Relisez surtout les destructions.`,
    'cloud:7': R`´terraform apply´ exécute le plan après confirmation. L'**infrastructure as code** rend l'infrastructure versionnée, relue et reproductible. L'état (´terraform.tfstate´) est stocké à distance et partagé, jamais modifié à la main.`,

    // ---------------- Cybersécurité ----------------
    'cyber-web:29': R`Le **clickjacking** superpose votre site, invisible, sous un faux bouton : l'utilisateur croit cliquer ailleurs et déclenche une action chez vous (avec sa session). La parade est d'**interdire l'affichage dans un cadre** : ´Content-Security-Policy: frame-ancestors 'none'´ (moderne) ou ´X-Frame-Options: DENY´ (ancien, encore utile).`,
    'cyber-web:32': R`Aucune mesure seule ne suffit, on les combine (**défense en profondeur**) :
- **limitation de débit** par IP **et** par compte (un attaquant change d'IP) ;
- **délai croissant** après les échecs (plutôt qu'un blocage définitif, qui permettrait de bloquer la victime) ;
- **MFA** : le mot de passe seul ne suffit plus ;
- refus des mots de passe **déjà fuités** et alertes sur les connexions suspectes.`,
    'cyber-crypto:1': R`Chaque lettre est ramenée à une position 0-25, décalée, puis ´% 26´ fait boucler de z vers a. Majuscules et minuscules sont traitées séparément.

**Pourquoi c'est faible** : seulement 25 clés possibles. On les essaie toutes en une fraction de seconde (force brute), ou on utilise l'analyse de fréquences.`,
    'cyber-crypto:3': R`On compte chaque lettre (en minuscules, a-z) dans un dictionnaire, puis on prend la plus fréquente ; en cas d'égalité, la plus petite dans l'alphabet (clé ´(-compte, lettre)´).

**Usage en cryptanalyse** : en français, le « e » est la lettre la plus courante. Dans un texte chiffré par César, la lettre la plus fréquente correspond probablement au « e », ce qui donne le décalage.`,
    'cyber-crypto:4': R`Vigenère applique un **César différent à chaque lettre**, selon la lettre correspondante de la clé (a = 0, b = 1…). L'indice ´i´ n'avance que sur les **lettres**, pas sur les espaces : la clé ne se décale pas sur la ponctuation.

**Plus solide que César** (les fréquences sont brouillées), mais cassable dès qu'on devine la longueur de la clé (test de Kasiski).`,
    'cyber-crypto:6': R`Base64 représente des octets avec 64 caractères affichables :
1. on prend 3 octets (24 bits) ;
2. on les découpe en 4 groupes de 6 bits (valeurs 0 à 63) ;
3. chaque groupe devient un caractère de l'alphabet ;
4. un dernier bloc incomplet est complété par des ´=´.

**À retenir** : Base64 est un **encodage**, pas un chiffrement. N'importe qui le décode, sans clé.`,
    'cyber-crypto:7': R`L'opération inverse : chaque caractère (sauf ´=´) redonne 6 bits ; on concatène tous les bits, puis on les relit par paquets de 8 pour retrouver les octets. Les bits en trop à la fin, dus au remplissage, sont ignorés.`,
    'cyber-crypto:8': R`djb2 mélange les caractères : ´h * 33 + code´, à chaque caractère. Le ´% 2**32´ garde le résultat sur 32 bits, comme le ferait un entier machine.

**Fonction de hachage ≠ cryptographique** : djb2 est rapide et sert aux tables de hachage, mais il est trivial de fabriquer des collisions. Pour la sécurité : SHA-256 pour l'intégrité, Argon2 ou bcrypt pour les mots de passe.`,
    'cyber-crypto:10': R`Le **sel** est une valeur aléatoire propre à chaque utilisateur, ajoutée avant le hachage. Deux utilisateurs avec le même mot de passe ont donc des empreintes **différentes**, et les tables précalculées (*rainbow tables*) deviennent inutiles. Le sel est stocké à côté de l'empreinte : il n'est pas secret.

**En vrai** : SHA-256 est **trop rapide** pour des mots de passe. On utilise Argon2id ou bcrypt, lents et salés automatiquement.`,
    'cyber-defense:3': R`Cinq critères indépendants, chacun vaut un point : longueur ≥ 12, minuscule, majuscule, chiffre, caractère spécial. ´any(...)´ teste « au moins un caractère qui… ».

**Nuance** : la **longueur** compte bien plus que la variété. Les recommandations actuelles privilégient les phrases de passe longues et le refus des mots de passe fuités.`,
    'cyber-defense:8': R`Une **redirection ouverte** permet à un attaquant de créer un lien vers votre site qui, après connexion, renvoie vers son site de phishing, avec la crédibilité de votre domaine.

La règle : n'accepter qu'un **chemin relatif local**, qui commence par ´/´ mais **pas** par ´//´ ni ´/\´. Ces deux formes sont interprétées par les navigateurs comme une adresse vers un **autre domaine** (´//pirate.com´).`,
    'cyber-defense:9': R`On garde seulement les chiffres, puis on remplace tout sauf les 4 derniers par ´*´. C'est la règle **PCI DSS** : on n'affiche, ne journalise et ne stocke jamais un numéro de carte complet.

**Principe général** : la **minimisation des données**. Une donnée qu'on n'a pas ne peut pas fuiter.`,
    'cyber-reseau:1': R`´ip a´ (´ip address´) liste les interfaces réseau et leurs adresses IPv4 et IPv6. ´lo´ est la boucle locale (127.0.0.1). C'est le remplaçant moderne de ´ifconfig´.`,
    'cyber-reseau:2': R`´dig´ interroge le DNS et affiche la réponse détaillée : la section ANSWER contient l'enregistrement A (l'adresse IPv4). ´dig +short exemple.fr´ n'affiche que l'IP.`,
    'cyber-reseau:3': R`On précise le **type** d'enregistrement : MX (serveurs de courrier), AAAA (IPv6), TXT (SPF, DKIM, vérifications), NS (serveurs DNS du domaine). En reconnaissance, ces enregistrements révèlent les services utilisés (fournisseur de messagerie…).`,
    'cyber-reseau:4': R`´whois´ interroge les registres de noms de domaine : registraire, dates de création et d'expiration, serveurs DNS. Une étape de **reconnaissance passive** classique : on n'envoie rien à la cible.`,
    'cyber-reseau:5': R`´curl -I´ envoie une requête HEAD et n'affiche que les **en-têtes** de réponse. On vérifie ainsi la présence des en-têtes de sécurité (HSTS, CSP, X-Frame-Options) et ce que le serveur dévoile (´Server: nginx/1.18´ : une version précise aide un attaquant).`,
    'cyber-reseau:6': R`´openssl s_client -connect hôte:port´ établit une connexion TLS et affiche la chaîne de certificats, le protocole et le chiffrement négociés. Ajoutez ´-servername´ quand plusieurs sites partagent la même IP (SNI).`,
    'cyber-reseau:7': R`´openssl x509´ lit un certificat : ´-noout´ n'affiche pas le certificat encodé, ´-dates´ affiche ´notBefore´ et ´notAfter´. Un certificat expiré coupe un site : on surveille cette date.`,
    'cyber-reseau:8': R`´openssl rand -hex 32´ produit 32 octets (256 bits) issus d'un générateur **cryptographiquement sûr**, affichés en hexadécimal.

**Piège** : ne jamais générer un secret avec ´random´ (prévisible). En code : ´secrets.token_hex(32)´ en Python, ´crypto.randomBytes´ en Node.`,
    'cyber-reseau:9': R`´ssh-keygen -t ed25519´ génère une paire de clés moderne (courte, rapide, sûre). ´-C´ ajoute un commentaire pour reconnaître la clé. La clé **privée** (´id_ed25519´) ne quitte jamais votre poste et doit être protégée par une phrase de passe ; la clé **publique** (´.pub´) se dépose sur les serveurs.`,
    'cyber-reseau:10': R`´ssh-copy-id´ ajoute votre clé publique au fichier ´~/.ssh/authorized_keys´ du serveur, avec les bons droits. Ensuite, désactivez l'authentification par mot de passe dans ´sshd_config´ : la force brute devient inutile.`,
    'cyber-reseau:11': R`´sha256sum´ calcule l'**empreinte** du fichier. Si elle est identique à celle publiée par l'éditeur, le fichier n'a pas été altéré (téléchargement corrompu ou piégé). Le moindre bit modifié change complètement l'empreinte.

Pour une garantie complète, l'empreinte publiée doit elle-même être **signée** (GPG).`,
    'cyber-reseau:12': R`´gpg -c´ chiffre en **symétrique** : la même phrase de passe chiffre et déchiffre (´gpg -d rapport.pdf.gpg´). Pour envoyer un fichier à quelqu'un sans partager de secret, on utilise le chiffrement **asymétrique** avec sa clé publique (´gpg -e -r destinataire´).`,
    'cyber-reseau:13': R`**Refus par défaut** : tout le trafic entrant est bloqué, et on n'ouvre explicitement que le strict nécessaire (liste blanche). Un service oublié n'est ainsi pas exposé par accident.`,
    'cyber-reseau:14': R`On autorise SSH **avant** d'activer le pare-feu. Sinon, à l'activation, la connexion en cours est coupée et on perd l'accès au serveur distant (il faut alors passer par la console de l'hébergeur).`,
    'cyber-reseau:15': R`´ufw enable´ active les règles et les rend persistantes au redémarrage. Ordre sûr : règles par défaut → autoriser SSH → autoriser les services → activer → vérifier.`,
    'cyber-reseau:16': R`´ufw status verbose´ affiche l'état, les politiques par défaut et chaque règle. À vérifier après chaque modification.`,
    'cyber-reseau:17': R`´ss -tulpn´ : TCP et UDP, en écoute, numérique, avec processus. Une ligne en ´0.0.0.0:5432´ signifie que PostgreSQL écoute **sur toutes les interfaces**, donc potentiellement depuis Internet ; on veut ´127.0.0.1:5432´. C'est un audit de surface d'attaque en une commande.`,
    'cyber-reseau:18': R`´grep "Failed password"´ extrait les échecs d'authentification SSH du journal, et ´wc -l´ les compte. Des milliers de lignes signalent une **force brute** en cours, d'où l'intérêt de fail2ban et de l'authentification par clé.`,
    'cyber-reseau:19': R`fail2ban surveille les journaux et **bannit temporairement** (via le pare-feu) les IP qui accumulent les échecs. ´status sshd´ affiche le nombre d'échecs détectés et les IP bannies de cette « prison ».`,
    'cyber-reseau:20': R`´tcpdump´ capture les paquets : ´-i eth0´ choisit l'interface, ´port 80´ est un **filtre** de capture. On y voit le HTTP **en clair**, ce qui démontre l'intérêt de HTTPS. ´-w fichier.pcap´ enregistre pour analyser ensuite dans Wireshark.

**Légalité** : uniquement sur un réseau que vous administrez ou avec autorisation.`,
    'cyber-reseau:21': R`´apt update´ rafraîchit la liste des paquets, ´apt upgrade´ installe les nouvelles versions. ´&&´ n'exécute la seconde commande que si la première a réussi.

**La majorité des intrusions exploitent des failles déjà corrigées** : appliquer les mises à jour (voire les automatiser avec ´unattended-upgrades´) est la mesure la plus rentable.`,
    'cyber-reseau:23': R`Chaque en-tête ferme une porte :
- **HSTS** : le navigateur n'utilisera plus que HTTPS pour ce domaine ;
- **nosniff** : pas de devinette du type de fichier (un fichier texte ne sera pas exécuté comme script) ;
- **X-Frame-Options DENY** : contre le clickjacking ;
- **CSP** : liste les sources de scripts autorisées, ce qui limite fortement les XSS ;
- ´server_tokens off´ : masque la version de nginx.

´always´ envoie l'en-tête même sur les pages d'erreur.`,
    'cyber-pentest:4': R`´nmap -sn´ fait une **découverte d'hôtes** (ping scan) sans scanner les ports : on sait quelles machines sont allumées. ´/24´ désigne les 256 adresses de 192.168.56.0 à .255.

**Cadre** : uniquement sur votre labo ou avec une autorisation écrite. Scanner un réseau tiers est illégal.`,
    'cyber-pentest:5': R`Sans option, nmap teste les **1 000 ports les plus courants** et indique leur état (open, closed, filtered). Chaque port ouvert est un service, donc une porte d'entrée potentielle à examiner.`,
    'cyber-pentest:6': R`´-sV´ interroge chaque port ouvert pour identifier le **logiciel et sa version** (´Apache httpd 2.4.49´). Avec la version, on cherche les vulnérabilités connues (CVE) qui la concernent.`,
    'cyber-pentest:7': R`´-p-´ scanne les **65 535** ports. Plus long, mais un service placé sur un port inhabituel (une console d'administration sur 8443, par exemple) échapperait au scan par défaut.`,
    'cyber-pentest:8': R`´-p 22,80,443´ limite le scan à une liste de ports : rapide et discret quand on sait ce qu'on cherche.`,
    'cyber-pentest:9': R`´searchsploit´ cherche dans une copie locale d'Exploit-DB les exploits publics correspondant à un logiciel et une version. Apache 2.4.49 est connu pour une traversée de chemin (CVE-2021-41773).

**Côté défense** : c'est exactement ce que fera un attaquant. D'où l'importance des mises à jour et de ne pas afficher ses versions.`,
    'cyber-pentest:10': R`´gobuster dir´ essaie chaque mot de la liste comme chemin (´/admin´, ´/backup´…) et signale ceux qui existent. On découvre ainsi des pages non liées : interfaces d'administration, sauvegardes oubliées, fichiers ´.git´.

**Défense** : ne rien laisser de sensible dans la racine web, et protéger les zones d'administration.`,
    'cyber-pentest:11': R`´nikto´ teste des milliers de problèmes connus d'un serveur web : fichiers dangereux, versions obsolètes, en-têtes manquants, configurations par défaut. Très bruyant (facilement détecté), il convient à un audit autorisé, pas à une attaque discrète.`,
    'cyber-pentest:12': R`´sqlmap´ automatise la détection et l'exploitation d'injections SQL : il essaie des centaines de charges sur le paramètre et, s'il trouve une faille, ´--dbs´ liste les bases. Les guillemets protègent le ´?´ de l'URL du shell.

**La vraie leçon** : une seule requête construite par concaténation suffit à exposer toute la base. Les requêtes paramétrées rendent cet outil inutile.`,
    'cyber-pentest:13': R`John the Ripper teste chaque mot de la liste (´rockyou.txt´ contient des millions de mots de passe réels issus de fuites) : il le hache et le compare aux empreintes.

**Ce que ça montre** : les mots de passe courants tombent en secondes, surtout avec des hachages rapides sans sel (MD5, SHA-1). D'où Argon2 ou bcrypt, et des mots de passe longs et uniques.`,
    'cyber-pentest:14': R`´sudo -l´ liste les commandes que l'utilisateur peut lancer en administrateur. Une règle trop large (´vim´, ´find´ ou ´python´ en sudo) permet souvent d'obtenir un shell root (voir GTFOBins).

**Défense** : principe du moindre privilège dans ´/etc/sudoers´.`,
    'cyber-pentest:15': R`Un programme **SUID** s'exécute avec les droits de son **propriétaire** (souvent root), quel que soit l'utilisateur qui le lance. ´-perm -4000´ les trouve, et ´2>/dev/null´ masque les erreurs « Permission denied ». Un SUID inhabituel ou mal écrit est une voie classique d'élévation de privilèges.`,
    'cyber-pentest:26': R`MITRE ATT&CK classe les comportements réels des attaquants en **tactiques** (le but : accès initial, persistance, élévation de privilèges, exfiltration…) et **techniques** (le moyen). C'est un langage commun aux équipes d'attaque (red team) et de défense (blue team), pour mesurer ce que la détection couvre réellement.`,
  });
})();
