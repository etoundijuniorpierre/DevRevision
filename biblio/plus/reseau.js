/* Bibliothèque — Réseau : diagnostiquer, observer, sécuriser. Linux et Windows. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, o) => Object.assign({ t, quand, code }, o);
  const E = (err, quand, code, o) => Object.assign({ t: 'Message : ' + err.split('\n')[0].slice(0, 70), err, quand, code }, o);
  RD.addBiblio({
    id: 'reseau', titre: 'Réseau et audit', icone: '🌐', lang: 'bash', mots: 'réseau internet connexion panne',
    resume: 'Trouver une panne étape par étape, observer le trafic, vérifier TLS et DNS, auditer ses propres machines.',
    intro: R`Une panne se cherche **de bas en haut** : la carte, la passerelle, Internet, le nom, le port, puis l'application. Chaque étape qui réussit élimine tout ce qui est en dessous.

| Étape | Question | Commande |
|---|---|---|
| 1 | Ai-je une adresse ? | ´ip a´, ´ipconfig´ |
| 2 | La passerelle répond-elle ? | ´ping 192.168.1.1´ |
| 3 | Internet répond-il ? | ´ping 1.1.1.1´ |
| 4 | Les noms sont-ils traduits ? | ´dig exemple.fr´, ´nslookup´ |
| 5 | Le port est-il ouvert ? | ´nc -zv hote 443´, ´Test-NetConnection´ |
| 6 | L'application répond-elle ? | ´curl -v https://…´ |

>! Analyser les ports ou le trafic d'une machine qui n'est pas à vous, **sans autorisation écrite**, est un délit. Entraînez-vous sur vos machines, vos conteneurs, ou des plateformes prévues pour cela.`,
    valeurs: [['hote', 'Machine ou site', 'exemple.fr'], ['ip', 'Adresse IP', '192.168.1.20'], ['port', 'Port', '443'], ['carte', 'Carte réseau', 'eth0'], ['sousreseau', 'Votre réseau', '192.168.1.0/24']],
    groupes: [
      { titre: 'Mon adresse et ma machine', items: [
        I('Voir son adresse, sa passerelle, son DNS', '', R`ip -br a
ip route
resolvectl status | head -20`, { ps: 'ipconfig /all\nGet-NetIPConfiguration' }),
        I('Mon adresse vue d\'Internet', '', R`curl -s https://ifconfig.me`, { note: 'Différente de l\'adresse locale : votre box fait de la traduction d\'adresses (NAT).' }),
        I('Quels programmes écoutent, et sur quel port ?', 'Port déjà pris, service exposé par erreur.', R`sudo ss -ltnp
sudo ss -ltnp 'sport = :{{port}}'`, { ps: 'Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, @{n="Prog";e={(Get-Process -Id $_.OwningProcess).Name}} | Sort-Object LocalPort', note: '´127.0.0.1´ : accessible seulement depuis cette machine. ´0.0.0.0´ ou ´[::]´ : accessible depuis tout le réseau.' }),
        I('Libérer un port occupé', '', R`sudo ss -ltnp | grep :{{port}}      # noter le pid
kill 1234`, { ps: 'Get-Process -Id (Get-NetTCPConnection -LocalPort {{port}} -State Listen).OwningProcess\nStop-Process -Id 1234', mots: 'address already in use EADDRINUSE' }),
        I('Connexions en cours', 'Qui parle avec qui ?', R`ss -tnp state established
ss -s`, { ps: 'Get-NetTCPConnection -State Established | Group-Object RemoteAddress | Sort-Object Count -Descending' }),
        I('Calculer un sous-réseau', '', R`python3 -c "import ipaddress as i; r = i.ip_network('{{sousreseau}}'); print(r.netmask, r.num_addresses - 2, r[1], r[-2])"`),
      ] },
      { titre: 'Joindre une machine', items: [
        I('Répond-elle ?', '', R`ping -c 4 {{hote}}`, { ps: 'Test-Connection {{hote}} -Count 4', note: 'Pas de réponse ne prouve rien : beaucoup de pare-feu bloquent le ping. Testez un port.' }),
        I('Le port est-il ouvert ?', '', R`nc -zv -w 3 {{hote}} {{port}}
timeout 3 bash -c '</dev/tcp/{{hote}}/{{port}}' && echo ouvert      # sans rien installer`, { ps: 'Test-NetConnection {{hote}} -Port {{port}}', note: '**Refusé** tout de suite : la machine répond, aucun programme n\'écoute. **Délai dépassé** : un pare-feu jette les paquets, ou la machine est absente.' }),
        I('Où le trajet s\'arrête-t-il ?', '', R`traceroute {{hote}}
mtr -rw -c 20 {{hote}}      # pertes à chaque étape`, { ps: 'tracert {{hote}}\npathping {{hote}}' }),
        I('Qui est sur mon réseau ?', 'Votre réseau uniquement.', R`ip neigh
nmap -sn {{sousreseau}}`, { ps: 'arp -a' }),
        I('Mesurer le débit entre deux machines', '', R`iperf3 -s                # sur la première
iperf3 -c {{ip}} -t 10     # sur la seconde`),
        I('Problème de taille de paquet (MTU)', 'Le ping passe, les gros transferts bloquent, surtout avec un VPN.', R`ping -M do -s 1472 {{hote}}      # diminuer jusqu'à ce que ça passe, puis ajouter 28`, { ps: 'ping -f -l 1472 {{hote}}' }),
      ] },
      { titre: 'DNS', items: [
        I('Traduire un nom', '', R`dig +short {{hote}}
dig {{hote}} MX +short
dig -x 1.1.1.1 +short       # l'inverse : adresse vers nom`, { ps: 'Resolve-DnsName {{hote}}\nResolve-DnsName {{hote}} -Type MX' }),
        I('Mon DNS a-t-il un problème ?', 'Comparer avec un autre serveur.', R`dig @1.1.1.1 {{hote}} +short
dig {{hote}} +trace`, { ps: 'Resolve-DnsName {{hote}} -Server 1.1.1.1' }),
        I('Vider le cache', 'Le nom a changé d\'adresse, votre machine garde l\'ancienne.', R`sudo resolvectl flush-caches`, { ps: 'Clear-DnsClientCache' }),
        I('Vérifier la protection du courriel', 'SPF, DKIM, DMARC contre l\'usurpation.', R`dig {{hote}} TXT +short | grep spf
dig _dmarc.{{hote}} TXT +short`),
        I('Forcer un nom vers une adresse', 'Tester un nouveau serveur avant de changer le DNS.', R`curl --resolve {{hote}}:443:{{ip}} https://{{hote}}/
echo "{{ip}} {{hote}}" | sudo tee -a /etc/hosts      # pour toute la machine`, { note: 'Sous Windows, le fichier est ´C:\\Windows\\System32\\drivers\\etc\\hosts´ (éditeur lancé en administrateur). Pensez à retirer la ligne.' }),
      ] },
      { titre: 'HTTP et TLS', items: [
        I('Voir toute la conversation', '', R`curl -v https://{{hote}}/
curl -sI https://{{hote}}/                       # en-têtes seulement
curl -sSL -o /dev/null -w '%{http_code} %{num_redirects} redirection(s) -> %{url_effective}\n' http://{{hote}}/`),
        I('Où part le temps ?', 'Page lente.', R`curl -s -o /dev/null -w 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  1er octet %{time_starttransfer}  total %{time_total}\n' https://{{hote}}/`, { note: 'Écart entre TLS et premier octet : c\'est le **serveur** qui travaille. Entre premier octet et total : c\'est la **taille** ou le débit.' }),
        I('Date d\'expiration du certificat', '', R`echo | openssl s_client -connect {{hote}}:443 -servername {{hote}} 2>/dev/null | openssl x509 -noout -dates -subject -issuer`),
        I('Un certificat pour le développement local', '', R`mkcert -install
mkcert localhost 127.0.0.1`, { note: 'Sans ´mkcert´ : ´openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost" -keyout cle.pem -out cert.pem´.' }),
        I('Quelles versions de TLS sont acceptées ?', 'Votre serveur ne doit plus accepter 1.0 et 1.1.', R`openssl s_client -connect {{hote}}:443 -tls1_1 </dev/null
nmap --script ssl-enum-ciphers -p 443 {{hote}}`),
        I('Vérifier les en-têtes de sécurité', '', R`curl -sI https://{{hote}}/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type|referrer-policy'`),
      ] },
      { titre: 'Observer le trafic', items: [
        I('Capturer ce qui passe', '', R`sudo tcpdump -i {{carte}} -nn port {{port}}
sudo tcpdump -i any -nn host {{ip}} -w capture.pcap      # à ouvrir dans Wireshark`, { ps: 'pktmon filter add -p {{port}}\npktmon start --etw -m real-time\npktmon stop' }),
        I('Trafic d\'un conteneur', '', R`docker run --rm -it --net container:web nicolaka/netshoot tcpdump -nn port 80`),
        I('Filtres utiles dans Wireshark', '', R`http.request.method == "POST"
dns && ip.addr == {{ip}}
tcp.flags.syn == 1 && tcp.flags.ack == 0      ouvertures de connexion
tcp.analysis.retransmission                   pertes
tls.handshake.extensions_server_name contains "{{hote}}"`, { lang: 'text' }),
        I('Quel programme utilise le réseau ?', '', R`sudo nethogs {{carte}}
sudo iftop -i {{carte}}`, { ps: 'resmon' }),
      ] },
      { titre: 'Accès à distance et tunnels', items: [
        I('Se connecter, copier', '', R`ssh -p 22 awa@{{ip}}
scp fichier.txt awa@{{ip}}:~/
rsync -avz --progress dossier/ awa@{{ip}}:~/dossier/`),
        I('Des noms courts pour ses serveurs', '', R`# ~/.ssh/config
Host prod
  HostName {{ip}}
  User awa
  IdentityFile ~/.ssh/id_ed25519
  ProxyJump rebond`, { lang: 'text' }),
        I('Atteindre une base distante sans l\'exposer', '', R`ssh -N -L 5433:localhost:5432 awa@{{ip}}
# puis se connecter à localhost:5433`, { mots: 'tunnel port forwarding' }),
        I('Montrer son site local à quelqu\'un', '', R`ssh -N -R 8080:localhost:3000 awa@{{ip}}`, { note: 'Le site devient joignable : protégez-le par un mot de passe et coupez le tunnel après la démonstration.' }),
        I('L\'empreinte du serveur a changé', '', R`ssh-keygen -R {{ip}}`, { note: 'Normal après une réinstallation. Sinon, vérifiez l\'empreinte par un autre moyen : quelqu\'un intercepte peut-être la connexion.', mots: 'WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED host key verification failed' }),
      ] },
      { titre: 'Pare-feu', items: [
        I('Tout fermer sauf l\'utile', 'Serveur Linux.', R`sudo ufw default deny incoming
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw limit OpenSSH          # freine les essais de mots de passe
sudo ufw enable && sudo ufw status numbered`, { danger: 'Autorisez SSH **avant** ´enable´, sinon vous vous enfermez dehors.' }),
        I('Limiter à une adresse', '', R`sudo ufw allow from {{ip}} to any port 5432 proto tcp`),
        I('Autoriser un port sous Windows', '', R`# PowerShell administrateur`, { ps: 'New-NetFirewallRule -DisplayName "Mon site" -Direction Inbound -LocalPort {{port}} -Protocol TCP -Action Allow -Profile Private\nRemove-NetFirewallRule -DisplayName "Mon site"' }),
        I('Bannir les attaques répétées', '', R`sudo apt install fail2ban
sudo fail2ban-client status sshd
sudo fail2ban-client set sshd unbanip {{ip}}`),
      ] },
      { titre: 'Auditer ses propres machines', items: [
        I('Quels services sont visibles ?', 'Uniquement sur ce qui vous appartient, ou avec un accord écrit.', R`nmap -sV --top-ports 100 {{ip}}
nmap -p- --min-rate 1000 {{ip}}      # tous les ports
nmap -sV -oN audit.txt {{ip}}        # garder une trace`, { mots: 'scan hacking pentest' }),
        I('Contrôler la configuration d\'un Linux', '', R`sudo lynis audit system
sudo ss -ltnp
awk -F: '$3 == 0' /etc/passwd            # qui a les droits root ?
sudo find / -perm -4000 -type f 2>/dev/null`),
        I('Un labo complet sur son PC', 'Isolé du réseau.', R`docker network create --internal labo
docker run -d --rm --network labo --name cible vulnerables/web-dvwa
docker run --rm -it --network labo instrumentisto/nmap -sV cible`, { mots: 'dvwa entraînement hacking' }),
        I('Failles connues de ses dépendances', '', R`npm audit
pip-audit
trivy fs .
docker scout cves mon-image`),
        I('Traces d\'intrusion', '', R`last -a | head; lastb | head
sudo journalctl -u ssh --since today | grep -i failed
crontab -l; sudo ls -la /etc/cron.*  /etc/systemd/system`),
      ] },
      { titre: 'Messages d\'erreur', items: [
        E('Connection refused', 'La machine répond, mais rien n\'écoute sur ce port.', R`sudo ss -ltnp | grep {{port}}       # sur le serveur
# le programme écoute-t-il seulement sur 127.0.0.1 ? Il faut 0.0.0.0`, { mots: 'ECONNREFUSED' }),
        E('Connection timed out', 'Pare-feu, mauvaise adresse, ou machine éteinte.', R`sudo ufw status
nc -zv -w 3 {{hote}} {{port}}`, { mots: 'ETIMEDOUT délai dépassé', note: 'Dans le cloud, pensez au **groupe de sécurité**.' }),
        E('Could not resolve host', 'Le nom n\'est pas traduit.', R`dig {{hote}}
dig @1.1.1.1 {{hote}}`, { mots: 'ENOTFOUND Name or service not known getaddrinfo' }),
        E('SSL certificate problem: unable to get local issuer certificate', 'Certificat intermédiaire manquant, ou proxy d\'entreprise.', R`openssl s_client -connect {{hote}}:443 -servername {{hote}} -showcerts </dev/null
export NODE_EXTRA_CA_CERTS=/chemin/ca-entreprise.pem      # Node
export REQUESTS_CA_BUNDLE=/chemin/ca-entreprise.pem       # Python`, { note: 'Ne désactivez pas la vérification (´-k´, ´verify=False´) : installez le certificat manquant.', mots: 'self signed certificate CERTIFICATE_VERIFY_FAILED UNABLE_TO_VERIFY_LEAF_SIGNATURE' }),
        E('certificate has expired', '', R`sudo certbot renew --dry-run
sudo certbot renew && sudo systemctl reload nginx`, { note: 'Si le certificat est valide, c\'est l\'**horloge** de votre machine qui est fausse.' }),
        E('502 Bad Gateway / 504 Gateway Timeout', 'Le proxy fonctionne, l\'application derrière non (502) ou trop lentement (504).', R`sudo tail -20 /var/log/nginx/error.log
curl -v http://127.0.0.1:3000/       # l'application, sans le proxy`),
        E('blocked by CORS policy: No \'Access-Control-Allow-Origin\' header', 'Le navigateur protège l\'utilisateur : c\'est le **serveur** qui doit autoriser votre site.', R`curl -sI -H "Origin: http://localhost:5173" http://localhost:8000/api | grep -i access-control`),
        E('No route to host', 'Pas de chemin vers ce réseau.', R`ip route get {{ip}}
ip neigh`),
      ] },
    ],
  });
})();
