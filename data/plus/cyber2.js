/* Cybersécurité, deuxième volet : cryptographie, défense, réseau, journaux, tests d'intrusion, bases.
 * Tout s'exerce sur des données inventées ou des chiffres volontairement faibles. */
(function () {
  const R = String.raw;
  const { q, t, fn, cmd, file, out, ck } = RD.dsl;
  const BASE = 'import sqlite3\ndb = sqlite3.connect(":memory:")\ndb.execute("CREATE TABLE clients (nom TEXT)")\ndb.executemany("INSERT INTO clients VALUES (?)", [("Awa",), ("Leo",), ("N\'Diaye",)])';

  // ===================================================================== Cryptographie
  RD.extend('cyber-crypto', [
    fn('xor-hexa', 1, 'XOR en hexadécimal', 'On ne peut pas afficher n\'importe quel octet : on écrit donc le résultat en hexadécimal. Renvoyez le XOR de chaque octet de `texte` (UTF-8) avec l\'octet `cle`, en hexadécimal.', 'xor_hexa', 'texte:str, cle:int -> str',
      [[['attaque a l aube', 90], '3b2e2e3b2b2f3f7a3b7a367a3b2f383f'], [['', 5], ''], [['A', 0], '41'], [['le drapeau est ici', 19], '7f76337761726376726633766067337a707a']],
      R`return bytes(o ^ cle for o in texte.encode()).hex()`, 'XOR est son propre inverse : la même opération chiffre et déchiffre. Avec une clé d\'un seul octet, c\'est un jouet : il n\'y a que 256 clés.'),
    fn('xor-casser', 2, 'Casser un XOR à un octet', 'Le message hexadécimal a été chiffré avec un seul octet inconnu. Le texte clair est en français et contient le mot `indice`. Renvoyez-le, ou une chaîne vide si aucune clé ne convient.', 'casser', 'hexa:str, indice:str -> str',
      [[['3b2e2e3b2b2f3f7a3b7a367a3b2f383f', 'aube'], 'attaque a l aube'], [['7f76337761726376726633766067337a707a', 'drapeau'], 'le drapeau est ici'], [['3b2e2e3b2b2f3f7a3b7a367a3b2f383f', 'midi'], '']],
      R`
octets = bytes.fromhex(hexa)
for cle in range(256):
    clair = bytes(o ^ cle for o in octets)
    if indice.encode() in clair:
        return clair.decode()
return ""`, 'Un mot que l\'on devine dans le message s\'appelle un « mot probable ». C\'est ainsi qu\'Enigma a été cassée. La leçon : la sûreté dépend du nombre de clés.'),
    fn('masque-reutilise', 3, 'Un masque jetable utilisé deux fois', 'Deux messages de même longueur ont été chiffrés par XOR avec **la même** suite d\'octets aléatoires. Vous avez les deux chiffrés (hexadécimal) et le premier message en clair. Retrouvez le second.', 'second', 'c1:str, c2:str, clair1:str -> str',
      [[['695f3b10f0b19b2e5e3713c6a2', '79553b1efabec9785c2d0e82fe', 'bonjour monde'], 'rendez vous 9'], [['00', '03', 'a'], 'b']],
      R`
a, b = bytes.fromhex(c1), bytes.fromhex(c2)
return bytes(x ^ y ^ ord(p) for x, y, p in zip(a, b, clair1)).decode()`, 'c1 ⊕ c2 = m1 ⊕ m2 : la clé disparaît. Réutiliser le **nonce** d\'AES-GCM ou de ChaCha20 produit exactement ce désastre.'),
    fn('affine', 2, 'Le chiffre affine', 'Chaque lettre minuscule d\'indice x devient (a × x + b) mod 26. **Déchiffrez** le texte ; les autres caractères ne changent pas. `a` est toujours premier avec 26.', 'dechiffrer', 'texte:str, a:int, b:int -> str',
      [[['ihhwvc swfrcp', 5, 8], 'affine cipher'], [['bcd', 1, 1], 'abc'], [['', 5, 8], '']],
      R`
inverse = pow(a, -1, 26)
r = ""
for c in texte:
    if "a" <= c <= "z":
        r += chr((ord(c) - 97 - b) * inverse % 26 + 97)
    else:
        r += c
return r`, '« Diviser » modulo 26, c\'est multiplier par l\'inverse : `pow(a, -1, 26)`. Il n\'existe que si `a` et 26 n\'ont aucun diviseur commun.'),
    fn('coincidence', 3, 'Trouver la longueur d\'une clé de Vigenère', 'L\'indice de coïncidence est la probabilité que deux lettres prises au hasard soient identiques : somme de nᵢ(nᵢ − 1), divisée par N(N − 1). Renvoyez-le arrondi à 3 décimales (0.0 si moins de deux lettres). On ne compte que les lettres minuscules.', 'coincidence', 'texte:str -> float',
      [[['aabb'], 0.333], [['aaaa'], 1.0], [['abcd'], 0.0], [['a'], 0.0], [['ab ab!'], 0.333]],
      R`
from collections import Counter
l = [c for c in texte if "a" <= c <= "z"]
n = len(l)
if n < 2:
    return 0.0
return round(sum(k * (k - 1) for k in Counter(l).values()) / (n * (n - 1)), 3)`, 'Environ 0,078 pour du français, 0,038 pour des lettres au hasard. On découpe le chiffré en 2, 3, 4… colonnes : quand l\'indice remonte vers 0,07, on a trouvé la longueur de la clé.'),
    fn('rsa-cles', 3, 'Fabriquer une petite clé RSA', 'À partir de deux nombres premiers `p` et `q` et de l\'exposant public `e`, renvoyez `[n, d]` avec n = p × q et d l\'inverse de e modulo (p − 1)(q − 1).', 'cles', 'p:int, q:int, e:int -> int[]',
      [[[61, 53, 17], [3233, 2753]], [[101, 113, 3533], [11413, 6597]], [[3, 11, 7], [33, 3]]],
      R`return [p * q, pow(e, -1, (p - 1) * (q - 1))]`, 'La clé publique est (n, e), la clé privée d. Connaître p et q suffit à calculer d : toute la sécurité repose sur la difficulté de factoriser n (2 048 bits au moins).'),
    fn('rsa-chiffrer', 2, 'Chiffrer et déchiffrer avec RSA', 'Chiffrer : mᵉ mod n. Déchiffrer : cᵈ mod n. Écrivez la fonction qui fait les deux, rapidement même avec un grand exposant.', 'rsa', 'message:int, exposant:int, n:int -> int',
      [[[65, 17, 3233], 2790], [[2790, 2753, 3233], 65], [[9726, 3533, 11413], 5761], [[5761, 6597, 11413], 9726]],
      R`return pow(message, exposant, n)`, '`pow` à trois arguments travaille en O(log exposant). En pratique, RSA « nu » est dangereux : on ajoute un remplissage aléatoire (OAEP), et l\'on ne chiffre avec RSA qu\'une clé AES.'),
    fn('rsa-factoriser', 3, 'Casser une clé RSA trop petite', 'La clé publique (n, e) est ridiculement courte. Factorisez n, calculez d, puis déchiffrez `c`.', 'casser', 'n:int, e:int, c:int -> int',
      [[[3233, 17, 2790], 65], [[11413, 3533, 5761], 9726], [[33, 7, 29], 2]],
      R`
p = 2
while n % p:
    p += 1
q = n // p
d = pow(e, -1, (p - 1) * (q - 1))
return pow(c, d, n)`, 'Ici, la boucle s\'arrête à la racine de n. Pour 2 048 bits, l\'univers ne suffirait pas. Des clés de 512 bits, encore vues dans de vieux équipements, se cassent en quelques heures.'),
    fn('diffie-hellman', 2, 'Diffie-Hellman : un secret sans rendez-vous', 'Chacun choisit un secret (a et b) et publie gᵃ mod p et gᵇ mod p. Renvoyez `[A, B, secret]` : les deux valeurs publiées, puis le secret commun.', 'echange', 'p:int, g:int, a:int, b:int -> int[]',
      [[[23, 5, 6, 15], [8, 19, 2]], [[23, 5, 1, 1], [5, 5, 5]], [[97, 5, 36, 58], [50, 44, 75]]],
      R`
A, B = pow(g, a, p), pow(g, b, p)
return [A, B, pow(B, a, p)]`, 'Un espion voit p, g, A et B, mais ne peut pas retrouver a. Il peut en revanche **se mettre au milieu** : c\'est pourquoi TLS signe l\'échange avec le certificat du serveur.'),
    fn('hmac', 2, 'Signer avec HMAC', 'Renvoyez le code HMAC-SHA256 du message, en hexadécimal.', 'signer', 'cle:str, message:str -> str',
      [[['cle', 'bonjour'], '1d21223a74daaac1b159785115966a2366d36e8cb943de4a4dd5947879c5018e'], [['cle', '1700000000.POST./commandes.{"id":4}'], '5942f35dd26d1f65db799307bec1a3ba00c9ededc7a3501998367959689c786e']],
      R`
import hashlib
import hmac
return hmac.new(cle.encode(), message.encode(), hashlib.sha256).hexdigest()`, 'HMAC prouve deux choses : le message n\'a pas changé, et son auteur connaît la clé. `sha256(cle + message)` semble équivalent, mais se laisse prolonger par un attaquant.'),
    fn('webhook', 3, 'Vérifier l\'appel d\'un prestataire de paiement', 'Le prestataire signe `"<instant>.<corps>"` avec HMAC-SHA256. Renvoyez `True` seulement si la signature est bonne **et** si l\'instant date de 300 secondes au plus par rapport à `maintenant`.', 'accepter', 'cle:str, instant:int, corps:str, signature:str, maintenant:int -> bool',
      [[['cle', 1700000000, 'POST./commandes.{"id":4}', '5942f35dd26d1f65db799307bec1a3ba00c9ededc7a3501998367959689c786e', 1700000100], true], [['cle', 1700000000, 'POST./commandes.{"id":4}', '5942f35dd26d1f65db799307bec1a3ba00c9ededc7a3501998367959689c786e', 1700000301], false], [['cle', 1700000000, 'POST./commandes.{"id":5}', '5942f35dd26d1f65db799307bec1a3ba00c9ededc7a3501998367959689c786e', 1700000001], false], [['autre', 1700000000, 'POST./commandes.{"id":4}', '5942f35dd26d1f65db799307bec1a3ba00c9ededc7a3501998367959689c786e', 1700000001], false]],
      R`
import hashlib
import hmac
if abs(maintenant - instant) > 300:
    return False
attendue = hmac.new(cle.encode(), f"{instant}.{corps}".encode(), hashlib.sha256).hexdigest()
return hmac.compare_digest(attendue, signature)`, 'Sans l\'instant, un attaquant pourrait **rejouer** un vrai message. `compare_digest` met toujours le même temps, où que soit la première différence.'),
    fn('pbkdf2', 2, 'Ralentir le hachage d\'un mot de passe', 'Renvoyez PBKDF2-HMAC-SHA256 du mot de passe, avec le sel et le nombre de tours donnés, en hexadécimal.', 'deriver', 'mot:str, sel:str, tours:int -> str',
      [[['secret', 'sel', 1000], '3798eff539b5c0273f9e55782993cdec3e26304c1865459854e3347a36ba0c3c'], [['', 'x', 1], 'c9bf622ae9ea3628d7450294bcee8ba328b05607ceccab35fb781a5b2f2bcf17']],
      R`
import hashlib
return hashlib.pbkdf2_hmac("sha256", mot.encode(), sel.encode(), tours).hex()`, 'SHA-256 seul est trop **rapide** : une carte graphique en calcule des milliards par seconde. Répéter 600 000 fois rend chaque essai coûteux. Argon2id consomme aussi de la mémoire : c\'est le choix recommandé.'),
    fn('audit-mots', 2, 'Auditer des mots de passe faibles', 'Vous auditez votre propre base : elle contient des empreintes SHA-256 **sans sel**. Renvoyez, dans l\'ordre des empreintes, le mot de la liste qui correspond, ou `-`.', 'auditer', 'empreintes:str[], mots:str[] -> str[]',
      [[[['e93e24c1b877a15df5e4a8cbb20f351b891b750779cf5e8fb99119a7142d89cf', 'f2d81a260dea8a100dd517984e53c56a7523d96942a834b9cdc249bd4e8c7aa9', '00'], ['123456', 'azerty', 'soleil']], ['soleil', 'azerty', '-']], [[['00'], []], ['-']]],
      R`
import hashlib
connus = {hashlib.sha256(m.encode()).hexdigest(): m for m in mots}
return [connus.get(e, "-") for e in empreintes]`, 'Sans sel, un seul calcul par mot suffit pour **toute** la base. Avec un sel par utilisateur, il faut tout recommencer pour chacun. C\'est la raison d\'être du sel.'),
    fn('pkcs7', 2, 'Le remplissage PKCS#7', 'AES travaille par blocs. PKCS#7 complète le dernier bloc avec n octets de valeur n (un bloc entier si tout est déjà plein). Renvoyez les octets de remplissage pour un message de `longueur` octets et des blocs de `bloc` octets.', 'remplissage', 'longueur:int, bloc:int -> int[]',
      [[[13, 16], [3, 3, 3]], [[4, 4], [4, 4, 4, 4]], [[0, 2], [2, 2]], [[7, 8], [1]]],
      R`
n = bloc - longueur % bloc
return [n] * n`, 'Toujours au moins un octet : sinon, impossible de savoir s\'il y a quelque chose à retirer. Un serveur qui répond différemment selon que le remplissage est bon ou non se laisse déchiffrer (« padding oracle »). GCM évite ce problème.'),
    fn('detecter-ecb', 2, 'Reconnaître le mode ECB', 'En ECB, deux blocs identiques donnent deux chiffrés identiques. Renvoyez `True` si le chiffré (hexadécimal, blocs de 16 octets, soit 32 caractères) contient au moins deux blocs égaux.', 'est_ecb', 'hexa:str -> bool',
      [[['00112233445566778899aabbccddeeff' + 'ffffffffffffffffffffffffffffffff' + '00112233445566778899aabbccddeeff'], true], [['00112233445566778899aabbccddeeff' + 'ffffffffffffffffffffffffffffffff'], false], [[''], false]],
      R`
blocs = [hexa[i:i + 32] for i in range(0, len(hexa), 32)]
return len(set(blocs)) < len(blocs)`, 'La célèbre image du pingouin chiffrée en ECB reste reconnaissable. Utilisez un mode authentifié : AES-GCM ou ChaCha20-Poly1305.'),
    fn('hotp', 3, 'Le code à six chiffres de votre téléphone', 'HOTP : calculez HMAC-SHA1(clé, compteur sur 8 octets). Le dernier demi-octet donne une position o ; lisez 4 octets à partir de o, retirez le bit de signe, gardez le reste modulo 1 000 000. Renvoyez 6 chiffres. (TOTP : compteur = instant ÷ 30.)', 'code', 'cle:str, compteur:int -> str',
      [[['12345678901234567890', 0], '755224'], [['12345678901234567890', 1], '287082'], [['12345678901234567890', 2], '359152'], [['12345678901234567890', 37037036], '081804']],
      R`
import hmac
h = hmac.new(cle.encode(), compteur.to_bytes(8, "big"), "sha1").digest()
o = h[-1] & 15
n = int.from_bytes(h[o:o + 4], "big") & 0x7FFFFFFF
return str(n % 1000000).zfill(6)`, 'Ce sont les valeurs officielles des normes RFC 4226 et 6238. Le serveur et le téléphone partagent la clé (le QR code) et l\'heure : aucun réseau n\'est nécessaire.'),
    fn('jwt-lire', 2, 'Lire un JWT sans clé', 'Un JWT vaut `entete.contenu.signature`, en Base64 pour URL sans `=`. Renvoyez la valeur de `role` du contenu.', 'role', 'jeton:str -> str',
      [[['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhd2EiLCJyb2xlIjoidXNlciJ9.UZUNTX1WeY6Wmlzs8Rnie3V87apaEI8HWv-rcOnlxFk'], 'user'], [['eyJhbGciOiJub25lIn0.eyJzdWIiOiJhd2EiLCJyb2xlIjoiYWRtaW4ifQ.'], 'admin']],
      R`
import base64
import json
c = jeton.split(".")[1]
return json.loads(base64.urlsafe_b64decode(c + "=" * (-len(c) % 4)))["role"]`, 'Un JWT est **signé, pas chiffré** : n\'importe qui lit son contenu. N\'y mettez jamais un secret. `-len(c) % 4` donne le nombre de `=` manquants.'),
    fn('jwt-verifier', 3, 'Vérifier un JWT correctement', 'Renvoyez le `sub` du jeton si, et seulement si, l\'en-tête annonce exactement `HS256` et si la signature HMAC-SHA256 de `entete.contenu` est bonne. Sinon, une chaîne vide.', 'verifier', 'jeton:str, cle:str -> str',
      [[['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhd2EiLCJyb2xlIjoidXNlciJ9.UZUNTX1WeY6Wmlzs8Rnie3V87apaEI8HWv-rcOnlxFk', 'cle'], 'awa'], [['eyJhbGciOiJub25lIn0.eyJzdWIiOiJhd2EiLCJyb2xlIjoiYWRtaW4ifQ.', 'cle'], ''], [['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhd2EiLCJyb2xlIjoiYWRtaW4ifQ.5X_bh3bzYzGLq_SdsHw2k3PKv_KD4Xuo6Xp2kjPwf4U', 'cle'], ''], [['n_importe.quoi', 'cle'], '']],
      R`
import base64
import hashlib
import hmac
import json

def b64(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

try:
    e, c, s = jeton.split(".")
    if json.loads(b64(e)).get("alg") != "HS256":
        return ""
    attendue = hmac.new(cle.encode(), f"{e}.{c}".encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(attendue, b64(s)):
        return ""
    return json.loads(b64(c))["sub"]
except (ValueError, KeyError):
    return ""`, 'Le deuxième jeton annonce `alg: none` : des bibliothèques l\'ont accepté sans signature. C\'est le **serveur** qui fixe l\'algorithme, jamais le jeton. Vérifiez aussi `exp`, `aud` et `iss`.'),
    fn('merkle', 3, 'L\'arbre de Merkle', 'Hachez chaque texte (SHA-256, hexadécimal). Puis hachez les paires voisines concaténées, jusqu\'à n\'en avoir plus qu\'une ; si le nombre est impair, doublez la dernière. Renvoyez la racine.', 'racine', 'textes:str[] -> str',
      [[[['a', 'b', 'c']], '0bdf27bf7ec894ca7cadfe491ec1a3ece840f117989e8c5e9bd7086467bf6c38'], [[['x']], '2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881']],
      R`
import hashlib
h = lambda s: hashlib.sha256(s.encode()).hexdigest()
l = [h(x) for x in textes]
while len(l) > 1:
    if len(l) % 2:
        l.append(l[-1])
    l = [h(l[i] + l[i + 1]) for i in range(0, len(l), 2)]
return l[0]`, 'Changer un seul élément change la racine, et prouver la présence d\'un élément ne demande que log₂(n) empreintes. Git, les chaînes de blocs et les journaux de certificats reposent dessus.'),
    fn('preuve-travail', 2, 'La preuve de travail', 'Trouvez le plus petit entier n ≥ 0 tel que SHA-256(`texte` + n) commence par `zeros` zéros en hexadécimal.', 'miner', 'texte:str, zeros:int -> int',
      [[['bloc', 1], 6], [['abc', 1], 26], [['bloc', 3], 1085], [['abc', 3], 1322]],
      R`
import hashlib
n = 0
while not hashlib.sha256(f"{texte}{n}".encode()).hexdigest().startswith("0" * zeros):
    n += 1
return n`, 'Chaque zéro de plus multiplie le travail par 16, mais vérifier reste instantané. C\'est le principe de Bitcoin, et de certains filtres anti-robots.'),
    out('avalanche', 2, 'L\'effet d\'avalanche', 'python', R`
import hashlib
a = hashlib.sha256(b"chat").hexdigest()
b = hashlib.sha256(b"chaT").hexdigest()
print(len(a), a == b, len(hashlib.sha256(b"x" * 10**6).digest()))`, '64 False 32', 'Une empreinte SHA-256 fait toujours 32 octets, soit 64 caractères hexadécimaux, quelle que soit la taille des données. Changer un bit la change entièrement.'),
    q('gcm', 2, 'Chiffrer ne suffit pas', 'Que garantit un chiffrement **authentifié** comme AES-GCM, en plus de la confidentialité ?', ['Toute modification du message chiffré est détectée', 'Le message ne pourra jamais être intercepté sur le réseau', 'Le destinataire n\'a pas besoin de connaître la clé', 'Deux messages identiques donnent le même chiffré'], 'Sans authentification, un attaquant peut modifier le chiffré à l\'aveugle et changer le clair. C\'est ce qui a cassé de nombreux protocoles.'),
    q('confidentialite-persistante', 3, 'La confidentialité persistante', 'Un attaquant enregistre votre trafic TLS 1.3 pendant un an, puis vole la clé privée du serveur. Peut-il déchiffrer l\'année ?', ['Non : chaque connexion a utilisé une clé temporaire, détruite ensuite', 'Oui : la clé privée du certificat chiffre toutes les données', 'Oui, à condition de connaître aussi l\'adresse IP des clients', 'Seulement les connexions faites la nuit'], 'Diffie-Hellman éphémère : la clé privée ne sert qu\'à **signer** l\'échange. TLS 1.3 l\'impose.'),
    q('enveloppe', 3, 'Chiffrer un million de fichiers', 'Comment changer de clé principale sans rechiffrer un million de fichiers ?', ['Chiffrer chaque fichier avec sa propre clé, elle-même chiffrée par la clé principale', 'Garder pour toujours la même clé principale, mais la cacher mieux', 'Ajouter un sel à chaque nom de fichier', 'Passer d\'AES-256 à AES-128, qui est plus rapide'], 'C\'est le chiffrement par enveloppe des services KMS : seules les petites clés sont rechiffrées.'),
  ]);

  // ===================================================================== Défense
  RD.extend('cyber-defense', [
    ck('reparer-sql', 2, 'Réparer une injection SQL', 'python', 'Cette fonction est vulnérable : `chercher(db, "\' OR 1=1 --")` renvoie toute la table. Réparez-la **sans** filtrer la saisie : utilisez une requête paramétrée.', 'def chercher(db, nom):\n    return [l[0] for l in db.execute(f"SELECT nom FROM clients WHERE nom = \'{nom}\' ORDER BY nom")]\n',
      'def chercher(db, nom):\n    return [l[0] for l in db.execute("SELECT nom FROM clients WHERE nom = ? ORDER BY nom", (nom,))]\n',
      [['chercher(db, "Awa")', ['Awa'], { p: BASE }], ['chercher(db, "\' OR 1=1 --")', [], { p: BASE, label: 'l\'injection ne renvoie rien' }], ['chercher(db, "N\'Diaye")', ['N\'Diaye'], { p: BASE, label: 'un nom avec apostrophe fonctionne' }]], 'La base reçoit la requête et la valeur **séparément** : la valeur ne peut plus devenir du SQL. Le bug des noms avec apostrophe disparaît en même temps.'),
    fn('chemin-sur', 2, 'Bloquer la traversée de dossiers', 'Un utilisateur demande un fichier par son nom. Renvoyez le chemin complet normalisé s\'il reste **dans** `base`, sinon une chaîne vide.', 'chemin_sur', 'base:str, demande:str -> str',
      [[['/srv/docs', 'a.pdf'], '/srv/docs/a.pdf'], [['/srv/docs', '../../etc/passwd'], ''], [['/srv/docs', 'x/../b.pdf'], '/srv/docs/b.pdf'], [['/srv/docs', '/etc/passwd'], ''], [['/srv/docs', '../docs-secrets/x'], '']],
      R`
import posixpath
chemin = posixpath.normpath(posixpath.join(base, demande))
return chemin if chemin.startswith(base + "/") else ""`, 'On normalise **d\'abord**, on compare ensuite. La barre finale compte : `/srv/docs-secrets` commence aussi par `/srv/docs`. Sur un vrai disque, résolvez aussi les liens symboliques (`Path.resolve`).'),
    fn('idor', 2, 'Qui peut lire ce document ?', 'Un document appartient à `proprietaire` et peut être partagé. Renvoyez `True` si l\'utilisateur est le propriétaire, figure dans `partages`, ou a le rôle `admin`.', 'peut_lire', 'utilisateur:str, role:str, proprietaire:str, partages:str[] -> bool',
      [[['awa', 'user', 'awa', []], true], [['leo', 'user', 'awa', []], false], [['leo', 'user', 'awa', ['leo']], true], [['zoe', 'admin', 'awa', []], true], [['', 'user', 'awa', ['leo']], false]],
      R`return role == "admin" or utilisateur == proprietaire or utilisateur in partages`, 'La faille la plus fréquente du web : `/factures/1043` renvoyée à n\'importe quelle personne connectée. Le contrôle se fait **à chaque requête**, côté serveur, sur l\'objet demandé.'),
    fn('jeton-csrf', 3, 'Un jeton anti-CSRF lié à la session', 'Le jeton vaut les 16 premiers caractères de HMAC-SHA256(secret, session). Renvoyez `True` si `jeton` est le bon pour cette session.', 'csrf_valide', 'secret:str, session:str, jeton:str -> bool',
      [[['cle', 'bonjour', '1d21223a74daaac1'], true], [['cle', 'autre', '1d21223a74daaac1'], false], [['cle', 'bonjour', ''], false], [['cle', 'bonjour', '1d21223a'], false]],
      R`
import hashlib
import hmac
attendu = hmac.new(secret.encode(), session.encode(), hashlib.sha256).hexdigest()[:16]
return hmac.compare_digest(attendu, jeton)`, 'Un site piégé peut faire envoyer une requête à votre navigateur, mais ne peut pas **lire** le jeton. Avec des cookies `SameSite=Lax`, c\'est une deuxième barrière.'),
    fn('session-expiree', 2, 'Deux durées pour une session', 'Une session expire après `inactivite` secondes sans action, **et** au plus tard `maximum` secondes après sa création. Renvoyez `True` si elle est encore valable.', 'valable', 'creee:int, derniere:int, maintenant:int, inactivite:int, maximum:int -> bool',
      [[[0, 100, 200, 300, 1000], true], [[0, 100, 500, 300, 1000], false], [[0, 990, 1001, 300, 1000], false], [[0, 100, 400, 300, 1000], true]],
      R`return maintenant - derniere <= inactivite and maintenant - creee <= maximum`, 'Sans durée maximale, un voleur qui agit toutes les cinq minutes garde la session pour toujours. Changez aussi l\'identifiant de session à la connexion.'),
    fn('type-reel', 2, 'Le vrai type d\'un fichier', 'L\'extension ne prouve rien : regardez les premiers octets (hexadécimal). `89504e47` → `png`, `ffd8ff` → `jpg`, `25504446` → `pdf`, `504b0304` → `zip`, `4d5a` → `exe`. Sinon `inconnu`.', 'type_reel', 'debut:str -> str',
      [[['89504e470d0a1a0a'], 'png'], [['4d5a9000'], 'exe'], [['ffd8ffe0'], 'jpg'], [['25504446'], 'pdf'], [['3c3f706870'], 'inconnu']],
      R`
for signature, nom in {"89504e47": "png", "ffd8ff": "jpg", "25504446": "pdf", "504b0304": "zip", "4d5a": "exe"}.items():
    if debut.lower().startswith(signature):
        return nom
return "inconnu"`, 'Un `facture.pdf` qui commence par `4d5a` (MZ) est un programme Windows. Un `.docx` est un zip. Gardez les fichiers reçus **hors** du dossier public et renommez-les.'),
    fn('ssrf', 3, 'Refuser les adresses internes', 'Votre serveur télécharge une image à une adresse donnée par l\'utilisateur. Une fois le nom résolu en IP, renvoyez `True` seulement si l\'adresse est publique.', 'autorisee', 'ip:str -> bool',
      [[['8.8.8.8'], true], [['127.0.0.1'], false], [['10.2.3.4'], false], [['169.254.169.254'], false], [['192.168.1.1'], false], [['::1'], false], [['pas une ip'], false]],
      R`
import ipaddress
try:
    return ipaddress.ip_address(ip).is_global
except ValueError:
    return False`, '`169.254.169.254` donne les clés d\'accès d\'une machine cloud : c\'est la cible favorite des attaques SSRF. Vérifiez l\'IP **résolue**, et refusez les redirections, sinon le contrôle se contourne.'),
    fn('delai-progressif', 2, 'Ralentir les essais', 'Après 3 échecs, chaque nouvel échec double l\'attente : 3 échecs → 1 s, 4 → 2 s, 5 → 4 s… avec un maximum de 900 s. Moins de 3 échecs : 0.', 'attente', 'echecs:int -> int',
      [[[0], 0], [[2], 0], [[3], 1], [[5], 4], [[13], 900], [[60], 900]],
      R`
if echecs < 3:
    return 0
return min(900, 2 ** (echecs - 3))`, 'Bloquer définitivement le compte permettrait à n\'importe qui de bloquer vos utilisateurs. Un délai suffit, compté par compte **et** par adresse.'),
    fn('cookies', 2, 'Analyser un cookie de session', 'Renvoyez les attributs manquants parmi `HttpOnly`, `Secure`, `SameSite`, dans cet ordre. La casse ne compte pas.', 'manquants', 'entete:str -> str[]',
      [[['sid=abc; Path=/; HttpOnly'], ['Secure', 'SameSite']], [['sid=abc; HttpOnly; Secure; SameSite=Lax'], []], [['sid=secure'], ['HttpOnly', 'Secure', 'SameSite']], [['sid=1; secure; samesite=strict'], ['HttpOnly']]],
      R`
attributs = {a.strip().split("=")[0].lower() for a in entete.split(";")[1:]}
return [a for a in ("HttpOnly", "Secure", "SameSite") if a.lower() not in attributs]`, '`HttpOnly` : JavaScript ne peut pas le lire (une faille XSS ne vole plus la session). `Secure` : jamais en HTTP simple. `SameSite` : pas envoyé depuis un autre site.'),
    fn('fuite-secrets', 2, 'Trouver un secret avant le commit', 'Renvoyez les numéros des lignes suspectes (à partir de 1) : une clé AWS (`AKIA` suivi de 16 majuscules ou chiffres), un en-tête `-----BEGIN … PRIVATE KEY-----`, ou `password`/`secret`/`token` suivi de `=` ou `:` et d\'une valeur entre guillemets d\'au moins 8 caractères.', 'lignes_suspectes', 'lignes:str[] -> int[]',
      [[[['x = 1', 'cle = AKIAABCDEFGHIJKLMNOP', 'password = "motdepasse1"']], [2, 3]], [[['token = os.environ["TOKEN"]', 'secret: "abc"']], []], [[['-----BEGIN RSA PRIVATE KEY-----']], [1]], [[['API_TOKEN="0123456789"']], [1]]],
      R`
import re
motifs = [
    r"AKIA[A-Z0-9]{16}",
    r"-----BEGIN .*PRIVATE KEY-----",
    r"(?i)(password|secret|token)\s*[=:]\s*[\"'][^\"']{8,}[\"']",
]
return [i for i, l in enumerate(lignes, 1) if any(re.search(m, l) for m in motifs)]`, 'Les outils `gitleaks` et `trufflehog` font cela sur tout l\'historique. Un secret publié est **perdu** : révoquez-le d\'abord, nettoyez l\'historique ensuite.'),
    fn('affectation-masse', 2, 'L\'affectation de masse', 'Un formulaire de profil est recopié tel quel dans l\'objet utilisateur : en ajoutant `role=admin`, on devient administrateur. Renvoyez les champs reçus qui sont **autorisés**, dans l\'ordre de réception.', 'garder', 'recus:str[], autorises:str[] -> str[]',
      [[[['nom', 'role', 'ville'], ['nom', 'ville', 'bio']], ['nom', 'ville']], [[['est_admin'], ['nom']], []], [[[], ['nom']], []]],
      R`return [c for c in recus if c in autorises]`, 'Une liste de ce qui est **autorisé**, jamais une liste d\'interdits : la prochaine colonne ajoutée à la table serait oubliée. Dans une API, un objet d\'entrée (DTO) joue ce rôle.'),
    fn('journal-propre', 2, 'Des journaux sans secrets ni faux messages', 'Nettoyez un texte avant de le journaliser : remplacez la valeur après `password=`, `token=` ou `cvv=` (jusqu\'à `&`, une espace ou la fin) par `***`, et chaque retour à la ligne par `\\n` écrit en toutes lettres.', 'nettoyer', 'texte:str -> str',
      [[['user=awa&password=abc123&x=1'], 'user=awa&password=***&x=1'], [['token=zzz fin'], 'token=*** fin'], [['a\nb'], 'a\\nb'], [['rien'], 'rien']],
      R`
import re
texte = re.sub(r"(password|token|cvv)=[^&\s]*", r"\1=***", texte)
return texte.replace("\n", "\\n")`, 'Un retour à la ligne dans un nom d\'utilisateur permet d\'écrire une **fausse ligne** de journal (« connexion réussie : admin »). Un journal au format JSON évite le problème.'),
    fn('version-vulnerable', 2, 'Cette version est-elle vulnérable ?', 'Un bulletin annonce qu\'une faille est corrigée à partir de `corrigee`. Renvoyez `True` si `installee` est plus ancienne. Les versions ont le format `a.b.c`.', 'vulnerable', 'installee:str, corrigee:str -> bool',
      [[['2.14.1', '2.17.0'], true], [['2.17.0', '2.17.0'], false], [['10.0.0', '9.9.9'], false], [['1.9.0', '1.10.0'], true]],
      R`
v = lambda s: tuple(int(x) for x in s.split("."))
return v(installee) < v(corrigee)`, 'Comparer les textes donnerait `"1.9.0" > "1.10.0"`. `npm audit`, `pip-audit`, `trivy` et Dependabot font ce travail à partir des bases de vulnérabilités (CVE).'),
    fn('cvss', 1, 'Classer une faille', 'Traduisez une note CVSS en gravité : 0 → `aucune`, jusqu\'à 3.9 → `faible`, 6.9 → `moyenne`, 8.9 → `haute`, au-delà → `critique`.', 'gravite', 'note:float -> str',
      [[[0.0], 'aucune'], [[3.9], 'faible'], [[4.0], 'moyenne'], [[7.5], 'haute'], [[9.8], 'critique'], [[10.0], 'critique']],
      R`
if note == 0:
    return "aucune"
for limite, nom in ((4, "faible"), (7, "moyenne"), (9, "haute")):
    if note < limite:
        return nom
return "critique"`, 'La note décrit la faille, pas **votre** risque : une faille haute exposée sur Internet et déjà exploitée passe avant une critique sur un serveur isolé.'),
    fn('cors', 3, 'Vérifier une origine CORS', 'Renvoyez `True` si l\'origine est `https://exemple.fr` ou un sous-domaine en **https**, sans port.', 'origine_ok', 'origine:str -> bool',
      [[['https://exemple.fr'], true], [['https://app.exemple.fr'], true], [['https://exemple.fr.pirate.com'], false], [['https://pirate-exemple.fr'], false], [['http://exemple.fr'], false], [['null'], false]],
      R`
import re
return re.fullmatch(r"https://([a-z0-9-]+\.)*exemple\.fr", origine) is not None`, 'Les erreurs classiques : `endswith("exemple.fr")` accepte `pirate-exemple.fr`, `startswith` accepte `exemple.fr.pirate.com`, et un point non échappé accepte n\'importe quel caractère.'),
    fn('quantite', 1, 'La faille du panier négatif', 'Une boutique calcule `prix × quantité`. Avec une quantité de −1, le client est crédité. Renvoyez le total, ou −1 si la commande est invalide : quantité hors de 1 à 100, ou prix différent du prix du catalogue.', 'total', 'prix_envoye:int, prix_catalogue:int, quantite:int -> int',
      [[[10, 10, 3], 30], [[10, 10, -1], -1], [[1, 10, 3], -1], [[10, 10, 101], -1], [[10, 10, 1], 10]],
      R`
if not 1 <= quantite <= 100 or prix_envoye != prix_catalogue:
    return -1
return prix_catalogue * quantite`, 'Aucun outil automatique ne trouve ces failles de **logique**. Le mieux est de ne pas demander le prix au navigateur : le serveur le connaît.'),
    fn('csp', 3, 'Relire une politique CSP', 'Renvoyez les problèmes, dans cet ordre : `default-src` si la directive manque, `unsafe-inline` si `script-src` (ou `default-src` à défaut) l\'autorise, `*` si la même directive contient `*`.', 'problemes', 'csp:str -> str[]',
      [[["default-src 'self'; script-src 'self' 'unsafe-inline'"], ['unsafe-inline']], [["script-src *"], ['default-src', '*']], [["default-src 'self'"], []], [["default-src 'unsafe-inline' *; script-src 'self'"], []]],
      R`
d = {}
for morceau in csp.split(";"):
    m = morceau.split()
    if m:
        d[m[0]] = m[1:]
r = [] if "default-src" in d else ["default-src"]
script = d.get("script-src", d.get("default-src", []))
if "'unsafe-inline'" in script:
    r.append("unsafe-inline")
if "*" in script:
    r.append("*")
return r`, '`script-src` remplace `default-src`, il ne s\'y ajoute pas. Pour un script en ligne indispensable, utilisez un `nonce` différent à chaque page plutôt que `unsafe-inline`.'),
    q('sbom', 2, 'La liste des ingrédients', 'Une faille touche une bibliothèque très répandue. Quel document vous dit en une minute si vos applications la contiennent ?', ['Une nomenclature logicielle (SBOM)', 'Le journal d\'accès du serveur web', 'Le contrat de votre hébergeur', 'Le schéma de la base de données'], '`syft` ou `trivy` la produisent. En décembre 2021, avec Log4j, les équipes sans inventaire ont cherché pendant des semaines.'),
    q('toctou', 3, 'Vérifier, puis utiliser', 'Un programme vérifie qu\'un fichier est inoffensif, puis l\'ouvre une seconde fois pour le traiter. Quel est le risque ?', ['Le fichier peut être remplacé entre les deux étapes', 'Le fichier sera toujours verrouillé par la première lecture', 'La vérification prend trop de mémoire', 'Aucun, si le nom du fichier est aléatoire'], 'Ouvrez une seule fois et vérifiez le contenu **déjà ouvert**. Même problème avec un solde : une transaction ou un `UPDATE … WHERE solde >= montant`.'),
    q('rotation', 2, 'Changer un secret sans coupure', 'Comment remplacer la clé d\'une API utilisée par dix services sans interruption ?', ['Accepter les deux clés un moment, migrer, puis révoquer l\'ancienne', 'Couper tous les services une nuit, changer la clé et tout redémarrer', 'Prolonger l\'ancienne clé de dix ans et prévenir les équipes', 'Envoyer la nouvelle clé par courriel à chaque équipe'], 'Une rotation régulière et **automatique** (Vault, gestionnaire de secrets du cloud) évite d\'improviser le jour d\'une fuite.'),
  ]);

  // ===================================================================== Réseau et durcissement
  RD.extend('cyber-reseau', [
    fn('pare-feu', 2, 'La première règle qui correspond', 'Une règle vaut `action réseau port` (`*` = tous les ports), par exemple `allow 10.0.0.0/8 22`. Renvoyez l\'action de la **première** règle qui correspond, sinon `deny`.', 'decision', 'regles:str[], ip:str, port:int -> str',
      [[[['deny 10.0.0.5/32 *', 'allow 10.0.0.0/8 22'], '10.1.2.3', 22], 'allow'], [[['deny 10.0.0.5/32 *', 'allow 10.0.0.0/8 22'], '10.0.0.5', 22], 'deny'], [[['allow 0.0.0.0/0 443'], '8.8.8.8', 80], 'deny'], [[['allow 0.0.0.0/0 *', 'deny 8.8.8.8/32 *'], '8.8.8.8', 80], 'allow']],
      R`
import ipaddress
for r in regles:
    action, reseau, p = r.split()
    if ipaddress.ip_address(ip) in ipaddress.ip_network(reseau) and p in ("*", str(port)):
        return action
return "deny"`, 'Dans le dernier test, la règle d\'interdiction n\'est **jamais** atteinte : l\'ordre compte. Terminez toujours par un refus par défaut.'),
    fn('chevauchement', 2, 'Deux réseaux qui se marchent dessus', 'Vous reliez deux sites par VPN. Renvoyez `True` si leurs réseaux se chevauchent (la liaison ne marchera pas).', 'chevauchent', 'a:str, b:str -> bool',
      [[['192.168.1.0/24', '192.168.0.0/16'], true], [['10.0.0.0/24', '10.0.1.0/24'], false], [['172.16.0.0/12', '172.31.5.0/24'], true]],
      R`
import ipaddress
return ipaddress.ip_network(a).overlaps(ipaddress.ip_network(b))`, 'Tout le monde choisit `192.168.1.0/24`. Prenez des plages peu communes, comme `10.83.0.0/16`, et notez-les.'),
    fn('usurpation-arp', 3, 'Repérer une usurpation ARP', 'Chaque ligne vaut `ip mac`, dans l\'ordre d\'observation. Renvoyez, triées, les adresses IP vues avec **plusieurs** adresses MAC différentes.', 'suspectes', 'lignes:str[] -> str[]',
      [[[['10.0.0.1 aa', '10.0.0.2 bb', '10.0.0.1 cc']], ['10.0.0.1']], [[['10.0.0.1 aa', '10.0.0.1 aa']], []], [[[]], []]],
      R`
vues = {}
for l in lignes:
    ip, mac = l.split()
    vues.setdefault(ip, set()).add(mac)
return sorted(ip for ip, m in vues.items() if len(m) > 1)`, 'L\'attaquant répond « c\'est moi la passerelle » et voit passer tout le trafic. Défenses : inspection ARP sur les commutateurs, et TLS partout. Un changement de carte réseau donne aussi une alerte : vérifiez.'),
    fn('exfiltration-dns', 3, 'Des données cachées dans le DNS', 'Un logiciel malveillant fait sortir des données dans des noms comme `4d5a90a1b2.pirate.com`. Renvoyez les domaines (deux dernières parties), triés, pour lesquels au moins `seuil` noms différents ont une première partie de 20 caractères ou plus.', 'suspects', 'noms:str[], seuil:int -> str[]',
      [[[['aaaaaaaaaaaaaaaaaaaa1.x.com', 'aaaaaaaaaaaaaaaaaaaa2.x.com', 'www.ok.fr'], 2], ['x.com']], [[['aaaaaaaaaaaaaaaaaaaa1.x.com', 'aaaaaaaaaaaaaaaaaaaa1.x.com'], 2], []], [[['www.a.fr', 'mail.a.fr'], 1], []]],
      R`
vus = {}
for n in noms:
    m = n.split(".")
    if len(m) > 2 and len(m[0]) >= 20:
        vus.setdefault(".".join(m[-2:]), set()).add(n)
return sorted(d for d, s in vus.items() if len(s) >= seuil)`, 'Le DNS sort presque toujours du réseau, même quand le reste est bloqué. Imposez votre propre résolveur et surveillez les noms longs et aléatoires. Certains réseaux de diffusion ont aussi des noms longs : gardez une liste d\'exceptions.'),
    fn('expiration', 2, 'Les certificats qui vont expirer', 'Chaque ligne vaut `domaine aaaa-mm-jj`. Renvoyez les domaines dont le certificat expire dans `jours` jours ou moins (ou a déjà expiré), du plus urgent au moins urgent.', 'a_renouveler', 'lignes:str[], aujourdhui:str, jours:int -> str[]',
      [[[['a.fr 2026-01-10', 'b.fr 2026-06-01', 'c.fr 2025-12-31'], '2026-01-01', 30], ['c.fr', 'a.fr']], [[['a.fr 2026-02-01'], '2026-01-01', 30], []], [[['a.fr 2026-01-31'], '2026-01-01', 30], ['a.fr']]],
      R`
from datetime import date
jour = date.fromisoformat(aujourdhui)
l = []
for x in lignes:
    domaine, fin = x.split()
    reste = (date.fromisoformat(fin) - jour).days
    if reste <= jours:
        l.append((reste, domaine))
return [d for _, d in sorted(l)]`, 'Un certificat expiré arrête un site aussi sûrement qu\'une panne. Automatisez avec ACME (Let\'s Encrypt, `certbot`, Caddy), et surveillez quand même.'),
    fn('surface', 1, 'Ce qui n\'a rien à faire là', 'Comparez les ports ouverts aux ports attendus. Renvoyez les ports inattendus, triés.', 'inattendus', 'ouverts:int[], attendus:int[] -> int[]',
      [[[[443, 22, 5432], [22, 443]], [5432]], [[[80], [80, 443]], []], [[[9200, 6379], []], [6379, 9200]]],
      R`return sorted(set(ouverts) - set(attendus))`, 'Lancé chaque nuit depuis **l\'extérieur**, ce petit script attrape la base de données exposée par une erreur de configuration avant qu\'un robot ne la trouve.'),
    cmd('tunnel-ssh', 2, 'Joindre une base sans l\'exposer', 'La base PostgreSQL du serveur `prod.exemple.fr` n\'écoute qu\'en local. Ouvrez un tunnel SSH : le port 5433 de votre PC doit mener au port 5432 du serveur (compte `awa`, sans ouvrir de terminal distant).', ['ssh -N -L 5433:localhost:5432 awa@prod.exemple.fr', 'ssh -L 5433:localhost:5432 -N awa@prod.exemple.fr', 'ssh -N -L 5433:127.0.0.1:5432 awa@prod.exemple.fr', 'ssh -L 5433:127.0.0.1:5432 -N awa@prod.exemple.fr'], '`-L port_local:hôte:port` : l\'hôte est vu **depuis le serveur**. Connectez ensuite votre client à `localhost:5433`. Aucun port de base ouvert sur Internet.'),
    cmd('tls-version', 3, 'Refuser les vieux protocoles', 'Vérifiez si `exemple.fr` accepte encore TLS 1.1, avec `openssl s_client` sur le port 443.', ['openssl s_client -connect exemple.fr:443 -tls1_1', 'openssl s_client -tls1_1 -connect exemple.fr:443'], 'Une erreur de négociation est la **bonne** réponse. TLS 1.0 et 1.1 sont abandonnés ; gardez 1.2 et 1.3.'),
    cmd('ufw-limit', 2, 'Freiner la force brute avec ufw', 'Autorisez SSH, mais bloquez une adresse qui se connecte trop souvent (6 essais en 30 secondes), en une commande `ufw`.', ['sudo ufw limit ssh', 'sudo ufw limit 22/tcp', 'sudo ufw limit 22', 'ufw limit ssh', 'sudo ufw limit OpenSSH'], '`limit` remplace `allow`. Le vrai remède reste d\'interdire les mots de passe : `PasswordAuthentication no`.'),
    file('nftables', 3, 'Un pare-feu nftables complet', 'Écrivez `/etc/nftables.conf` : tout refuser en entrée par défaut, accepter la boucle locale, les connexions déjà établies, puis SSH (22), HTTP (80) et HTTPS (443).', '/etc/nftables.conf', 'text', R`
flush ruleset

table inet filtre {
  chain entree {
    type filter hook input priority 0; policy drop;
    iif lo accept
    ct state established,related accept
    ct state invalid drop
    ip protocol icmp accept
    tcp dport { 22, 80, 443 } accept
  }
}`, [[/hook\s+input[\s\S]*policy\s+drop/, 'refus par défaut en entrée'], [/iif(name)?\s+"?lo"?\s+accept/, 'boucle locale acceptée'], [/ct\s+state\s+(\{\s*)?(established\s*,\s*related|related\s*,\s*established)(\s*\})?\s+accept/, 'connexions établies acceptées'], [/tcp\s+dport\s+(\{[^}]*\b22\b[^}]*\}|22|ssh)\s+accept/, 'port 22 ouvert'], [/tcp\s+dport\s+(\{[^}]*\b443\b[^}]*\}|443|https)\s+accept/, 'port 443 ouvert']], 'Sans la ligne « établies », les réponses à **vos** propres requêtes seraient jetées. Gardez une session SSH ouverte pendant l\'essai, sinon une erreur vous enferme dehors.'),
    file('wireguard', 3, 'Un VPN avec WireGuard', 'Écrivez la configuration du **serveur** : adresse `10.8.0.1/24`, écoute sur le port 51820, sa clé privée `CLE_PRIVEE_SERVEUR`, et un client de clé publique `CLE_PUBLIQUE_CLIENT` qui a l\'adresse 10.8.0.2.', '/etc/wireguard/wg0.conf', 'ini', R`
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = CLE_PRIVEE_SERVEUR

[Peer]
PublicKey = CLE_PUBLIQUE_CLIENT
AllowedIPs = 10.8.0.2/32`, [[/\[Interface\][\s\S]*Address\s*=\s*10\.8\.0\.1\/24/, 'adresse du serveur'], [/ListenPort\s*=\s*51820/, 'port d\'écoute'], [/PrivateKey\s*=\s*CLE_PRIVEE_SERVEUR/, 'clé privée du serveur'], [/\[Peer\][\s\S]*PublicKey\s*=\s*CLE_PUBLIQUE_CLIENT/, 'clé publique du client'], [/AllowedIPs\s*=\s*10\.8\.0\.2\/32/, 'adresse du client']], 'Chacun garde sa clé **privée** et donne sa clé publique. `AllowedIPs` sert à la fois de filtre et de table de routage. Démarrez avec `wg-quick up wg0`.'),
  ]);

  // ===================================================================== Journaux et réponse à incident
  RD.extend('cyber-journaux', [
    fn('taux-erreurs', 2, 'Une vague d\'erreurs 500', 'Chaque ligne vaut `HH:MM code`. Renvoyez les minutes, dans l\'ordre d\'apparition, où plus de la moitié des réponses sont des erreurs 5xx.', 'minutes', 'lignes:str[] -> str[]',
      [[[['10:00 200', '10:00 500', '10:00 503', '10:01 200', '10:01 500']], ['10:00']], [[['09:00 404']], []], [[[]], []]],
      R`
total, erreurs = {}, {}
for l in lignes:
    m, code = l.split()
    total[m] = total.get(m, 0) + 1
    erreurs[m] = erreurs.get(m, 0) + (code[0] == "5")
return [m for m in total if erreurs[m] * 2 > total[m]]`, 'On surveille un **taux**, pas un nombre : 50 erreurs sur un million, ce n\'est rien. Une vague de 500 peut être une panne, ou quelqu\'un qui teste des injections.'),
    fn('horaires', 2, 'Des connexions à trois heures du matin', 'Chaque ligne vaut `utilisateur heure` (0 à 23). L\'habitude d\'un utilisateur est l\'ensemble des heures de `passe`. Renvoyez les lignes de `present` à une heure jamais vue pour cette personne. Un utilisateur inconnu est toujours signalé.', 'inhabituelles', 'passe:str[], present:str[] -> str[]',
      [[[['awa 9', 'awa 10'], ['awa 9', 'awa 3', 'leo 9']], ['awa 3', 'leo 9']], [[[], []], []], [[['x 1'], ['x 1']], []]],
      R`
habitudes = {}
for l in passe:
    u, h = l.split()
    habitudes.setdefault(u, set()).add(h)
return [l for l in present if l.split()[1] not in habitudes.get(l.split()[0], set())]`, 'C\'est l\'idée de base de l\'analyse comportementale (UEBA). Trop stricte, elle noie l\'équipe sous les alertes : on tolère une heure d\'écart et l\'on combine plusieurs signes.'),
    fn('intervalle-regulier', 3, 'Le battement de cœur d\'un logiciel malveillant', 'Un poste infecté contacte son serveur à intervalle presque régulier. À partir des instants (secondes, croissants), renvoyez `True` s\'il y a au moins 4 contacts et si tous les écarts diffèrent de l\'écart moyen de 10 % au plus.', 'regulier', 'instants:int[] -> bool',
      [[[[0, 60, 121, 180, 240]], true], [[[0, 5, 300, 310, 900]], false], [[[0, 60, 120]], false], [[[0, 100, 200, 300]], true]],
      R`
if len(instants) < 4:
    return False
ecarts = [b - a for a, b in zip(instants, instants[1:])]
moyenne = sum(ecarts) / len(ecarts)
return all(abs(e - moyenne) <= 0.1 * moyenne for e in ecarts)`, 'Un humain n\'est jamais aussi régulier. Une sauvegarde ou une mise à jour, si : regardez ensuite **quel** programme parle, et à qui.'),
    fn('fenetre-alerte', 3, 'Regrouper les alertes', 'Des alertes identiques à moins de `duree` secondes de la **précédente** forment un seul incident. À partir des instants croissants, renvoyez le nombre d\'incidents.', 'incidents', 'instants:int[], duree:int -> int',
      [[[[0, 10, 20, 500, 505], 60], 2], [[[], 60], 0], [[[1], 60], 1], [[[0, 50, 100, 150], 60], 1]],
      R`return sum(1 for i, t in enumerate(instants) if i == 0 or t - instants[i - 1] > duree)`, 'Mille alertes pour un même événement épuisent l\'équipe, qui finit par ne plus rien lire. Regrouper est la première qualité d\'un bon outil de supervision.'),
    q('confinement', 2, 'Isoler sans détruire', 'Un poste est sûrement infecté. Quel est le meilleur premier geste ?', ['Le couper du réseau, sans l\'éteindre', 'Le réinstaller immédiatement avec une image propre', 'Lancer un antivirus et continuer à travailler', 'Le redémarrer pour arrêter le programme malveillant'], 'Éteindre efface la mémoire vive, où se trouvent souvent les clés, les connexions et le programme lui-même. Réinstaller vient **après** la collecte des preuves.'),
    q('retour-experience', 1, 'Après l\'incident', 'Quel est le but de la réunion qui suit un incident ?', ['Comprendre ce qui a permis l\'incident et corriger le système', 'Trouver la personne responsable et la sanctionner rapidement', 'Vérifier que personne n\'en parlera à l\'extérieur', 'Décider qui paiera les heures supplémentaires'], 'Si les gens craignent une sanction, ils cachent les erreurs, et l\'incident suivant est découvert trop tard.'),
    t('horloge', 2, 'Des journaux qui ne s\'alignent pas', 'Les journaux de trois serveurs ont quelques minutes d\'écart et la chronologie est impossible à refaire. Quel protocole aurait dû synchroniser les horloges ?', ['NTP', 'ntp'], 'Et journalisez en **UTC** : les fuseaux et l\'heure d\'été faussent toute enquête.'),
  ]);

  // ===================================================================== Tests d'intrusion (cadre autorisé)
  RD.extend('cyber-pentest', [
    fn('perimetre', 1, 'Rester dans le périmètre', 'Le contrat autorise certains réseaux et en exclut d\'autres. Renvoyez les cibles que vous avez le **droit** de tester, dans l\'ordre donné.', 'autorisees', 'cibles:str[], inclus:str[], exclus:str[] -> str[]',
      [[[['10.0.1.5', '10.0.2.9', '8.8.8.8'], ['10.0.0.0/16'], ['10.0.2.0/24']], ['10.0.1.5']], [[['1.2.3.4'], [], []], []]],
      R`
import ipaddress
dans = lambda ip, reseaux: any(ipaddress.ip_address(ip) in ipaddress.ip_network(r) for r in reseaux)
return [c for c in cibles if dans(c, inclus) and not dans(c, exclus)]`, 'Le premier outil d\'un testeur est un **document signé** : cibles, dates, méthodes interdites, contact d\'urgence. Hors périmètre, le même geste est un délit.'),
    fn('lire-nmap', 2, 'Lire un rapport nmap', 'À partir des lignes d\'un rapport, comme `22/tcp   open   ssh   OpenSSH 8.9`, renvoyez `port service` pour chaque port **ouvert**.', 'ouverts', 'lignes:str[] -> str[]',
      [[[['PORT     STATE    SERVICE VERSION', '22/tcp   open     ssh     OpenSSH 8.9', '25/tcp   filtered smtp', '443/tcp  open     https']], ['22 ssh', '443 https']], [[['80/tcp closed http']], []]],
      R`
r = []
for l in lignes:
    m = l.split()
    if len(m) >= 3 and "/" in m[0] and m[1] == "open":
        r.append(m[0].split("/")[0] + " " + m[2])
return r`, '`filtered` : un pare-feu ne répond pas. `closed` : la machine répond, mais rien n\'écoute. Pour automatiser vraiment, demandez du XML (`-oX`) plutôt que de découper du texte.'),
    fn('banniere', 2, 'Ce qu\'un serveur raconte sur lui', 'Parmi des en-têtes HTTP, renvoyez les valeurs de `Server` et `X-Powered-By` qui contiennent un **numéro de version** (un chiffre), dans l\'ordre.', 'bavards', 'entetes:str[] -> str[]',
      [[[['Server: nginx/1.18.0', 'Content-Type: text/html', 'X-Powered-By: PHP/7.4.3']], ['nginx/1.18.0', 'PHP/7.4.3']], [[['server: nginx']], []], [[['Date: 12']], []]],
      R`
r = []
for e in entetes:
    nom, _, valeur = e.partition(":")
    if nom.lower() in ("server", "x-powered-by") and any(c.isdigit() for c in valeur):
        r.append(valeur.strip())
return r`, 'Une version précise permet de chercher les failles connues en dix secondes. Masquez-la (`server_tokens off;`), et surtout, mettez à jour.'),
    fn('robots', 1, 'Un fichier trop bavard', '`robots.txt` demande aux moteurs d\'éviter certains dossiers… et les montre à tout le monde. Renvoyez les chemins des lignes `Disallow:` qui contiennent `admin`, `backup`, `old` ou `private`.', 'interessants', 'lignes:str[] -> str[]',
      [[[['User-agent: *', 'Disallow: /admin/', 'Disallow: /images/', 'disallow: /backup-2023']], ['/admin/', '/backup-2023']], [[['Allow: /admin']], []], [[['Disallow:']], []]],
      R`
r = []
for l in lignes:
    nom, _, chemin = l.partition(":")
    chemin = chemin.strip()
    if nom.strip().lower() == "disallow" and any(m in chemin.lower() for m in ("admin", "backup", "old", "private")):
        r.append(chemin)
return r`, '`robots.txt` n\'est pas une protection. Un dossier sensible se protège par une authentification, ou n\'est pas sur le serveur web du tout.'),
    fn('ctf-poupees', 2, 'CTF : des poupées russes', 'Le drapeau `flag{…}` a été encodé en Base64 plusieurs fois. Décodez jusqu\'à le trouver.', 'ouvrir', 'texte:str -> str',
      [[['V20xNGFGb3pkSGRpTTFaM1dsZFdlbGd6U2pGak0wNXNZek13UFE9PQ=='], 'flag{poupees_russes}'], [['ZmxhZ3t4fQ=='], 'flag{x}'], [['flag{deja}'], 'flag{deja}']],
      R`
import base64
while not texte.startswith("flag{"):
    texte = base64.b64decode(texte).decode()
return texte`, 'Un texte qui n\'utilise que des lettres, des chiffres, `+`, `/` et finit par `=` est presque toujours du Base64. Encoder n\'est **pas** chiffrer.'),
    fn('ctf-lsb', 3, 'CTF : un message dans une image', 'On a caché un texte dans le bit de poids faible de chaque pixel : 8 pixels forment un caractère, bit de poids fort en premier. Un caractère nul marque la fin. Renvoyez le message.', 'extraire', 'pixels:int[] -> str',
      [[[[10, 11, 200, 14, 7, 0, 100, 2, 254, 1, 3, 8, 9, 12, 14, 17, 2, 2, 2, 2, 2, 2, 2, 2]], 'Hi'], [[[2, 2, 2, 2, 2, 2, 2, 2]], '']],
      R`
r = ""
for i in range(0, len(pixels) - 7, 8):
    n = 0
    for p in pixels[i:i + 8]:
        n = n * 2 + (p & 1)
    if n == 0:
        break
    r += chr(n)
return r`, 'Changer 200 en 201 ne se voit pas à l\'œil. `zsteg` et `stegsolve` cherchent ces cachettes. Commencez toujours par `file`, `strings` et `exiftool` : la réponse y est souvent.'),
    fn('ctf-inverser', 3, 'CTF : remonter une vérification', 'Un programme accepte un mot si, pour chaque position i, `(code du caractère XOR 7) + i` est égal à `cible[i]`. Retrouvez le mot.', 'mot', 'cible:int[] -> str',
      [[[[100, 112, 104]], 'cha'], [[[]], ''], [[[100, 108, 100, 100]], 'clef']],
      R`return "".join(chr((c - i) ^ 7) for i, c in enumerate(cible))`, 'Toute la rétro-ingénierie tient là : lire l\'opération, puis l\'inverser **dans l\'ordre contraire**. Vérifier un mot de passe dans le programme du client ne protège donc rien.'),
    fn('priorites', 2, 'Classer les découvertes', 'Chaque ligne vaut `titre;note;exposé` (exposé : `oui` ou `non`). Classez : d\'abord ce qui est exposé sur Internet, puis la note la plus haute, puis l\'ordre alphabétique. Renvoyez les titres.', 'classer', 'lignes:str[] -> str[]',
      [[[['XSS;6.1;oui', 'RCE interne;9.8;non', 'SQLi;9.1;oui']], ['SQLi', 'XSS', 'RCE interne']], [[['b;5.0;non', 'a;5.0;non']], ['a', 'b']]],
      R`
l = [x.split(";") for x in lignes]
l.sort(key=lambda x: (x[2] != "oui", -float(x[1]), x[0]))
return [x[0] for x in l]`, 'Un bon rapport aide à décider : résumé pour la direction, puis pour chaque faille la preuve, l\'impact, la correction et l\'effort. Une liste brute d\'outil ne vaut rien.'),
    cmd('identifier-fichier', 1, 'Identifier un fichier inconnu', 'Un fichier `mystere` n\'a pas d\'extension. Quelle commande donne son vrai type ?', ['file mystere', 'file ./mystere'], '`file` lit les premiers octets, pas le nom.'),
    cmd('chaines', 1, 'Les textes d\'un programme', 'Affichez les textes lisibles contenus dans le programme `mystere`, en ne gardant que les lignes contenant `flag`.', ['strings mystere | grep flag', 'strings ./mystere | grep flag', 'strings mystere | grep -i flag'], 'Mots de passe, adresses et clés écrits dans un programme se lisent en une commande. Ne livrez jamais un secret dans une application, même compilée.'),
    q('preuve-minimale', 2, 'Prouver sans nuire', 'Vous trouvez une injection SQL chez un client. Quelle preuve joindre au rapport ?', ['Le nom et la version de la base, et le nombre de lignes de la table', 'Une copie complète de la table des clients, pour convaincre', 'Une capture après suppression d\'une table peu importante', 'Le mot de passe déchiffré de la directrice'], 'On prouve l\'accès avec le **minimum** de données. Copier des données personnelles crée un second incident, et vous en seriez responsable.'),
    q('chaine-attaque', 3, 'Deux petites failles', 'Un site a une fuite de noms d\'utilisateurs (faible) et aucune limite d\'essais (moyenne). Pourquoi les signaler ensemble ?', ['Combinées, elles permettent de prendre des comptes', 'Parce qu\'un rapport doit contenir au moins deux failles', 'Parce que chacune est critique prise séparément', 'Pour facturer une seule correction'], 'Les attaques réelles enchaînent des défauts modestes. Montrez le **chemin** complet : c\'est lui qui convainc de corriger.'),
    t('bug-bounty-fichier', 2, 'Où signaler une faille ?', 'Quel fichier, placé dans `/.well-known/`, indique à qui signaler une vulnérabilité ?', ['security.txt', '/.well-known/security.txt'], 'Norme RFC 9116. Créez-en un pour votre site : une adresse de contact et une date d\'expiration suffisent.'),
  ]);

  // ===================================================================== Bases : mise en pratique
  RD.extend('cyber-bases', [
    fn('vrai-domaine', 2, 'Où mène vraiment ce lien ?', 'Renvoyez le domaine principal (deux dernières parties du nom d\'hôte) d\'une adresse.', 'domaine', 'url:str -> str',
      [[['https://www.banque.fr/connexion'], 'banque.fr'], [['https://banque.fr.securite-client.com/login'], 'securite-client.com'], [['https://banque.fr@pirate.net/x'], 'pirate.net'], [['http://exemple.org:8080/'], 'exemple.org']],
      R`
from urllib.parse import urlsplit
return ".".join(urlsplit(url).hostname.split(".")[-2:])`, 'On lit un nom de domaine **de droite à gauche**. Tout ce qui précède `@` est un nom d\'utilisateur, pas le site. (Pour `.co.uk`, il faudrait la liste officielle des suffixes.)'),
    fn('homographes', 2, 'Des lettres qui se ressemblent', 'Renvoyez `True` si le nom de domaine contient un caractère qui n\'est ni une lettre `a`-`z`, ni un chiffre, ni `-`, ni `.`.', 'suspect', 'domaine:str -> bool',
      [[['paypal.com'], false], [['pаypal.com'], true], [['exemple-1.fr'], false], [['café.fr'], true]],
      R`
import re
return re.fullmatch(r"[a-z0-9.-]*", domaine) is None`, 'Dans le deuxième test, le « а » est une lettre cyrillique. Les navigateurs affichent alors `xn--…`. Un domaine accentué peut être légitime : c\'est un signe, pas une preuve.'),
    fn('score-hameconnage', 2, 'Noter un courriel suspect', 'Comptez un point par signe présent : `urgent` dans le texte, un lien vers un domaine différent de celui de l\'expéditeur, une pièce jointe en `.exe`, `.js`, `.scr` ou `.iso`. La casse ne compte pas.', 'score', 'texte:str, domaine_expediteur:str, domaine_lien:str, piece:str -> int',
      [[['URGENT : votre compte', 'banque.fr', 'pirate.net', 'facture.exe'], 3], [['Bonjour', 'a.fr', 'a.fr', ''], 0], [['urgent', 'a.fr', 'a.fr', 'x.pdf'], 1], [['x', 'a.fr', 'b.fr', 'Photo.JS'], 2]],
      R`
return (("urgent" in texte.lower())
        + (domaine_expediteur != domaine_lien)
        + piece.lower().endswith((".exe", ".js", ".scr", ".iso")))`, 'La pression et l\'urgence sont les outils principaux du fraudeur. Le bon réflexe : appeler la personne à un numéro **déjà connu**, pas celui du message.'),
    fn('risque', 1, 'Mesurer un risque', 'Risque = probabilité (1 à 4) × impact (1 à 4). Renvoyez `accepter` jusqu\'à 3, `surveiller` jusqu\'à 7, `traiter` au-delà.', 'decision', 'probabilite:int, impact:int -> str',
      [[[1, 3], 'accepter'], [[2, 2], 'surveiller'], [[2, 4], 'traiter'], [[4, 4], 'traiter'], [[1, 4], 'surveiller']],
      R`
r = probabilite * impact
return "accepter" if r <= 3 else "surveiller" if r <= 7 else "traiter"`, 'On ne peut pas tout protéger. Quatre réponses à un risque : le réduire, le transférer (assurance), l\'éviter, ou l\'accepter **par écrit**.'),
    fn('matrice-droits', 2, 'Des rôles et des droits', 'Chaque ligne vaut `role:droit1,droit2`. Renvoyez `True` si au moins un rôle de l\'utilisateur donne le droit demandé.', 'autorise', 'matrice:str[], roles:str[], droit:str -> bool',
      [[[['lecteur:lire', 'editeur:lire,ecrire'], ['lecteur'], 'ecrire'], false], [[['lecteur:lire', 'editeur:lire,ecrire'], ['lecteur', 'editeur'], 'ecrire'], true], [[['a:x'], [], 'x'], false], [[['a:xyz'], ['a'], 'x'], false]],
      R`
droits = {}
for l in matrice:
    role, liste = l.split(":")
    droits[role] = liste.split(",")
return any(droit in droits.get(r, []) for r in roles)`, 'On donne des droits à un **rôle**, puis des rôles aux personnes : au départ d\'un salarié, une seule ligne à retirer. Le dernier test vérifie que `x` n\'est pas cherché dans `xyz`.'),
    fn('temps-force-brute', 2, 'Combien de temps pour tout essayer ?', 'Un mot de passe a `longueur` caractères parmi `alphabet` symboles. L\'attaquant teste `vitesse` mots par seconde. Renvoyez le nombre de **jours entiers** pour tout essayer.', 'jours', 'alphabet:int, longueur:int, vitesse:int -> int',
      [[[26, 8, 1000000], 2], [[62, 8, 1000000], 2527], [[10, 6, 1000000], 0], [[26, 12, 1000000000], 1104]],
      R`return alphabet ** longueur // vitesse // 86400`, 'Ajouter des **caractères** vaut mieux qu\'ajouter des symboles compliqués. Une phrase de quatre ou cinq mots tirés au hasard est longue et facile à retenir.'),
    q('sauvegarde-test', 1, 'La sauvegarde qui rassure', 'Une entreprise sauvegarde tout chaque nuit sur un disque branché en permanence au serveur. Quel est le plus gros problème face à un rançongiciel ?', ['Le disque branché sera chiffré avec le reste', 'Une sauvegarde par nuit fatigue le disque dur', 'La sauvegarde devrait se faire le matin', 'Il faudrait compresser les fichiers'], 'Règle 3-2-1 : trois copies, deux supports, une hors ligne. Et **testez** la restauration : une sauvegarde jamais restaurée n\'est qu\'un espoir.'),
    q('mfa-fatigue', 2, 'Vingt notifications', 'Un employé reçoit vingt demandes de validation sur son téléphone à 2 h du matin. Que se passe-t-il ?', ['Un attaquant a son mot de passe et espère qu\'il valide par lassitude', 'L\'application est en panne et il faut la réinstaller', 'Son téléphone a changé de fuseau horaire', 'Le service informatique teste les comptes'], 'Refuser, changer le mot de passe et prévenir. La parade : saisir un nombre affiché à l\'écran, ou mieux, une clé physique ou un *passkey*.'),
    q('passkey', 2, 'Pourquoi un passkey résiste au hameçonnage ?', 'Un faux site imite parfaitement votre banque. Pourquoi votre *passkey* ne vous trahira-t-il pas ?', ['Il est lié au vrai domaine et refuse de signer pour un autre', 'Il change tout seul toutes les trente secondes', 'Il est envoyé par SMS au lieu d\'être tapé', 'Il est plus long qu\'un mot de passe ordinaire'], 'La clé privée ne quitte pas l\'appareil. Un code à six chiffres, lui, peut être tapé sur le faux site et réutilisé aussitôt.'),
    q('ombre', 2, 'Le service oublié', 'Une équipe a ouvert un serveur de test il y a deux ans. Personne ne s\'en souvient. Pourquoi est-ce grave ?', ['Il n\'est plus mis à jour et reste accessible', 'Il consomme trop d\'électricité pour son usage', 'Il ralentit les autres serveurs de l\'entreprise', 'Son nom de domaine est difficile à retenir'], 'On ne protège que ce que l\'on connaît. L\'inventaire est la première mesure des guides de sécurité.'),
    t('principe-deux', 1, 'Quatre yeux', 'Un virement important exige l\'accord de deux personnes différentes. Comment s\'appelle ce principe ? (« séparation des … »)', ['tâches', 'taches', 'séparation des tâches', 'separation des taches', 'séparation des taches', 'fonctions', 'responsabilités'], 'Une seule personne trompée ou malhonnête ne suffit plus. En développement : la relecture obligatoire avant de fusionner.'),
    t('ransom', 2, 'Payer la rançon ?', 'Selon les autorités, faut-il payer un rançongiciel ? (oui ou non)', ['non', 'Non'], 'Payer finance l\'attaque suivante et ne garantit rien. En France : cybermalveillance.gouv.fr, dépôt de plainte, et notification à la CNIL sous 72 heures si des données personnelles sont touchées.'),
    q('donnees-minimales', 1, 'La meilleure protection', 'Un formulaire d\'inscription à une lettre d\'information demande la date de naissance et l\'adresse postale. Que conseiller ?', ['Ne demander que l\'adresse électronique', 'Chiffrer la date de naissance et l\'adresse postale', 'Rendre ces champs obligatoires pour vérifier l\'identité', 'Garder ces données dix ans au lieu de vingt'], 'Une donnée que l\'on n\'a pas ne peut pas fuir. C\'est aussi une obligation du RGPD : la minimisation.'),
  ]);

  // ===================================================================== Web
  RD.extend('cyber-web', [
    out('echapper-contexte', 2, 'Échapper selon l\'endroit', 'python', R`
import html, json, urllib.parse
s = '"><b>&'
print(html.escape(s))
print(urllib.parse.quote(s))
print(json.dumps(s))`, '&quot;&gt;&lt;b&gt;&amp;\n%22%3E%3Cb%3E%26\n"\\"><b>&"', 'HTML, URL et JavaScript ont chacun leurs règles. Le même texte est sûr dans l\'un et dangereux dans l\'autre : `json.dumps` laisse passer `<b>`, donc `</script>` aussi.'),
    fn('lien-sur', 2, 'Un lien fourni par l\'utilisateur', 'Dans `<a href="…">`, une adresse `javascript:…` exécute du code. Renvoyez l\'adresse si elle commence par `http://`, `https://` ou `/` (mais pas `//`), sinon `#`. Ignorez les espaces du début et la casse.', 'lien_sur', 'url:str -> str',
      [[['https://a.fr'], 'https://a.fr'], [['javascript:alert(1)'], '#'], [['  JavaScript:x'], '#'], [['/profil'], '/profil'], [['//pirate.net'], '#'], [['data:text/html,x'], '#']],
      R`
u = url.strip()
b = u.lower()
if b.startswith(("http://", "https://")) or (b.startswith("/") and not b.startswith("//")):
    return u
return "#"`, 'React et Angular échappent le texte, mais pas toujours les schémas d\'adresse. `//pirate.net` est une adresse complète vers un autre site.'),
    out('pollution', 3, 'La pollution de prototype', 'javascript', R`
function fusionner(cible, source) {
  for (const k in source) {
    if (typeof source[k] === 'object') { cible[k] = cible[k] || {}; fusionner(cible[k], source[k]); }
    else cible[k] = source[k];
  }
}
fusionner({}, JSON.parse('{"__proto__": {"estAdmin": true}}'));
const visiteur = {};
console.log(visiteur.estAdmin);
delete Object.prototype.estAdmin;`, 'true', 'La fusion a écrit dans l\'ancêtre de **tous** les objets. Parades : refuser `__proto__`, `constructor` et `prototype`, utiliser `Object.create(null)` ou une `Map`.'),
    fn('graphql-profondeur', 3, 'Une requête GraphQL trop profonde', 'Une requête comme `{a{b{c}}}` peut faire exploser la base. Renvoyez la profondeur maximale d\'accolades, ou −1 si elles sont mal fermées.', 'profondeur', 'requete:str -> int',
      [[['{a{b{c}}}'], 3], [['{a b}'], 1], [['{a{b}'], -1], [['}{'], -1], [[''], 0]],
      R`
p = maxi = 0
for c in requete:
    if c == "{":
        p += 1
        maxi = max(maxi, p)
    elif c == "}":
        p -= 1
        if p < 0:
            return -1
return maxi if p == 0 else -1`, 'Limitez la profondeur, le coût total et la taille des listes, et désactivez l\'introspection en production si l\'API n\'est pas publique.'),
    q('second-ordre', 3, 'L\'injection de second ordre', 'Le nom `x\'; DROP TABLE t;--` est enregistré sans danger par une requête paramétrée. Où est encore le risque ?', ['Quand un autre traitement le relit et le colle dans une requête', 'Nulle part : une donnée déjà enregistrée est sûre', 'Au moment où la sauvegarde nocturne copie la table', 'Dans l\'index de la colonne, qui l\'exécute'], 'Une donnée venant de **votre** base reste une donnée d\'utilisateur. Chaque requête doit être paramétrée, y compris dans les rapports et les scripts internes.'),
    q('jwt-stockage', 2, 'Où garder le jeton ?', 'Une application web garde son jeton de session dans `localStorage`. Quel est l\'inconvénient principal ?', ['Une seule faille XSS suffit à le voler', 'Il est envoyé automatiquement à tous les sites visités', 'Il disparaît à chaque changement de page', 'Il est limité à vingt caractères'], 'Un cookie `HttpOnly; Secure; SameSite=Lax` n\'est pas lisible par JavaScript. Il faut alors penser au CSRF.'),
    q('desserialisation', 3, 'Relire un objet', 'Pourquoi ne jamais appeler `pickle.loads` sur une donnée reçue du réseau ?', ['Elle peut exécuter du code pendant la lecture', 'Elle est beaucoup plus lente que la lecture d\'un fichier JSON', 'Elle transforme les accents en caractères illisibles', 'Elle n\'accepte pas les dictionnaires'], 'Même danger avec `yaml.load` sans `SafeLoader`, `ObjectInputStream` en Java, `unserialize` en PHP. Préférez JSON et validez sa forme.'),
    q('cache-web', 3, 'La page d\'un autre', 'Des utilisateurs voient parfois le compte de quelqu\'un d\'autre. Le site vient d\'ajouter un CDN. Cause probable ?', ['Une page personnelle a été mise en cache et servie à tous', 'Le CDN mélange les adresses IP des visiteurs', 'Les mots de passe sont trop courts', 'Le certificat est partagé entre deux domaines'], 'Répondez `Cache-Control: private, no-store` pour toute page personnelle, et vérifiez ce que le CDN garde par défaut.'),
  ]);
})();
