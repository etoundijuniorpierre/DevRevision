/* Bibliothèque — Sécurité : réflexes de code, commandes de défense, en-têtes, outils de labo. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'securite', titre: 'Sécurité — les bons réflexes', icone: '🛡️', lang: 'bash',
    resume: 'Requêtes paramétrées, échappement, mots de passe, secrets, durcissement d\'un serveur, outils d\'audit : le code sûr pour chaque situation.',
    intro: R`Chaque fiche montre la version **sûre** à utiliser. Les outils d'attaque ne s'emploient que sur vos propres systèmes ou avec une autorisation écrite.`,
    groupes: [
      { titre: 'Dans le code', items: [
        I('Requête SQL paramétrée (Python)', 'Toute requête contenant une valeur venue de l\'utilisateur.', R`cur.execute("SELECT * FROM clients WHERE email = ? AND actif = ?", (email, 1))`, R`Jamais de f-string ni de concaténation dans une requête.`, 'python'),
        I('Requête paramétrée (Java)', 'JDBC sans ORM.', R`PreparedStatement ps = conn.prepareStatement("SELECT * FROM clients WHERE email = ?");
ps.setString(1, email);
ResultSet rs = ps.executeQuery();`, '', 'java'),
        I('Requête paramétrée (Node / PostgreSQL)', 'Pilote ´pg´.', R`const { rows } = await pool.query("SELECT * FROM clients WHERE email = $1", [email]);`, '', 'javascript'),
        I('Échapper du HTML', 'Afficher un texte fourni par un utilisateur.', R`import html
sortie = html.escape(commentaire)          # Python
// JavaScript : element.textContent = commentaire;`, R`Les moteurs de gabarits le font par défaut : ne désactivez pas l'échappement.`, 'python'),
        I('Hacher un mot de passe', 'Inscription et connexion.', R`from argon2 import PasswordHasher
ph = PasswordHasher()
h = ph.hash(mot_de_passe)        # à stocker
ph.verify(h, saisie)             # lève une exception si incorrect`, R`En Node : ´bcrypt´ ou ´argon2´ ; en Java : Spring Security ´BCryptPasswordEncoder´.`, 'python'),
        I('Jeton aléatoire sûr', 'Réinitialisation de mot de passe, clé d\'API, identifiant de session.', R`import secrets
jeton = secrets.token_urlsafe(32)`, R`Node : ´crypto.randomBytes(32).toString("base64url")´.`, 'python'),
        I('Comparaison en temps constant', 'Comparer un jeton ou une signature.', R`import hmac
if hmac.compare_digest(jeton_recu, jeton_attendu): ...`, '', 'python'),
        I('Commande système sans shell', 'Appeler un programme externe avec une valeur fournie.', R`import subprocess
subprocess.run(["ping", "-c", "1", hote], check=True, timeout=5)`, R`Ne jamais utiliser ´shell=True´ ni ´os.system´ avec une entrée utilisateur.`, 'python'),
        I('Chemin de fichier confiné', 'Servir un fichier demandé par nom.', R`from pathlib import Path
base = Path("/srv/fichiers").resolve()
cible = (base / nom).resolve()
if not cible.is_relative_to(base):
    abort(403)`, '', 'python'),
        I('Lire un secret', 'Clé d\'API, mot de passe de base.', R`import os
cle = os.environ["STRIPE_API_KEY"]    # jamais dans le code ni dans Git`, '', 'python'),
        I('Valider une entrée', 'Données d\'un formulaire ou d\'une API.', R`from pydantic import BaseModel, EmailStr, Field
class Commande(BaseModel):
    email: EmailStr
    quantite: int = Field(ge=1, le=100)`, R`JavaScript : Zod ; Java : Bean Validation (´@Email´, ´@Min´).`, 'python'),
      ] },
      { titre: 'En-têtes et configuration web', items: [
        I('En-têtes de sécurité (nginx)', 'Tout site en production.', R`add_header Strict-Transport-Security "max-age=63072000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Content-Security-Policy "default-src 'self'" always;
server_tokens off;`, '', 'nginx'),
        I('En-têtes de sécurité (Express)', 'API ou site Node.', R`import helmet from "helmet";
app.use(helmet());`, '', 'javascript'),
        I('Cookie de session sûr', 'Toute authentification par cookie.', R`Set-Cookie: session=…; HttpOnly; Secure; SameSite=Lax; Path=/`, '', 'text'),
      ] },
      { titre: 'Serveur Linux', items: [
        I('Pare-feu minimal', 'Nouveau serveur.', R`sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable`, R`Autorisez SSH **avant** d'activer le pare-feu.`),
        I('SSH par clé uniquement', 'Nouveau serveur.', R`ssh-keygen -t ed25519 -C "moi@exemple.fr"
ssh-copy-id admin@serveur
# puis dans /etc/ssh/sshd_config :
#   PermitRootLogin no
#   PasswordAuthentication no
sudo systemctl reload ssh`),
        I('Ports en écoute', 'Vérifier ce qui est exposé.', R`sudo ss -tulpn`),
        I('Tentatives de connexion échouées', 'Détecter une force brute.', R`grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head`),
        I('fail2ban', 'Bannir les IP trop insistantes.', R`sudo apt install fail2ban
sudo fail2ban-client status sshd`),
        I('Vérifier un téléchargement', 'Avant d\'installer une image ou un binaire.', R`sha256sum ubuntu-24.04.iso
# comparer avec l'empreinte publiée sur le site officiel`),
        I('Certificat d\'un site', 'Vérifier l\'expiration ou la chaîne.', R`openssl s_client -connect exemple.fr:443 -servername exemple.fr </dev/null | openssl x509 -noout -dates`),
      ] },
      { titre: 'Audit des dépendances et des images', items: [
        I('Node', 'Avant chaque mise en production.', R`npm audit
npm audit fix`),
        I('Python', 'Avant chaque mise en production.', R`pip install pip-audit
pip-audit -r requirements.txt`),
        I('Image Docker', 'Dans la CI.', R`trivy image monapp:1.0`),
        I('Secrets commités par erreur', 'Analyse d\'un dépôt Git.', R`gitleaks detect --source .`, R`Un secret trouvé doit être **révoqué et changé**, pas seulement supprimé.`),
      ] },
      { titre: 'Labo de test d\'intrusion (autorisé)', items: [
        I('Découvrir les machines', 'Réseau de labo.', R`nmap -sn 192.168.56.0/24`),
        I('Ports et versions', 'Machine de labo.', R`nmap -sV -p- 192.168.56.101`),
        I('Répertoires web', 'Site de labo.', R`gobuster dir -u http://192.168.56.101 -w /usr/share/wordlists/dirb/common.txt`),
        I('Lancer une appli vulnérable d\'entraînement', 'S\'entraîner chez soi.', R`docker run --rm -p 3000:3000 bkimminich/juice-shop`, R`OWASP Juice Shop : une boutique volontairement vulnérable avec des dizaines de défis.`),
      ] },
    ],
  });
})();
