/* Parcours Systèmes & bas niveau : architecture des ordinateurs, systèmes d'exploitation, mémoire et compilation, embarqué.
 * Simulations en Python (ordonnanceur, pagination, allocation, machine à pile, mini-processeur) + QCM + « que affiche ce programme C ? ».
 */
(function () {
  const R = String.raw;
  const Q = (title, lvl, q, opts, ans, explain) => ({ title, lvl, q, opts, ans, explain });
  const P = (title, lvl, fn, sig, desc, t, py, extra) => Object.assign({ kind: 'fn', title, lvl, fn, sig, desc, t, py }, extra || {});
  const T = (title, lvl, q, code, ans, explain, codeLang) => ({ kind: 'text', title, lvl, q, code, codeLang: codeLang || 'c', ans, explain });

  // =====================================================================
  RD.module({
    id: 'archi', track: 'systemes', title: 'Architecture des ordinateurs : bits, processeur, mémoire', lang: 'python',
    intro: 'Comment une machine représente les nombres, exécute des instructions et range les données. On simule un processeur en quelques lignes pour voir ce qui se passe vraiment.',
    exercises: [
      P('Décimal vers binaire', 1, 'versBinaire', 'n:int -> str', 'Écrivez `n` (≥ 0) en base 2, par divisions successives par 2 (sans `bin()`). `0` donne `"0"`.',
        [[[0], '0'], [[5], '101'], [[13], '1101'], [[255], '11111111'], [[1024], '10000000000']],
        R`if n == 0:
    return '0'
s = ''
while n > 0:
    s = str(n % 2) + s
    n //= 2
return s`),
      P('Binaire vers décimal', 1, 'depuisBinaire', 's:str -> int', 'Chaque chiffre vaut le double du suivant : parcourez de gauche à droite avec `valeur = valeur * 2 + chiffre`.',
        [[['0'], 0], [['101'], 5], [['11111111'], 255], [['100000000'], 256]],
        R`v = 0
for c in s:
    v = v * 2 + int(c)
return v`),
      P('Décimal vers hexadécimal', 1, 'versHexa', 'n:int -> str', 'Même principe en base 16 avec les chiffres `0123456789ABCDEF`. `0` donne `"0"`. L\'hexadécimal est un raccourci du binaire : 1 chiffre = 4 bits.',
        [[[0], '0'], [[255], 'FF'], [[4096], '1000'], [[48879], 'BEEF']],
        R`chiffres = '0123456789ABCDEF'
if n == 0:
    return '0'
s = ''
while n > 0:
    s = chiffres[n % 16] + s
    n //= 16
return s`),
      P('Complément à deux', 2, 'complementDeux', 'n:int, bits:int -> str', 'Représentez l\'entier `n` (éventuellement négatif) sur `bits` bits en **complément à deux** : pour un négatif, on code `2^bits + n`. Renvoyez la chaîne de `bits` caractères.',
        [[[5, 8], '00000101'], [[-1, 8], '11111111'], [[-128, 8], '10000000'], [[-5, 4], '1011'], [[127, 8], '01111111']],
        R`v = n % (1 << bits)
return format(v, '0' + str(bits) + 'b')`, { explain: 'C\'est ainsi que tous les processeurs stockent les entiers signés : l\'addition est la même que pour les positifs. Sur 8 bits : de -128 à 127. Un `int` Java/C fait 32 bits : de -2 147 483 648 à 2 147 483 647, d\'où les **dépassements** silencieux.' }),
      P('Dépassement d\'entier', 2, 'additionOctet', 'a:int, b:int -> int', 'Simulez une addition dans un **octet non signé** (`uint8_t` en C) : le résultat est tronqué à 8 bits (modulo 256).',
        [[[100, 100], 200], [[200, 100], 44], [[255, 1], 0]],
        R`return (a + b) & 0xFF`, { explain: 'En 1996, la fusée Ariane 5 a explosé à cause d\'une conversion d\'un flottant 64 bits vers un entier 16 bits trop petit.' }),
      P('Petit-boutiste (little-endian)', 2, 'versOctets', 'n:int, taille:int -> int[]', 'Découpez l\'entier positif `n` en `taille` octets, **octet de poids faible en premier** (ordre little-endian des processeurs x86 et ARM).',
        [[[1, 4], [1, 0, 0, 0]], [[258, 2], [2, 1]], [[3735928559, 4], [239, 190, 173, 222]]],
        R`return [(n >> (8 * i)) & 0xFF for i in range(taille)]`),
      P('Relire des octets', 2, 'depuisOctets', 'octets:int[] -> long', 'L\'opération inverse : reconstruisez l\'entier à partir d\'octets little-endian.',
        [[[[1, 0, 0, 0]], 1], [[[2, 1]], 258], [[[239, 190, 173, 222]], 3735928559]],
        R`v = 0
for i, o in enumerate(octets):
    v |= o << (8 * i)
return v`, { explain: 'C\'est ce que font les lecteurs de fichiers binaires (images, sons, protocoles réseau). Les protocoles réseau, eux, utilisent l\'ordre **big-endian**.' }),
      P('Bit de parité', 1, 'parite', 'n:int -> int', 'Renvoyez 1 si `n` a un nombre **impair** de bits à 1, sinon 0. C\'est la plus simple des détections d\'erreur de transmission.',
        [[[0], 0], [[7], 1], [[3], 0], [[255], 0], [[128], 1]],
        R`return bin(n).count('1') % 2`),
      P('Somme de contrôle', 1, 'sommeControle', 'octets:int[] -> int', 'Additionnez les octets modulo 256. Si un octet est altéré pendant le transfert, la somme change (en général).',
        [[[[1, 2, 3]], 6], [[[200, 100]], 44], [[[]], 0]],
        R`return sum(octets) % 256`),
      P('Machine à pile', 2, 'machinePile', 'instructions:str[] -> int', 'Exécutez un programme pour une **machine à pile** (comme la JVM ou la machine virtuelle de Python) : `PUSH n` empile n ; `ADD`, `SUB`, `MUL` dépilent b puis a et empilent `a+b`, `a-b`, `a*b` ; `DUP` duplique le sommet. Renvoyez le sommet à la fin.',
        [[[['PUSH 3', 'PUSH 4', 'ADD']], 7], [[['PUSH 2', 'PUSH 3', 'PUSH 4', 'MUL', 'ADD']], 14], [[['PUSH 10', 'PUSH 3', 'SUB', 'DUP', 'MUL']], 49]],
        R`pile = []
for ins in instructions:
    p = ins.split()
    if p[0] == 'PUSH':
        pile.append(int(p[1]))
    elif p[0] == 'DUP':
        pile.append(pile[-1])
    else:
        b, a = pile.pop(), pile.pop()
        pile.append(a + b if p[0] == 'ADD' else a - b if p[0] == 'SUB' else a * b)
return pile[-1]`, { explain: '`2 + 3 * 4` compilé pour une machine à pile donne exactement le deuxième programme. Le module `dis` de Python montre ce « bytecode » : `import dis; dis.dis("2 + 3 * 4")`.' }),
      P('Un mini-processeur', 3, 'processeur', 'programme:str[] -> int', 'Simulez un processeur à deux registres `a` et `b` (initialisés à 0) et un **compteur de programme** `pc` :\n- `MOV r n` : r ← n\n- `ADD r s` : r ← r + s (s est un registre)\n- `DEC r` : r ← r - 1\n- `JNZ r k` : si r ≠ 0, aller à l\'instruction d\'indice k\n\nL\'exécution s\'arrête quand `pc` sort du programme. Renvoyez `a`.',
        [[[['MOV a 5', 'MOV b 3', 'ADD a b']], 8], [[['MOV a 0', 'MOV b 4', 'ADD a b', 'DEC b', 'JNZ b 2']], 10], [[['MOV b 3', 'MOV a 0', 'DEC b', 'JNZ b 2']], 0]],
        R`reg = {'a': 0, 'b': 0}
pc = 0
while 0 <= pc < len(programme):
    op, *args = programme[pc].split()
    pc += 1
    if op == 'MOV':
        reg[args[0]] = int(args[1])
    elif op == 'ADD':
        reg[args[0]] += reg[args[1]]
    elif op == 'DEC':
        reg[args[0]] -= 1
    elif op == 'JNZ' and reg[args[0]] != 0:
        pc = int(args[1])
return reg['a']`, { explain: 'Le deuxième programme calcule 4 + 3 + 2 + 1 avec une **boucle** faite d\'un saut conditionnel : c\'est ainsi que vos `for` et `while` sont traduits en langage machine.' }),
      P('Le cache : succès ou échec', 3, 'succesCache', 'adresses:int[], capacite:int -> int', 'Un cache de `capacite` emplacements garde les dernières adresses lues, et évince la **moins récemment utilisée** (LRU) quand il est plein. Comptez les **succès** (adresse déjà dans le cache).',
        [[[[1, 2, 1, 3, 1, 2], 2], 2], [[[5, 5, 5], 1], 2], [[[1, 2, 3, 4], 4], 0]],
        R`cache, succes = [], 0
for a in adresses:
    if a in cache:
        succes += 1
        cache.remove(a)
    elif len(cache) == capacite:
        cache.pop(0)
    cache.append(a)
return succes`, { explain: 'Lire en RAM coûte ~100 fois plus cher qu\'en cache L1. Parcourir un tableau dans l\'ordre (localité) est donc bien plus rapide que sauter partout.' }),
      Q('Bits et octets', 1, 'Combien de valeurs différentes peut-on coder sur un octet (8 bits) ?', ['8', '128', '256', '1024'], 2, '2⁸ = 256 (de 0 à 255). 1 Ko = 1024 octets (ou 1000 selon les conventions : Kio vs ko).'),
      Q('Le processeur', 1, 'Que fait le processeur (CPU) en boucle, des milliards de fois par seconde ?', ['Il affiche l\'écran', 'Il **lit** une instruction en mémoire, la **décode**, l\'**exécute**, puis passe à la suivante', 'Il stocke les fichiers', 'Il gère le Wi-Fi'], 1, 'Le cycle *fetch-decode-execute*. Les processeurs modernes en traitent plusieurs à la fois (pipeline, exécution dans le désordre, plusieurs cœurs).'),
      Q('Hiérarchie mémoire', 1, 'Classez du plus rapide au plus lent :', ['Disque, RAM, cache, registres', 'Registres, cache (L1, L2, L3), RAM, SSD, disque dur', 'RAM, registres, SSD, cache', 'Tous ont la même vitesse'], 1, 'Plus c\'est rapide, plus c\'est petit et cher. La RAM est **volatile** : elle s\'efface à l\'extinction.'),
      Q('Flottants', 2, 'Pourquoi `0.1 + 0.2 == 0.3` est-il faux dans presque tous les langages ?', ['Un bug de Python', '0,1 n\'a pas de représentation exacte en binaire (comme 1/3 en décimal) : la norme IEEE 754 stocke une approximation', 'Les processeurs calculent mal', 'Il faut écrire 0.30'], 1, 'Comparez avec une tolérance (`abs(a - b) < 1e-9`, `math.isclose`) et utilisez des décimaux exacts (`Decimal`, `BigDecimal`) ou des centimes entiers pour l\'argent.'),
      Q('32 ou 64 bits', 2, 'Que change un processeur 64 bits par rapport à un 32 bits ?', ['Il est deux fois plus rapide', 'Ses registres et adresses font 64 bits : il peut adresser bien plus que 4 Go de mémoire et manipuler des entiers 64 bits en une instruction', 'Il a 64 cœurs', 'Rien'], 1, ''),
      Q('Jeu d\'instructions', 2, 'Pourquoi un programme compilé pour x86-64 ne tourne-t-il pas directement sur un Raspberry Pi ou un Mac récent ?', ['À cause de l\'écran', 'Ces machines utilisent un autre **jeu d\'instructions** (ARM) : le code machine est différent ; il faut recompiler (ou un émulateur comme Rosetta)', 'À cause du système de fichiers', 'C\'est faux, tout est compatible'], 1, 'C\'est un avantage des langages à machine virtuelle (Java, C#, Python) : le même bytecode tourne partout où la VM existe.'),
      Q('GPU vs CPU', 2, 'Quelle est la différence de conception entre un CPU et un GPU ?', ['Aucune', 'Le CPU a peu de cœurs très puissants (tâches variées et séquentielles) ; le GPU a des milliers de petits cœurs (le même calcul sur beaucoup de données en parallèle)', 'Le GPU ne calcule pas', 'Le CPU est réservé aux jeux'], 1, ''),
      Q('Langage machine et assembleur', 2, 'Qu\'est-ce que l\'**assembleur** ?', ['Un outil de montage de PC', 'Une écriture lisible (mnémoniques `MOV`, `ADD`, `JMP`) des instructions machine, à raison d\'environ une ligne par instruction', 'Un langage de haut niveau', 'Un format de fichier'], 1, 'Compiler un programme C avec `gcc -S` montre l\'assembleur généré.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'os', track: 'systemes', title: 'Systèmes d\'exploitation : processus, mémoire, fichiers', lang: 'python',
    intro: 'Le système d\'exploitation partage le processeur, la mémoire et les périphériques entre les programmes. On simule ses algorithmes : ordonnancement, pagination, remplacement de pages, allocation, interblocage.',
    exercises: [
      P('Ordonnancement FIFO', 1, 'attenteFifo', 'durees:int[] -> float', 'Les processus arrivent tous à t = 0 et passent dans l\'ordre de la liste (premier arrivé, premier servi). Renvoyez le **temps d\'attente moyen** (temps avant de commencer).',
        [[[[24, 3, 3]], 17], [[[3, 3, 24]], 3], [[[5]], 0]],
        R`attente, t = 0, 0
for d in durees:
    attente += t
    t += d
return attente / len(durees)`, { explain: 'Même travail total, mais faire passer les tâches courtes d\'abord (SJF) divise l\'attente moyenne par 5 : l\'ordre compte !' }),
      P('Plus court d\'abord (SJF)', 1, 'attenteSjf', 'durees:int[] -> float', 'Même calcul, mais en exécutant d\'abord les processus les plus **courts**.',
        [[[[24, 3, 3]], 3], [[[6, 8, 7, 3]], 7]],
        R`attente, t = 0, 0
for d in sorted(durees):
    attente += t
    t += d
return attente / len(durees)`),
      P('Tourniquet (round robin)', 2, 'tourniquet', 'durees:int[], quantum:int -> int[]', 'Chaque processus s\'exécute au plus `quantum` unités, puis retourne en fin de file s\'il n\'a pas fini. Tous arrivent à t = 0 dans l\'ordre donné. Renvoyez l\'**instant de fin** de chaque processus.',
        [[[[5, 3, 1], 2], [9, 8, 5]], [[[4], 3], [4]], [[[2, 2], 5], [2, 4]]],
        R`from collections import deque
reste = list(durees)
fin = [0] * len(durees)
file = deque(range(len(durees)))
t = 0
while file:
    i = file.popleft()
    q = min(quantum, reste[i])
    t += q
    reste[i] -= q
    if reste[i] > 0:
        file.append(i)
    else:
        fin[i] = t
return fin`, { explain: 'C\'est le principe du **temps partagé** : chaque programme a l\'impression d\'avoir le processeur pour lui seul.' }),
      P('Page et décalage', 1, 'pageDecalage', 'adresse:int, taillePage:int -> int[]', 'En mémoire virtuelle, une adresse se découpe en **numéro de page** et **décalage** dans la page. Renvoyez `[page, decalage]`.',
        [[[5000, 4096], [1, 904]], [[4095, 4096], [0, 4095]], [[12288, 4096], [3, 0]]],
        R`return [adresse // taille_page, adresse % taille_page]`),
      P('Traduction d\'adresse', 2, 'traduire', 'adresse:int, taillePage:int, table:int[] -> int', '`table[p]` donne le cadre physique de la page virtuelle `p` (`-1` si la page n\'est pas en mémoire). Renvoyez l\'adresse physique, ou -1 (**défaut de page**).',
        [[[5000, 4096, [7, 2, -1]], 9096], [[100, 4096, [7, 2, -1]], 28772], [[9000, 4096, [7, 2, -1]], -1]],
        R`p, d = adresse // taille_page, adresse % taille_page
if p >= len(table) or table[p] == -1:
    return -1
return table[p] * taille_page + d`, { explain: 'Chaque processus a ses propres tables de pages : il ne peut ni voir ni écrire la mémoire des autres. C\'est la base de l\'isolation.' }),
      P('Remplacement de pages : FIFO', 2, 'defautsFifo', 'references:int[], cadres:int -> int', 'Comptez les **défauts de page** quand on remplace la page **la plus anciennement chargée**.',
        [[[[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 3], 10], [[[1, 2, 3, 1, 2, 3], 3], 3]],
        R`memoire, defauts = [], 0
for p in references:
    if p not in memoire:
        defauts += 1
        if len(memoire) == cadres:
            memoire.pop(0)
        memoire.append(p)
return defauts`),
      P('Remplacement de pages : LRU', 3, 'defautsLru', 'references:int[], cadres:int -> int', 'Comptez les défauts quand on remplace la page **la moins récemment utilisée**.',
        [[[[7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 3], 9], [[[1, 2, 3, 1, 2, 3], 3], 3]],
        R`memoire, defauts = [], 0
for p in references:
    if p in memoire:
        memoire.remove(p)
    else:
        defauts += 1
        if len(memoire) == cadres:
            memoire.pop(0)
    memoire.append(p)
return defauts`),
      P('Allocation : premier ajustement', 2, 'premierAjustement', 'blocs:int[], demandes:int[] -> int[]', '`blocs` donne la taille des zones libres. Pour chaque demande (dans l\'ordre), choisissez le **premier** bloc assez grand, réduisez sa taille libre, et renvoyez son indice (-1 si aucun).',
        [[[[100, 500, 200, 300, 600], [212, 417, 112, 426]], [1, 4, 1, -1]], [[[50], [60]], [-1]]],
        R`libre = list(blocs)
res = []
for d in demandes:
    for i, b in enumerate(libre):
        if b >= d:
            libre[i] -= d
            res.append(i)
            break
    else:
        res.append(-1)
return res`, { explain: 'C\'est ce que fait `malloc` en C. La **fragmentation** : il reste 588 octets libres au total, mais aucun bloc de 426 d\'un seul tenant.' }),
      P('Détecter un interblocage', 3, 'interblocage', 'n:int, attentes:int[][] -> bool', '`attentes` contient des paires `[a, b]` : « le processus a attend une ressource détenue par b ». Il y a **interblocage** (deadlock) s\'il existe un cycle. Les processus sont numérotés de 0 à n-1.',
        [[[2, [[0, 1], [1, 0]]], true], [[3, [[0, 1], [1, 2]]], false], [[4, [[0, 1], [1, 2], [2, 3], [3, 1]]], true], [[1, []], false]],
        R`graphe = [[] for _ in range(n)]
for a, b in attentes:
    graphe[a].append(b)
etat = [0] * n
def cycle(u):
    etat[u] = 1
    for v in graphe[u]:
        if etat[v] == 1 or (etat[v] == 0 and cycle(v)):
            return True
    etat[u] = 2
    return False
return any(etat[u] == 0 and cycle(u) for u in range(n))`, { explain: 'Prévention classique : toujours prendre les verrous dans le **même ordre**.' }),
      P('Course critique', 2, 'compteurPerdu', 'operations:str[] -> int', 'Deux fils (threads) incrémentent un compteur partagé (valeur initiale 0) en trois temps non atomiques : `L1` (fil 1 lit le compteur dans sa variable locale), `I1` (fil 1 incrémente sa copie), `E1` (fil 1 écrit sa copie dans le compteur) ; idem `L2`, `I2`, `E2`. Exécutez l\'entrelacement donné et renvoyez la valeur finale.',
        [[[['L1', 'I1', 'E1', 'L2', 'I2', 'E2']], 2], [[['L1', 'L2', 'I1', 'I2', 'E1', 'E2']], 1]],
        R`compteur = 0
local = {'1': 0, '2': 0}
for op in operations:
    action, fil = op[0], op[1]
    if action == 'L':
        local[fil] = compteur
    elif action == 'I':
        local[fil] += 1
    else:
        compteur = local[fil]
return compteur`, { explain: 'Deux incréments, mais le résultat vaut 1 : une mise à jour est **perdue**. Remèdes : verrou (`Lock`, `synchronized`, `Mutex`), opérations atomiques, ou ne pas partager l\'état.' }),
      Q('Rôle du système d\'exploitation', 1, 'Quel est le rôle principal d\'un système d\'exploitation ?', ['Naviguer sur Internet', 'Gérer le matériel et le partager entre les programmes (processeur, mémoire, fichiers, périphériques), en les isolant et en leur offrant des services communs', 'Écrire des documents', 'Protéger contre les virus uniquement'], 1, 'Exemples : Linux, Windows, macOS, Android (noyau Linux), iOS (noyau XNU).'),
      Q('Noyau et espace utilisateur', 2, 'Pourquoi un programme ordinaire ne peut-il pas accéder directement au disque ?', ['Par manque de mémoire', 'Il s\'exécute en **mode utilisateur** ; seul le **noyau** (mode privilégié) accède au matériel. Le programme demande via un **appel système** (`open`, `read`, `write`)', 'Parce que le disque est chiffré', 'Il peut, sans restriction'], 1, '`strace ls` (Linux) affiche tous les appels système d\'une commande.'),
      Q('Processus ou thread', 2, 'Quelle est la différence entre un **processus** et un **thread** ?', ['Aucune', 'Un processus a son propre espace mémoire isolé ; les threads d\'un même processus partagent la mémoire (plus léger, mais attention aux accès concurrents)', 'Un thread est plus isolé', 'Un processus ne peut pas avoir de thread'], 1, ''),
      Q('Mémoire virtuelle', 2, 'Qu\'apporte la **mémoire virtuelle** ?', ['Plus de RAM physique', 'Chaque processus voit son propre espace d\'adresses ; le système traduit vers la mémoire physique, isole les processus et peut déplacer des pages sur le disque (swap)', 'Un disque plus rapide', 'Rien'], 1, ''),
      Q('Système de fichiers', 1, 'Que fait un système de fichiers (ext4, NTFS, APFS) ?', ['Il compresse les fichiers', 'Il organise les données sur le disque en fichiers et dossiers, avec leurs métadonnées (taille, dates, droits) et l\'emplacement de leurs blocs', 'Il remplace la RAM', 'Il gère le réseau'], 1, 'Sous Linux, « tout est fichier » : même les périphériques (`/dev/sda`) et les informations du noyau (`/proc`).'),
      Q('Pilote', 1, 'Qu\'est-ce qu\'un **pilote** (driver) ?', ['Un utilisateur', 'Du code (souvent dans le noyau) qui sait dialoguer avec un matériel précis et l\'expose au système de façon standard', 'Un antivirus', 'Un langage'], 1, ''),
      Q('Démarrage', 2, 'Dans quel ordre démarre un ordinateur ?', ['Applications, noyau, firmware', 'Firmware (UEFI/BIOS) → chargeur de démarrage (GRUB…) → noyau → premier processus (systemd sous Linux) → services et session', 'Noyau, firmware, GRUB', 'Tout démarre en même temps'], 1, ''),
      Q('Signaux', 3, 'Que se passe-t-il quand on fait Ctrl+C dans un terminal ?', ['Le programme est supprimé du disque', 'Le noyau envoie le signal **SIGINT** au processus, qui peut le gérer (nettoyer, sauvegarder) ou s\'arrêter', 'Le terminal redémarre', 'Rien'], 1, '`kill -9` envoie SIGKILL, qui ne peut pas être intercepté.'),
      Q('Conteneurs et noyau', 3, 'Sur quelles fonctionnalités du noyau Linux reposent les conteneurs Docker ?', ['Les machines virtuelles', 'Les **espaces de noms** (namespaces : isolation des processus, du réseau, des fichiers) et les **cgroups** (limites de ressources)', 'Le BIOS', 'Le système de fichiers FAT'], 1, 'D\'où le lien entre ce parcours et le parcours DevOps.'),
      Q('Android', 2, 'Sur quoi repose Android ?', ['Sur Windows', 'Sur un **noyau Linux**, avec au-dessus une couche matérielle (HAL), un environnement d\'exécution (ART) pour les applications Kotlin/Java, et des services système', 'Sur iOS', 'Sur rien, c\'est du matériel'], 1, 'Le code source (AOSP) est ouvert : on peut le compiler, le modifier, et créer sa propre ROM.'),
      Q('Écrire son système', 3, 'Que faut-il au minimum pour écrire un petit système d\'exploitation « jouet » ?', ['Un framework web', 'Un chargeur de démarrage, un noyau en langage bas niveau (C, Rust ou assembleur) qui gère interruptions, mémoire et affichage, et un émulateur (QEMU) pour tester', 'Python et pandas', 'Un compte cloud'], 1, 'Des tutoriels célèbres (« Writing an OS in Rust », OSDev wiki) guident pas à pas.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'memoire-c', track: 'systemes', title: 'Compilation, mémoire et pointeurs (C)',
    intro: 'Ce que devient votre code, où vivent vos variables (pile, tas), ce qu\'est un pointeur. Lisez chaque programme C et donnez **exactement** ce qu\'il affiche.',
    exercises: [
      Q('Étapes de compilation', 1, 'Dans quel ordre `gcc` transforme-t-il `main.c` en exécutable ?', ['Édition de liens, compilation, préprocesseur', 'Préprocesseur (`#include`, `#define`) → compilation en assembleur → assemblage en code objet (`.o`) → **édition de liens** avec les bibliothèques', 'Interprétation ligne à ligne', 'Compilation puis préprocesseur'], 1, '`gcc -E` (préprocesseur), `gcc -S` (assembleur), `gcc -c` (objet), `gcc` (tout).'),
      Q('Compilé, interprété, JIT', 2, 'Comment Java s\'exécute-t-il ?', ['Directement en code machine dès la compilation', '`javac` produit du **bytecode** ; la JVM l\'interprète puis compile à la volée (**JIT**) les parties les plus utilisées en code machine', 'Il est interprété comme du Bash', 'Il est traduit en C'], 1, 'C, C++, Rust, Go : compilés en code machine (AOT). Python : bytecode interprété. JavaScript : JIT dans le navigateur (V8). C# : comme Java, avec le CLR.'),
      Q('Pile et tas', 2, 'Où sont stockées les variables locales d\'une fonction en C ?', ['Sur le disque', 'Sur la **pile** (stack) : allouées à l\'appel, libérées automatiquement au retour. Ce qui est alloué avec `malloc` va sur le **tas** (heap) et doit être libéré avec `free`', 'Dans le cache uniquement', 'Dans un fichier temporaire'], 1, 'Une récursion trop profonde remplit la pile : *stack overflow*.'),
      T('Les pointeurs', 1, 'Qu\'affiche ce programme ?', R`int x = 10;
int *p = &x;
*p = 25;
printf("%d\n", x);`, ['25'], '`p` contient l\'**adresse** de `x` ; `*p = 25` écrit à cette adresse, donc dans `x`.'),
      T('Passage par valeur', 1, 'Qu\'affiche ce programme ?', R`void doubler(int n) { n = n * 2; }

int main(void) {
    int a = 4;
    doubler(a);
    printf("%d\n", a);
}`, ['4'], 'En C, les arguments sont **copiés** : la fonction modifie sa copie. Pour modifier `a`, il faut passer son adresse : `void doubler(int *n) { *n *= 2; }` et `doubler(&a)`.'),
      T('Passage par adresse', 2, 'Qu\'affiche ce programme ?', R`void echanger(int *a, int *b) {
    int t = *a; *a = *b; *b = t;
}

int main(void) {
    int x = 1, y = 2;
    echanger(&x, &y);
    printf("%d %d\n", x, y);
}`, ['2 1'], ''),
      T('Tableaux et pointeurs', 2, 'Qu\'affiche ce programme ?', R`int t[] = {10, 20, 30, 40};
int *p = t;
p += 2;
printf("%d\n", *p);`, ['30'], 'Le nom d\'un tableau se convertit en pointeur vers son premier élément ; `p + 2` avance de **2 éléments** (pas de 2 octets).'),
      T('Taille des types', 2, 'Sur une machine 64 bits courante, qu\'affiche ce programme ? (deux nombres séparés par une espace)', R`printf("%zu %zu\n", sizeof(int), sizeof(int *));`, ['4 8'], 'Un `int` fait généralement 4 octets ; un pointeur, 8 octets sur une architecture 64 bits.'),
      T('Chaînes en C', 2, 'Qu\'affiche ce programme ?', R`char s[] = "chat";
printf("%zu %zu\n", strlen(s), sizeof(s));`, ['4 5'], 'Une chaîne C se termine par un caractère nul `\\0` invisible : `strlen` ne le compte pas, `sizeof` du tableau si.'),
      T('Division entière', 1, 'Qu\'affiche ce programme ?', R`int a = 7, b = 2;
printf("%d %d\n", a / b, a % b);`, ['3 1'], 'Entre deux entiers, `/` est une division entière.'),
      T('Dépassement non signé', 2, 'Qu\'affiche ce programme ?', R`unsigned char c = 250;
c = c + 10;
printf("%d\n", c);`, ['4'], '260 ne tient pas dans un octet : 260 - 256 = 4.'),
      T('Opérateurs bit à bit', 2, 'Qu\'affiche ce programme ?', R`int x = 12;            /* 1100 en binaire */
printf("%d %d %d\n", x & 10, x | 3, x >> 2);`, ['8 15 3'], '1100 & 1010 = 1000 (8) ; 1100 | 0011 = 1111 (15) ; 1100 >> 2 = 11 (3).'),
      T('Structure', 1, 'Qu\'affiche ce programme ?', R`struct Point { int x, y; };

int main(void) {
    struct Point p = {3, 4};
    struct Point *q = &p;
    q->x = 7;
    printf("%d\n", p.x + p.y);
}`, ['11'], '`q->x` est un raccourci de `(*q).x`.'),
      T('Allocation dynamique', 2, 'Qu\'affiche ce programme ?', R`int *t = malloc(3 * sizeof(int));
for (int i = 0; i < 3; i++) t[i] = i * i;
printf("%d\n", t[0] + t[1] + t[2]);
free(t);`, ['5'], 'Chaque `malloc` doit avoir son `free`. Oublier = **fuite de mémoire** ; libérer deux fois ou utiliser après `free` = comportement indéfini (et faille de sécurité potentielle).'),
      T('Static', 3, 'Qu\'affiche ce programme ?', R`int compter(void) {
    static int n = 0;
    n++;
    return n;
}

int main(void) {
    compter(); compter();
    printf("%d\n", compter());
}`, ['3'], 'Une variable locale `static` garde sa valeur entre les appels (elle n\'est pas sur la pile).'),
      Q('Débordement de tampon', 2, 'Quel est le danger de `char nom[8]; gets(nom);` ?', ['Aucun', 'Si l\'utilisateur tape plus de 7 caractères, l\'écriture **déborde** sur la mémoire voisine (pile, adresse de retour) : plantage, voire exécution de code malveillant', 'Le programme est plus lent', 'Le nom est tronqué proprement'], 1, '`gets` a été retiré du langage. Utilisez `fgets(nom, sizeof nom, stdin)`. Les langages à mémoire sûre (Rust, Go, Java, C#, Python) empêchent ces erreurs : c\'est pourquoi les agences de sécurité recommandent de les privilégier.'),
      Q('Comportement indéfini', 3, 'Que garantit le langage C si on lit `t[10]` dans un tableau de 5 éléments ?', ['Une erreur claire', 'Rien : c\'est un **comportement indéfini** ; le programme peut sembler marcher, planter, ou faire n\'importe quoi', 'La valeur 0', 'Une exception'], 1, 'Outils pour les détecter : `-fsanitize=address`, Valgrind.'),
      Q('Pourquoi Rust ?', 2, 'Qu\'apporte Rust par rapport à C/C++ ?', ['Un ramasse-miettes', 'La même performance, avec un **vérificateur d\'emprunts** qui garantit à la compilation l\'absence de pointeurs invalides, de doubles libérations et de courses de données', 'Il est interprété', 'Il ne sert qu\'au web'], 1, 'Rust est désormais accepté dans le noyau Linux, Windows et Android.'),
      Q('Ramasse-miettes', 2, 'Qu\'est-ce qu\'un **ramasse-miettes** (garbage collector) ?', ['Un outil de nettoyage du disque', 'Un mécanisme qui libère automatiquement la mémoire des objets devenus inaccessibles (Java, C#, Go, Python, JavaScript)', 'Un antivirus', 'Une commande Linux'], 1, 'Plus simple et plus sûr, au prix de pauses et d\'un peu de mémoire en plus. C, C++ et Rust n\'en ont pas.'),
      Q('Bibliothèque statique ou dynamique', 3, 'Quelle est la différence entre une bibliothèque statique (`.a`, `.lib`) et dynamique (`.so`, `.dll`) ?', ['Aucune', 'Statique : copiée dans l\'exécutable à l\'édition de liens ; dynamique : chargée au lancement et partagée entre programmes (mise à jour sans recompiler, mais elle doit être présente)', 'La dynamique est plus sûre par nature', 'La statique ne contient pas de code'], 1, ''),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'embarque', track: 'systemes', title: 'Embarqué, objets connectés et matériel',
    intro: 'Microcontrôleurs, capteurs, bus de communication, temps réel : comment le logiciel pilote directement le matériel (voitures, montres, domotique, drones, robots).',
    exercises: [
      Q('Microcontrôleur', 1, 'Quelle est la différence entre un **microcontrôleur** (Arduino, ESP32, STM32) et le processeur d\'un PC ?', ['Aucune', 'Le microcontrôleur intègre sur une seule puce processeur, mémoire et entrées/sorties ; il est peu puissant, très économe et pilote directement du matériel', 'Le microcontrôleur est plus puissant', 'Il ne se programme pas'], 1, 'Un Raspberry Pi, lui, est un vrai petit ordinateur sous Linux.'),
      Q('Programmer un microcontrôleur', 1, 'En quels langages programme-t-on le plus souvent un microcontrôleur ?', ['HTML et CSS', 'C et C++ (Arduino est du C++), de plus en plus Rust, et MicroPython pour prototyper', 'SQL', 'PHP'], 1, ''),
      Q('GPIO', 1, 'Que sont les broches **GPIO** ?', ['Des connecteurs USB', 'Des broches d\'entrée/sortie à usage général : on y lit un bouton (entrée) ou on y allume une LED (sortie)', 'Des ports réseau', 'Des écrans'], 1, '´´´cpp\nvoid setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500); }\n´´´'),
      Q('Analogique et numérique', 2, 'Un capteur de température renvoie une tension entre 0 et 3,3 V. Comment le microcontrôleur la lit-il ?', ['Il ne peut pas', 'Avec un **convertisseur analogique-numérique** (CAN/ADC), qui la transforme en nombre (par exemple de 0 à 4095 sur 12 bits)', 'Avec le Wi-Fi', 'Avec une GPIO numérique seulement'], 1, ''),
      Q('PWM', 2, 'Comment faire varier la luminosité d\'une LED avec une sortie qui ne sait faire que 0 ou 1 ?', ['C\'est impossible', 'Avec la **PWM** : on alterne très vite allumé/éteint, et la proportion de temps allumé (rapport cyclique) règle la luminosité moyenne', 'En changeant de LED', 'Avec un convertisseur analogique-numérique'], 1, 'Même principe pour la vitesse d\'un moteur.'),
      Q('Bus I2C, SPI, UART', 2, 'À quoi servent les bus **I2C**, **SPI** et **UART** ?', ['À alimenter la carte', 'À faire communiquer le microcontrôleur avec des capteurs, écrans, mémoires ou d\'autres puces', 'À se connecter à Internet', 'À compiler le code'], 1, 'UART : liaison série simple (2 fils). I2C : plusieurs composants sur 2 fils avec des adresses. SPI : plus rapide, plus de fils.'),
      Q('Interruptions', 2, 'Pourquoi utiliser une **interruption** plutôt que vérifier un bouton en boucle ?', ['C\'est plus joli', 'Le matériel signale l\'événement au processeur, qui exécute immédiatement une routine : réaction instantanée, et le processeur peut dormir en attendant (économie d\'énergie)', 'Les boucles sont interdites', 'Pour utiliser le Wi-Fi'], 1, 'Règle : une routine d\'interruption doit être **très courte**.'),
      Q('Temps réel', 3, 'Que garantit un système **temps réel** (RTOS : FreeRTOS, Zephyr) ?', ['Qu\'il est très rapide', 'Que les tâches critiques s\'exécutent dans un **délai maximal garanti** (le déterminisme compte plus que la vitesse moyenne)', 'Qu\'il est connecté à une horloge atomique', 'Qu\'il n\'a pas de bogue'], 1, 'Indispensable pour un airbag, un pacemaker, un contrôle moteur.'),
      Q('Firmware', 1, 'Qu\'est-ce qu\'un **firmware** ?', ['Un logiciel de bureau', 'Le logiciel embarqué dans un appareil (box, montre, carte mère, disque SSD), stocké en mémoire flash, qui pilote son matériel', 'Un fichier de configuration', 'Un pilote Windows'], 1, 'Les mises à jour à distance (OTA) doivent être **signées**, sinon n\'importe qui peut installer un firmware malveillant.'),
      Q('Contraintes de l\'embarqué', 2, 'Quelle contrainte est typique de l\'embarqué ?', ['Mémoire illimitée', 'Très peu de mémoire (quelques Ko de RAM), énergie limitée (pile), pas d\'écran, robustesse sur des années', 'Toujours connecté au cloud', 'Mises à jour quotidiennes'], 1, 'D\'où l\'importance de l\'efficacité (structures de données, complexité, allocation statique).'),
      Q('IoT : MQTT', 2, 'Quel protocole léger est très utilisé par les objets connectés pour envoyer leurs mesures ?', ['FTP', '**MQTT** : publication/abonnement via un courtier (broker), très économe', 'SMTP', 'HTTP/3 uniquement'], 1, 'Un capteur publie sur `maison/salon/temperature`, le tableau de bord s\'abonne à `maison/#`.'),
      Q('Sécurité des objets connectés', 2, 'Pourquoi tant d\'objets connectés se font-ils pirater ?', ['Ils sont trop chers', 'Mots de passe par défaut, services ouverts (Telnet), firmwares jamais mis à jour, communications non chiffrées', 'Ils n\'ont pas d\'électricité', 'Ils sont trop puissants'], 1, 'Le botnet Mirai (2016) a utilisé des centaines de milliers de caméras avec mots de passe par défaut pour des attaques DDoS massives.'),
      Q('Du code au matériel', 3, 'Que décrivent les langages **VHDL** et **Verilog** ?', ['Des pages web', 'Des circuits électroniques numériques (FPGA, puces), et non une suite d\'instructions', 'Des bases de données', 'Des applications mobiles'], 1, 'On ne programme plus le processeur : on **conçoit** le processeur.'),
      Q('Rétro-ingénierie', 3, 'Quels outils permettent d\'étudier un programme compilé dont on n\'a pas le code source (sur un logiciel qu\'on a le droit d\'analyser) ?', ['Un traitement de texte', 'Des désassembleurs et décompilateurs (Ghidra, IDA, radare2) et des débogueurs (gdb, x64dbg)', 'Excel', 'Un navigateur'], 1, 'Utilisés pour l\'analyse de logiciels malveillants, l\'interopérabilité, la recherche de vulnérabilités, dans le respect de la loi et des licences.'),
    ],
  });
})();
