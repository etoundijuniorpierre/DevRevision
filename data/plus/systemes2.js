/* Machine, système d'exploitation, embarqué et réseau : des calculs et de petits simulateurs à écrire soi-même. */
(function () {
  const R = String.raw;
  const { q, t, fn, out } = RD.dsl;

  // ===================================================================== La machine
  RD.extend('archi', [
    fn('hexa-lire', 1, 'Lire de l\'hexadécimal', 'Convertissez un texte hexadécimal (avec ou sans `0x`) en entier, sans `int(…, 16)`.', 'lire_hexa', 's:str -> int',
      [[['ff'], 255], [['0x10'], 16], [['0'], 0], [['BEEF'], 48879]],
      R`
s = s.lower()
if s.startswith("0x"):
    s = s[2:]
n = 0
for c in s:
    n = n * 16 + "0123456789abcdef".index(c)
return n`, 'Chaque chiffre vaut 4 bits : deux chiffres font un octet. Voilà pourquoi les couleurs, les adresses et les empreintes s\'écrivent ainsi.'),
    fn('compter-bits', 1, 'Compter les bits à 1', 'Renvoyez le nombre de bits à 1 de `n`, avec `n & (n − 1)` qui efface le dernier bit à 1.', 'bits', 'n:int -> int',
      [[[0], 0], [[7], 3], [[255], 8], [[1024], 1]],
      R`
r = 0
while n:
    n &= n - 1
    r += 1
return r`, 'La boucle ne tourne qu\'autant de fois qu\'il y a de 1. Corollaire : n est une puissance de 2 si `n > 0` et `n & (n − 1) == 0`.'),
    fn('champ-bits', 2, 'Extraire un champ', 'Une couleur est codée sur 24 bits : rouge, vert, bleu. Renvoyez `[r, v, b]`.', 'couleur', 'n:int -> int[]',
      [[[16711680], [255, 0, 0]], [[1193046], [18, 52, 86]], [[0], [0, 0, 0]]],
      R`return [(n >> 16) & 255, (n >> 8) & 255, n & 255]`, 'On décale, puis on masque. Même technique pour les droits Unix, les en-têtes réseau et les registres d\'un microcontrôleur.'),
    fn('signe', 2, 'Relire un nombre signé', 'Un registre de `bits` bits contient la valeur non signée `v`. Renvoyez sa valeur en complément à deux.', 'signe', 'v:int, bits:int -> int',
      [[[255, 8], -1], [[127, 8], 127], [[128, 8], -128], [[65534, 16], -2]],
      R`return v - (1 << bits) if v >> (bits - 1) else v`, 'Le bit de gauche compte négativement. Lire un capteur signé comme un nombre positif donne « 65 534 degrés » au lieu de −2.'),
    fn('cache-lru', 3, 'Le taux de réussite d\'un cache', 'Un cache garde `taille` lignes de 4 cases consécutives, et remplace la plus anciennement utilisée. Renvoyez le nombre de défauts pour la liste d\'adresses.', 'defauts', 'adresses:int[], taille:int -> int',
      [[[[0, 1, 2, 3, 4, 5, 6, 7], 1], 2], [[[0, 4, 0, 4], 1], 4], [[[0, 4, 0, 4], 2], 2], [[[], 4], 0]],
      R`
cache, r = [], 0
for a in adresses:
    ligne = a // 4
    if ligne in cache:
        cache.remove(ligne)
    else:
        r += 1
        if len(cache) == taille:
            cache.pop(0)
    cache.append(ligne)
return r`, 'Lire dans l\'ordre ne coûte qu\'un défaut sur quatre. Parcourir une matrice colonne par colonne peut être dix fois plus lent que ligne par ligne.'),
    fn('amdahl', 2, 'Dix cœurs, dix fois plus vite ?', 'Une part `p` du programme peut être répartie sur `n` cœurs. Loi d\'Amdahl : accélération = 1 / ((1 − p) + p / n). Deux décimales.', 'acceleration', 'p:float, n:int -> float',
      [[[0.9, 10], 5.26], [[1.0, 8], 8.0], [[0.5, 1000], 2.0], [[0.0, 16], 1.0]],
      R`return round(1 / ((1 - p) + p / n), 2)`, 'Si la moitié du programme reste séquentielle, on ne dépassera jamais un facteur 2, même avec mille cœurs.'),
    fn('chaine-processeur', 2, 'Le travail à la chaîne', 'Un processeur découpe chaque instruction en `etapes` étapes d\'un cycle. Renvoyez `[cycles sans chaîne, cycles avec chaîne]` pour `n` instructions.', 'cycles', 'n:int, etapes:int -> int[]',
      [[[1, 5], [5, 5]], [[100, 5], [500, 104]], [[0, 5], [0, 0]]],
      R`return [n * etapes, n + etapes - 1 if n else 0]`, 'Une fois la chaîne remplie, une instruction sort à chaque cycle. Un `if` mal deviné la vide : c\'est le coût d\'une mauvaise prédiction de branchement.'),
    fn('flottant', 3, 'Décoder un flottant', 'Voici les 32 bits d\'un nombre IEEE 754 (texte de 0 et de 1) : 1 bit de signe, 8 d\'exposant (moins 127), 23 de mantisse (avec un 1 devant la virgule). Renvoyez sa valeur.', 'flottant', 'b:str -> float',
      [[['00111111100000000000000000000000'], 1.0], [['11000000010000000000000000000000'], -3.0], [['00111111000000000000000000000000'], 0.5]],
      R`
m = 1 + int(b[9:], 2) / 2 ** 23
v = m * 2.0 ** (int(b[1:9], 2) - 127)
return -v if b[0] == "1" else v`, '23 bits de mantisse donnent environ 7 chiffres exacts ; un `double` (52 bits) en donne 15 ou 16. Jamais de monnaie dans un flottant.'),
    fn('assembleur', 3, 'Une boucle en assembleur', 'Exécutez : `MOV R n` (R = n), `ADD R S` (R += S), `DEC R` (R −= 1), `JNZ R k` (si R ≠ 0, aller à la ligne k, à partir de 0). Les registres valent 0 au départ. Renvoyez A à la fin.', 'executer', 'programme:str[] -> int',
      [[[['MOV A 0', 'MOV B 4', 'MOV C 5', 'ADD A C', 'DEC B', 'JNZ B 3']], 20], [[['MOV A 7']], 7], [[['MOV B 3', 'ADD A B', 'DEC B', 'JNZ B 1']], 6]],
      R`
r, i = {}, 0
while i < len(programme):
    op, a, *reste = programme[i].split()
    i += 1
    if op == "MOV":
        r[a] = int(reste[0])
    elif op == "ADD":
        r[a] = r.get(a, 0) + r.get(reste[0], 0)
    elif op == "DEC":
        r[a] = r.get(a, 0) - 1
    elif r.get(a, 0) != 0:
        i = int(reste[0])
return r.get("A", 0)`, 'Il n\'y a ni `for` ni `while` dans un processeur : seulement des sauts. Le premier programme calcule 4 × 5 par additions.'),
    fn('portes', 1, 'Une addition avec des portes', 'Additionneur complet : à partir des bits a, b et de la retenue r, renvoyez `[somme, nouvelle retenue]` avec seulement `^`, `&` et `|`.', 'additionneur', 'a:int, b:int, r:int -> int[]',
      [[[0, 0, 0], [0, 0]], [[1, 1, 0], [0, 1]], [[1, 1, 1], [1, 1]], [[0, 1, 1], [0, 1]]],
      R`return [a ^ b ^ r, (a & b) | (r & (a ^ b))]`, 'En reliant 64 additionneurs, on obtient l\'addition d\'un processeur 64 bits.'),
    out('masques', 1, 'Des options dans un entier', 'python', R`
LIRE, ECRIRE, EXECUTER = 4, 2, 1
droits = LIRE | ECRIRE
print(droits, bool(droits & EXECUTER))
droits |= EXECUTER
droits &= ~ECRIRE
print(droits, bin(droits))`, '6 False\n5 0b101', '`|` ajoute une option, `& ~` la retire, `&` la teste. Ce sont exactement les droits de `chmod`.'),
    q('ram-ssd', 1, 'Ordres de grandeur', 'Environ combien de fois la mémoire vive est-elle plus rapide d\'accès qu\'un SSD ?', ['Mille fois', 'Deux fois', 'Dix fois', 'Dix millions de fois'], 'Environ 100 ns contre 100 µs. Le cache L1 répond en 1 ns, un disque dur en 10 ms, un serveur à l\'autre bout du monde en 150 ms.'),
    q('instruction-simd', 3, 'Une instruction, plusieurs données', 'Que permet une instruction SIMD ?', ['Appliquer le même calcul à plusieurs nombres d\'un coup', 'Exécuter plusieurs programmes différents en même temps', 'Doubler la fréquence du processeur', 'Économiser la mémoire vive'], 'AVX2 additionne 8 flottants en une instruction. NumPy et les codecs vidéo s\'en servent ; le compilateur le fait parfois seul.'),
    t('capacite', 1, 'Combien de valeurs ?', 'Combien de valeurs différentes tient-on dans 10 bits ?', ['1024'], '2¹⁰ = 1 024. Retenez aussi 2⁸ = 256, 2¹⁶ = 65 536 et 2³² ≈ 4,3 milliards.'),
  ]);

  // ===================================================================== Système d'exploitation
  RD.extend('os', [
    fn('droits', 1, 'Lire des droits', 'Traduisez un nombre à trois chiffres en droits Unix : 754 donne `rwxr-xr--`.', 'droits', 'n:str -> str',
      [[['754'], 'rwxr-xr--'], [['600'], 'rw-------'], [['000'], '---------'], [['777'], 'rwxrwxrwx']],
      R`return "".join((c if int(d) & b else "-") for d in n for c, b in (("r", 4), ("w", 2), ("x", 1)))`, 'Propriétaire, groupe, autres. Sur un dossier, `x` permet d\'y **entrer**, `r` de lister son contenu.'),
    fn('priorites', 2, 'Le plus urgent d\'abord', 'Des tâches `nom:priorité:durée` (petit nombre = urgent). Renvoyez `nom=instant de fin` dans l\'ordre d\'exécution ; à égalité, l\'ordre d\'arrivée.', 'ordonnancer', 'taches:str[] -> str[]',
      [[[['a:2:5', 'b:1:3', 'c:2:1']], ['b=3', 'a=8', 'c=9']], [[[]], []]],
      R`
temps, r = 0, []
for t in sorted(taches, key=lambda t: int(t.split(":")[1])):
    nom, _, duree = t.split(":")
    temps += int(duree)
    r.append(f"{nom}={temps}")
return r`, 'Une tâche peu urgente peut ne jamais passer : c\'est la **famine**. Les systèmes augmentent peu à peu la priorité de celles qui attendent.'),
    fn('attente', 2, 'Le temps d\'attente moyen', 'Les processus arrivent tous en même temps et passent dans l\'ordre. Renvoyez l\'attente moyenne avant de commencer, à 2 décimales.', 'attente', 'durees:int[] -> float',
      [[[[24, 3, 3]], 17.0], [[[3, 3, 24]], 3.0], [[[5]], 0.0]],
      R`
temps = total = 0
for d in durees:
    total += temps
    temps += d
return round(total / len(durees), 2)`, 'Le même travail, dans un autre ordre : 17 contre 3. Une tâche longue en tête bloque tout le monde (l\'effet « convoi »).'),
    fn('banquier', 3, 'L\'algorithme du banquier', '`libre` exemplaires d\'une ressource sont disponibles. Chaque processus en a `pris[i]` et peut en demander jusqu\'à `max[i]`. L\'état est-il sûr : existe-t-il un ordre où tous finissent ?', 'etat_sur', 'libre:int, pris:int[], maxi:int[] -> bool',
      [[[2, [1, 4, 2], [4, 6, 5]], true], [[1, [1, 4, 2], [4, 6, 8]], false], [[0, [3], [3]], true], [[3, [], []], true]],
      R`
reste = list(range(len(pris)))
while reste:
    ok = [i for i in reste if maxi[i] - pris[i] <= libre]
    if not ok:
        return False
    libre += pris[ok[0]]
    reste.remove(ok[0])
return True`, 'Un processus qui finit rend tout ce qu\'il avait. En pratique, on évite plutôt l\'interblocage en prenant toujours les verrous dans le même ordre.'),
    fn('inode', 2, 'La taille sur le disque', 'Un fichier occupe toujours des blocs entiers. Renvoyez la place totale occupée par des fichiers de ces tailles, avec des blocs de `bloc` octets.', 'occupe', 'tailles:int[], bloc:int -> int',
      [[[[1, 4096, 4097], 4096], 16384], [[[], 4096], 0], [[[0, 10], 512], 512]],
      R`return sum((t + bloc - 1) // bloc * bloc for t in tailles)`, 'Un million de fichiers d\'un octet occupe 4 Go. C\'est pourquoi `du` et `ls -l` ne donnent pas le même chiffre.'),
    fn('chemin', 2, 'Simplifier un chemin', 'Simplifiez un chemin absolu : `.` ne change rien, `..` remonte, les `/` répétés comptent pour un seul. On ne remonte jamais au-dessus de `/`.', 'simplifier', 'chemin:str -> str',
      [[['/a/./b/../../c/'], '/c'], [['/../'], '/'], [['/home//etu/doc'], '/home/etu/doc'], [['/a/b/..'], '/a']],
      R`
pile = []
for p in chemin.split("/"):
    if p == "..":
        if pile:
            pile.pop()
    elif p and p != ".":
        pile.append(p)
return "/" + "/".join(pile)`, 'Tout serveur de fichiers doit faire ce calcul **avant** de vérifier le dossier autorisé : c\'est la défense contre la traversée de dossiers.'),
    fn('semaphore', 3, 'Suivre un sémaphore', 'Un sémaphore vaut `n`. Chaque processus fait `P nom` (prendre) ou `V nom` (rendre). S\'il n\'y a plus de place, il attend, et passe dès qu\'une place se libère (premier arrivé, premier servi). Renvoyez les noms dans l\'ordre où ils obtiennent une place.', 'semaphore', 'n:int, actions:str[] -> str[]',
      [[[1, ['P a', 'P b', 'V a', 'P c', 'V b']], ['a', 'b', 'c']], [[2, ['P a', 'P b', 'P c']], ['a', 'b']], [[1, []], []]],
      R`
file, r = [], []
for x in actions:
    op, nom = x.split()
    if op == "P":
        if n:
            n -= 1
            r.append(nom)
        else:
            file.append(nom)
    elif file:
        r.append(file.pop(0))
    else:
        n += 1
return r`, 'Un verrou (mutex) est un sémaphore à une place. Un groupe de 10 connexions à la base est un sémaphore à dix places.'),
    fn('buddy', 2, 'Arrondir à la puissance de 2', 'L\'allocateur donne des blocs dont la taille est une puissance de 2 (16 au minimum). Renvoyez `[taille donnée, octets perdus]`.', 'bloc', 'n:int -> int[]',
      [[[20], [32, 12]], [[16], [16, 0]], [[1], [16, 15]], [[1025], [2048, 1023]]],
      R`
t = 16
while t < n:
    t *= 2
return [t, t - n]`, 'C\'est la fragmentation **interne** : de la place perdue dans les blocs. L\'externe est de la place libre, mais en morceaux trop petits.'),
    fn('horloge', 3, 'L\'algorithme de l\'horloge', '`n` cases mémoire. À chaque accès : si la page est là, son bit passe à 1. Sinon, l\'aiguille avance ; une case à 1 passe à 0 et est épargnée ; une case à 0 (ou vide) est remplacée, avec le bit à 1, et l\'aiguille avance d\'une case. Renvoyez le nombre de défauts.', 'horloge', 'pages:int[], n:int -> int',
      [[[[1, 2, 3, 1, 4], 3], 4], [[[1, 1, 1], 2], 1], [[[1, 2, 1, 3, 1, 2], 2], 5], [[[], 3], 0]],
      R`
cases, bits, i, r = [None] * n, [0] * n, 0, 0
for p in pages:
    if p in cases:
        bits[cases.index(p)] = 1
        continue
    r += 1
    while bits[i]:
        bits[i] = 0
        i = (i + 1) % n
    cases[i], bits[i] = p, 1
    i = (i + 1) % n
return r`, 'Une approximation de LRU avec un seul bit par page : c\'est (en plus élaboré) ce que font Linux et PostgreSQL.'),
    q('fork', 2, 'fork et copie', 'Un processus de 2 Go appelle `fork()`. Combien de mémoire de plus faut-il aussitôt ?', ['Presque rien : les pages sont partagées', 'Exactement 2 Go, tout de suite', '4 Go, pour les deux processus', '1 Go, soit la moitié'], 'C\'est la **copie sur écriture** : une page n\'est dupliquée que lorsqu\'un des deux la modifie. Redis s\'en sert pour sauvegarder pendant qu\'il travaille.'),
    q('fsync', 3, 'Écrit, mais perdu', 'Un programme écrit un fichier, affiche « enregistré », et une coupure de courant suit. Le fichier est vide. Pourquoi ?', ['Les données étaient encore dans le cache du système', 'Le disque refuse toute écriture sans mot de passe', 'Le programme avait trop de threads', 'Le fichier était ouvert en lecture seule'], '`fsync` force l\'écriture réelle. Une base de données l\'appelle à chaque validation. Pour un fichier de réglages : écrire à côté, `fsync`, puis renommer.'),
    t('pid', 1, 'Le premier processus', 'Quel est le numéro (PID) du premier processus lancé sous Linux, et dans chaque conteneur ?', ['1'], 'Sous Linux, c\'est en général `systemd`. Dans un conteneur, c\'est votre programme : il doit donc savoir recevoir `SIGTERM`.'),
  ]);

  // ===================================================================== Embarqué
  RD.extend('embarque', [
    fn('registre-ordres', 2, 'Allumer, éteindre, inverser', 'Appliquez au registre 8 bits les ordres `+n` (bit n à 1), `-n` (à 0), `^n` (inverser). Renvoyez la valeur finale.', 'registre', 'valeur:int, ordres:str[] -> int',
      [[[0, ['+0', '+3']], 9], [[255, ['-7', '^0']], 126], [[5, []], 5]],
      R`
for o in ordres:
    m = 1 << int(o[1:])
    if o[0] == "+":
        valeur |= m
    elif o[0] == "-":
        valeur &= ~m
    else:
        valeur ^= m
return valeur`, 'En C : `PORTB |= (1 << 3);`, `PORTB &= ~(1 << 3);`, `PORTB ^= (1 << 3);`. Écrire `PORTB = 8` éteindrait toutes les autres broches.'),
    fn('pwm', 1, 'La tension d\'un PWM', 'Une sortie PWM à 5 V a un rapport cyclique codé de 0 à 255. Renvoyez la tension moyenne, à 2 décimales.', 'tension', 'valeur:int -> float',
      [[[255], 5.0], [[0], 0.0], [[128], 2.51], [[51], 1.0]],
      R`return round(5 * valeur / 255, 2)`, 'La broche ne sort que 0 ou 5 V, mais très vite. Une LED ou un moteur « voit » la moyenne.'),
    fn('servo', 2, 'Un angle en microsecondes', 'Un servomoteur attend une impulsion de 1 000 µs (0°) à 2 000 µs (180°). Limitez l\'angle à cet intervalle et renvoyez la durée entière.', 'impulsion', 'angle:int -> int',
      [[[0], 1000], [[90], 1500], [[180], 2000], [[-20], 1000], [[400], 2000]],
      R`return 1000 + max(0, min(180, angle)) * 1000 // 180`, 'Toujours borner une commande qui agit sur du matériel : un servo forcé contre sa butée chauffe et casse.'),
    fn('mediane-glissante', 2, 'Filtrer un capteur qui saute', 'Renvoyez, pour chaque position à partir de la troisième, la médiane des trois dernières mesures.', 'filtrer', 'mesures:int[] -> int[]',
      [[[[20, 21, 900, 22, 21]], [21, 22, 22]], [[[1, 2]], []], [[[5, 5, 5]], [5]]],
      R`return [sorted(mesures[i - 2:i + 1])[1] for i in range(2, len(mesures))]`, 'Une moyenne aurait été faussée par le 900 ; la médiane l\'ignore complètement.'),
    fn('passe-bas', 2, 'Un filtre sans tableau', 'Filtre passe-bas entier : `y ← y + (x − y) // 4`, en partant de y = première mesure. Renvoyez la dernière valeur de y.', 'passe_bas', 'mesures:int[] -> int',
      [[[[100, 100]], 100], [[[0, 100, 100]], 43], [[[40]], 40]],
      R`
y = mesures[0]
for x in mesures[1:]:
    y += (x - y) // 4
return y`, 'Une seule variable, aucune virgule : parfait pour un microcontrôleur de 2 ko de mémoire. La division par 4 se fait par un simple décalage.'),
    fn('hysteresis', 2, 'Un chauffage qui ne clignote pas', 'Le chauffage s\'allume sous `bas`, s\'éteint au-dessus de `haut`, et garde son état entre les deux (éteint au départ). Renvoyez les états.', 'chauffage', 'temperatures:int[], bas:int, haut:int -> bool[]',
      [[[[20, 17, 19, 22, 19], 18, 21], [false, true, true, false, false]], [[[], 1, 2], []]],
      R`
etat, r = False, []
for t in temperatures:
    if t < bas:
        etat = True
    elif t > haut:
        etat = False
    r.append(etat)
return r`, 'Avec un seul seuil, le relais claquerait plusieurs fois par seconde autour de 18° et s\'userait en quelques jours.'),
    fn('trame', 3, 'Lire une trame série', 'Une trame : `[170, longueur, données…, contrôle]`, où contrôle = somme des données modulo 256. Renvoyez les données, ou une liste vide si la trame est invalide.', 'lire', 'octets:int[] -> int[]',
      [[[[170, 2, 10, 20, 30]], [10, 20]], [[[170, 2, 10, 20, 31]], []], [[[1, 0, 0]], []], [[[170, 5, 1, 1]], []], [[[170, 2, 200, 100, 44]], [200, 100]]],
      R`
if len(octets) < 3 or octets[0] != 170 or len(octets) != octets[1] + 3:
    return []
d = octets[2:-1]
return d if sum(d) % 256 == octets[-1] else []`, 'Vérifiez la longueur **avant** de lire : une longueur mensongère est la cause classique d\'un débordement de tampon en C.'),
    fn('crc8', 3, 'Un contrôle plus solide : CRC-8', 'CRC-8, polynôme 0x07, départ 0 : pour chaque octet, `crc ^= octet`, puis huit fois : si le bit 7 vaut 1, `crc = (crc << 1) ^ 7`, sinon `crc << 1`, gardé sur 8 bits.', 'crc8', 'octets:int[] -> int',
      [[[[49, 50, 51, 52, 53, 54, 55, 56, 57]], 244], [[[]], 0], [[[1]], 7]],
      R`
crc = 0
for o in octets:
    crc ^= o
    for _ in range(8):
        crc = ((crc << 1) ^ 7 if crc & 128 else crc << 1) & 255
return crc`, 'Une somme ne voit pas deux octets échangés ; un CRC, si. 244 pour « 123456789 » est la valeur de contrôle officielle : elle sert à vérifier son code.'),
    fn('automate', 3, 'Un feu tricolore', 'Le feu passe de vert (30 s) à orange (5 s) puis rouge (20 s), et recommence. Renvoyez sa couleur à la seconde `s`.', 'feu', 's:int -> str',
      [[[0], 'vert'], [[29], 'vert'], [[30], 'orange'], [[35], 'rouge'], [[54], 'rouge'], [[55], 'vert']],
      R`
s %= 55
return "vert" if s < 30 else "orange" if s < 35 else "rouge"`, 'Une machine à états se teste sans matériel. Séparez toujours la décision (cette fonction) de l\'action (allumer la broche).'),
    fn('debordement-millis', 3, 'Le bug des 49 jours', '`millis()` compte sur 32 bits et repasse à 0 après 49 jours. Renvoyez le temps écoulé entre `avant` et `maintenant`, correct même après ce retour à zéro.', 'ecoule', 'maintenant:int, avant:int -> int',
      [[[5000, 2000], 3000], [[10, 4294967290], 16], [[0, 0], 0]],
      R`return (maintenant - avant) % 2 ** 32`, 'En C, `millis() - avant >= duree` avec des `unsigned long` est juste ; `millis() >= avant + duree` échoue après 49 jours. Le Boeing 787 a eu un défaut de ce genre, au bout de 248 jours.'),
    fn('duree-pile', 2, 'Combien de temps sur pile ?', 'Pile de `mah` mAh. Le montage dort `sommeil` µA, et se réveille une seconde par minute en consommant `actif` mA. Renvoyez l\'autonomie en jours entiers.', 'jours', 'mah:int, sommeil:int, actif:int -> int',
      [[[2400, 10, 60], 99], [[2400, 0, 60], 100], [[1000, 1000, 0], 42]],
      R`
moyenne = actif / 60 + sommeil / 1000 * 59 / 60
return int(mah / moyenne / 24 + 1e-9)`, 'Ici, c\'est le réveil qui coûte. Se réveiller toutes les dix minutes multiplierait l\'autonomie par près de dix.'),
    fn('adc-millivolts', 1, 'Du nombre à la tension', 'Un convertisseur de 10 bits (0 à 1023) mesure 0 à 5 V. Renvoyez la tension en **millivolts**, en entiers.', 'millivolts', 'lecture:int -> int',
      [[[0], 0], [[1023], 5000], [[512], 2502], [[205], 1001]],
      R`return lecture * 5000 // 1023`, 'Multipliez avant de diviser. En C, `lecture * 5000` dépasse un `int` de 16 bits : écrivez `5000UL`.'),
    q('i2c-adresse', 2, 'Le capteur muet', 'Un capteur I2C ne répond pas. Quelle vérification faire en premier ?', ['Scanner le bus pour trouver son adresse', 'Remplacer tout de suite le microcontrôleur', 'Augmenter la tension jusqu\'à ce qu\'il réponde', 'Changer de langage de programmation'], 'Puis : SDA et SCL inversés, masse commune absente, résistances de tirage manquantes, 3,3 V contre 5 V.'),
    q('isr', 3, 'Dans une interruption', 'Que doit faire une routine d\'interruption ?', ['Le strict minimum : lever un drapeau, puis sortir', 'Tout le traitement, pour ne rien oublier ensuite', 'Attendre la fin de la suivante avec `delay`', 'Écrire un long message sur le port série'], 'Pendant ce temps, le reste est bloqué. La boucle principale lit le drapeau (`volatile`) et fait le travail.'),
    q('ota', 3, 'Mettre à jour à distance', 'Quelle protection est indispensable pour une mise à jour à distance ?', ['Une signature vérifiée avant l\'installation', 'Un nom de fichier difficile à deviner', 'Un envoi seulement la nuit', 'Une barre de progression précise'], 'Et deux emplacements de programme : si le nouveau ne démarre pas, on revient à l\'ancien au lieu d\'avoir une « brique ».'),
    q('esp-arduino', 1, 'Quelle carte choisir ?', 'Pour envoyer une température par Wi-Fi avec un petit budget, quelle carte choisir ?', ['ESP32', 'Arduino Uno', 'Raspberry Pi 5', 'Un PC portable'], 'L\'ESP32 a le Wi-Fi et le Bluetooth pour quelques euros. L\'Uno n\'a pas de réseau ; le Raspberry Pi est un vrai ordinateur, plus gourmand.'),
    t('ohm', 1, 'La résistance d\'une LED', 'Alimentation 5 V, LED de 2 V, courant voulu 20 mA. Quelle résistance, en ohms ?', ['150', '150 ohms', '150 Ω', '150Ω'], '(5 − 2) / 0,02 = 150 Ω. Sans résistance, la LED grille, et parfois la broche avec elle.'),
    t('baud', 2, 'La vitesse d\'un port série', 'À 9 600 bauds, avec 10 bits transmis par octet, combien d\'octets par seconde ?', ['960'], 'Un message de 96 octets prend donc un dixième de seconde. À 115 200 bauds, il en prend douze fois moins.'),
    out('non-bloquant', 2, 'Deux tâches sans attendre', 'python', R`
led = capteur = 0
journal = []
for t in range(0, 7):
    if t - led >= 2:
        led = t
        journal.append(f"L{t}")
    if t - capteur >= 3:
        capteur = t
        journal.append(f"C{t}")
print(*journal)`, 'L2 C3 L4 L6 C6', 'Chaque tâche note son dernier passage. Avec `delay(2000)`, la seconde tâche aurait été bloquée.'),
  ]);

  // ===================================================================== Réseaux
  RD.extend('reseaux', [
    fn('masque', 1, 'Du préfixe au masque', 'Convertissez un préfixe (0 à 32) en masque : 24 donne `255.255.255.0`.', 'masque', 'p:int -> str',
      [[[24], '255.255.255.0'], [[26], '255.255.255.192'], [[0], '0.0.0.0'], [[32], '255.255.255.255']],
      R`
m = (0xffffffff << (32 - p)) & 0xffffffff
return ".".join(str((m >> d) & 255) for d in (24, 16, 8, 0))`, 'Chaque bit de plus coupe le réseau en deux : /25 = 128 adresses, /26 = 64, /27 = 32.'),
    fn('plage', 2, 'La première et la dernière adresse', 'Pour `a.b.c.d/p` (p ≤ 30), renvoyez `[adresse du réseau, diffusion, nombre de machines possibles]` en texte.', 'plage', 'cidr:str -> str[]',
      [[['192.168.1.77/26'], ['192.168.1.64', '192.168.1.127', '62']], [['10.0.0.1/8'], ['10.0.0.0', '10.255.255.255', '16777214']], [['172.16.5.9/30'], ['172.16.5.8', '172.16.5.11', '2']]],
      R`
ip, p = cidr.split("/")
n = 0
for o in ip.split("."):
    n = n * 256 + int(o)
taille = 1 << (32 - int(p))
debut = n // taille * taille
ecrire = lambda v: ".".join(str((v >> d) & 255) for d in (24, 16, 8, 0))
return [ecrire(debut), ecrire(debut + taille - 1), str(taille - 2)]`, 'On perd deux adresses : celle du réseau et celle de diffusion. Python sait le faire : module `ipaddress`.'),
    fn('routage', 3, 'Choisir une route', 'Table de routes `réseau/préfixe passerelle`. Renvoyez la passerelle de la route la plus **précise** qui contient l\'adresse, ou `aucune`.', 'router', 'table:str[], ip:str -> str',
      [[[['0.0.0.0/0 box', '10.0.0.0/8 vpn', '10.1.0.0/16 labo'], '10.1.2.3'], 'labo'], [[['0.0.0.0/0 box', '10.0.0.0/8 vpn'], '8.8.8.8'], 'box'], [[['10.0.0.0/8 vpn'], '8.8.8.8'], 'aucune']],
      R`
def nombre(a):
    n = 0
    for o in a.split("."):
        n = n * 256 + int(o)
    return n
meilleur = (-1, "aucune")
for ligne in table:
    reseau, passerelle = ligne.split()
    base, p = reseau.split("/")
    d = 32 - int(p)
    if nombre(base) >> d == nombre(ip) >> d:
        meilleur = max(meilleur, (int(p), passerelle))
return meilleur[1]`, 'Le préfixe le plus long gagne, quel que soit l\'ordre. `0.0.0.0/0` est la route par défaut : votre box.'),
    fn('entete-http', 2, 'Analyser une réponse HTTP', 'Une réponse brute (lignes séparées par `\\r\\n`). Renvoyez `[code, valeur de Content-Type ou « inconnu »]`. Les noms d\'en-têtes ignorent la casse.', 'analyser', 'brut:str -> str[]',
      [[['HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<h1>'], ['200', 'text/html']], [['HTTP/1.1 404 Not Found\r\ncontent-type:application/json\r\n\r\n{}'], ['404', 'application/json']], [['HTTP/1.1 204 No Content\r\n\r\n'], ['204', 'inconnu']]],
      R`
tete = brut.split("\r\n\r\n")[0].split("\r\n")
h = {}
for l in tete[1:]:
    nom, _, v = l.partition(":")
    h[nom.strip().lower()] = v.strip()
return [tete[0].split(" ")[1], h.get("content-type", "inconnu")]`, 'Une ligne vide sépare les en-têtes du corps. HTTP/2 transporte la même chose en binaire.'),
    fn('fenetre', 3, 'Le débit d\'une connexion TCP', 'Un émetteur ne peut avoir que `fenetre` octets non confirmés. Avec un aller-retour de `ms` millisecondes, renvoyez le débit maximal en Mbit/s, à une décimale.', 'debit', 'fenetre:int, ms:int -> float',
      [[[65535, 100], 5.2], [[65535, 10], 52.4], [[1000000, 80], 100.0]],
      R`return round(fenetre * 8 / (ms / 1000) / 1e6, 1)`, 'Une fibre à 1 Gbit/s reste à 5 Mbit/s vers un serveur lointain si la fenêtre est petite. La distance compte autant que le débit.'),
    fn('fragments', 2, 'Combien de paquets ?', 'Un paquet transporte `mtu` octets, dont 40 d\'en-têtes IP et TCP. Renvoyez le nombre de paquets pour `n` octets de données.', 'paquets', 'n:int, mtu:int -> int',
      [[[1460, 1500], 1], [[1461, 1500], 2], [[0, 1500], 0], [[1000000, 1500], 685]],
      R`return -(-n // (mtu - 40))`, 'Un VPN ajoute ses propres en-têtes : le MTU utile baisse à environ 1 420. Un MTU mal réglé donne un symptôme étrange : le ping passe, les pages ne chargent pas.'),
    fn('checksum-ip', 3, 'La somme de contrôle d\'IP', 'Additionnez les mots de 16 bits. Tant que le total dépasse 16 bits, ajoutez la partie haute à la partie basse. Renvoyez l\'inverse sur 16 bits.', 'controle', 'mots:int[] -> int',
      [[[[17664, 115, 0, 16384, 16401, 0, 49320, 1, 49320, 199]], 47201], [[[]], 65535], [[[65535, 1]], 65534]],
      R`
s = sum(mots)
while s >> 16:
    s = (s & 0xffff) + (s >> 16)
return ~s & 0xffff`, 'Le premier test est un vrai en-tête IP : 47 201 = 0xB861. Le récepteur additionne tout, contrôle compris, et doit obtenir 0xFFFF.'),
    fn('ipv6', 3, 'Développer une adresse IPv6', 'Développez une adresse abrégée en huit groupes de quatre chiffres : `::1` devient `0000:…:0001`.', 'developper', 'a:str -> str',
      [[['::1'], '0000:0000:0000:0000:0000:0000:0000:0001'], [['2001:db8::ff00:42'], '2001:0db8:0000:0000:0000:0000:ff00:0042'], [['1:2:3:4:5:6:7:8'], '0001:0002:0003:0004:0005:0006:0007:0008']],
      R`
if "::" in a:
    g, d = a.split("::")
    g = g.split(":") if g else []
    d = d.split(":") if d else []
    l = g + ["0"] * (8 - len(g) - len(d)) + d
else:
    l = a.split(":")
return ":".join(x.zfill(4) for x in l)`, '`::` ne peut apparaître qu\'une fois, sinon on ne saurait pas combien de zéros remettre. Dans une adresse web, on met des crochets : `http://[::1]:8080`.'),
    fn('mac', 1, 'Le fabricant d\'une carte', 'Renvoyez les trois premiers octets d\'une adresse MAC, en majuscules, séparés par `:`. L\'adresse peut utiliser `:`, `-` ou rien.', 'fabricant', 'mac:str -> str',
      [[['b8:27:eb:12:34:56'], 'B8:27:EB'], [['B8-27-EB-12-34-56'], 'B8:27:EB'], [['b827eb123456'], 'B8:27:EB']],
      R`
m = mac.replace(":", "").replace("-", "").upper()
return ":".join(m[i:i + 2] for i in (0, 2, 4))`, 'B8:27:EB désigne un Raspberry Pi. Attention : les téléphones récents utilisent une adresse MAC aléatoire par réseau.'),
    fn('latence', 1, 'Le temps avant la première page', 'Un aller-retour prend `ms` ms. Une nouvelle connexion demande : 1 aller-retour DNS, 1 TCP, 1 TLS 1.3, 1 pour la requête. Renvoyez le total ; avec `reutilisee`, seule la requête compte.', 'total', 'ms:int, reutilisee:bool -> int',
      [[[50, false], 200], [[50, true], 50], [[150, false], 600]],
      R`return ms if reutilisee else 4 * ms`, 'D\'où l\'intérêt de réutiliser les connexions, d\'un CDN proche, et de HTTP/3 qui réunit TCP et TLS en un seul aller-retour.'),
    q('ttl', 2, 'Le TTL d\'un paquet IP', 'À quoi sert le champ TTL d\'un paquet ?', ['À détruire les paquets qui tournent en rond', 'À mesurer la vitesse de la connexion en Mbit/s', 'À chiffrer le contenu du paquet', 'À choisir le port de destination'], 'Chaque routeur enlève 1. À 0, il répond « durée dépassée » : `traceroute` exploite cette réponse pour découvrir le chemin.'),
    q('refused-timeout', 2, 'Refusé ou expiré ?', 'Quelle est la différence entre « connection refused » et « timed out » ?', ['Refusé : la machine répond, mais rien n\'écoute sur ce port', 'Refusé : le mot de passe est faux ; expiré : il a changé', 'Il n\'y en a aucune, cela dépend seulement du navigateur utilisé', 'Expiré : le serveur a trop de mémoire'], '« Refused » : mauvais port, ou service arrêté. « Timed out » : pare-feu, mauvaise adresse ou machine éteinte.'),
    q('arp', 2, 'Trouver son voisin', 'Que fait le protocole ARP ?', ['Il trouve l\'adresse MAC qui correspond à une adresse IP locale', 'Il attribue automatiquement une adresse IP aux nouvelles machines', 'Il traduit un nom de domaine en adresse IP', 'Il chiffre le trafic du réseau local'], 'N\'importe qui peut mentir en répondant à ARP : c\'est l\'attaque de l\'homme du milieu en réseau local. D\'où l\'importance de TLS.'),
    q('websocket', 2, 'Un tableau de bord en direct', 'Le serveur doit pousser des messages, et le navigateur aussi, sans arrêt. Quel choix ?', ['WebSocket', 'Une requête HTTP toutes les 10 ms', 'Le protocole SMTP', 'Un fichier partagé'], 'Si seul le serveur envoie, les **Server-Sent Events** sont plus simples et se reconnectent seuls.'),
    t('port-https', 1, 'Le port de HTTPS', 'Quel port utilise HTTPS par défaut ?', ['443'], 'À connaître aussi : 22 SSH, 53 DNS, 80 HTTP, 25 et 587 SMTP, 3306 MySQL, 5432 PostgreSQL, 6379 Redis.'),
    t('cname', 2, 'Un alias DNS', 'Quel type d\'enregistrement DNS fait pointer `www.exemple.fr` vers un **autre nom** ?', ['CNAME', 'cname'], '`A` : adresse IPv4, `AAAA` : IPv6, `MX` : courrier, `TXT` : texte libre (SPF, DKIM, vérifications). Un CNAME est interdit à la racine du domaine.'),
  ]);
})();
