/* Problèmes de logique partagés : chaque problème a une solution par langage (py, java, js, dart).
 * Les solutions "corps seulement" sont enveloppées automatiquement dans la signature.
 * Java : compatible Java 8. Python : compatible 3.7+.
 */
(function () {
  const R = String.raw;
  const SORT_T = [[[[5, 2, 9, 1]], [1, 2, 5, 9]], [[[]], []], [[[3, 3, 1]], [1, 3, 3]], [[[-1, -5, 0]], [-5, -1, 0]],
    [[[1, 2, 3]], [1, 2, 3]], [[[9, 8, 7, 6, 5, 4, 3, 2, 1, 0]], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]], [[[4, 1, 4, 2, 1]], [1, 1, 2, 4, 4]]];

  RD.core([
    // ======================= BASES =======================
    { id: 'max2', cat: 'bases', lvl: 1, title: 'Le plus grand de deux nombres', fn: 'maxDeDeux', sig: 'a:int, b:int -> int',
      desc: 'Renvoyez le plus grand des deux entiers `a` et `b`, **sans** utiliser de fonction `max` toute faite.',
      hint: 'Une simple condition `if` suffit.',
      t: [[[3, 7], 7], [[10, 2], 10], [[-5, -1], -1], [[4, 4], 4], [[0, -3], 0]],
      py: R`return a if a > b else b`, java: R`return a > b ? a : b;`, js: R`return a > b ? a : b;`, dart: R`return a > b ? a : b;` },

    { id: 'pair', cat: 'bases', lvl: 1, title: 'Pair ou impair', fn: 'estPair', sig: 'n:int -> bool',
      desc: 'Renvoyez `vrai` si `n` est pair. Attention aux nombres négatifs.',
      hint: "L'opérateur modulo `%` donne le reste de la division.",
      t: [[[4], true], [[7], false], [[0], true], [[-3], false], [[-10], true]],
      py: R`return n % 2 == 0`, java: R`return n % 2 == 0;`, js: R`return n % 2 === 0;`, dart: R`return n % 2 == 0;` },

    { id: 'abs', cat: 'bases', lvl: 1, title: 'Valeur absolue', fn: 'valeurAbsolue', sig: 'n:int -> int',
      desc: 'Renvoyez la valeur absolue de `n` sans utiliser `abs`.',
      t: [[[5], 5], [[-8], 8], [[0], 0], [[-1], 1], [[123], 123]],
      py: R`return -n if n < 0 else n`, java: R`return n < 0 ? -n : n;`, js: R`return n < 0 ? -n : n;` },

    { id: 'signe', cat: 'bases', lvl: 1, title: 'Signe d\'un nombre', fn: 'signe', sig: 'n:int -> str',
      desc: 'Renvoyez `"positif"`, `"négatif"` ou `"nul"` selon le signe de `n`.',
      t: [[[5], 'positif'], [[-2], 'négatif'], [[0], 'nul'], [[100], 'positif'], [[-100], 'négatif']],
      py: R`if n > 0:
    return "positif"
if n < 0:
    return "négatif"
return "nul"`,
      java: R`if (n > 0) return "positif";
if (n < 0) return "négatif";
return "nul";`,
      js: R`if (n > 0) return 'positif';
if (n < 0) return 'négatif';
return 'nul';`,
      dart: R`if (n > 0) return 'positif';
if (n < 0) return 'négatif';
return 'nul';` },

    { id: 'somme-n', cat: 'bases', lvl: 1, title: 'Somme de 1 à n', fn: 'sommeJusqua', sig: 'n:int -> int',
      desc: 'Calculez 1 + 2 + … + n avec une **boucle** (n ≥ 0). Bonus : trouvez la formule directe.',
      hint: ['Initialisez un accumulateur à 0 puis ajoutez chaque entier.', 'Formule de Gauss : n × (n + 1) / 2.'],
      t: [[[5], 15], [[1], 1], [[0], 0], [[100], 5050], [[10], 55]],
      py: R`total = 0
for i in range(1, n + 1):
    total += i
return total`,
      java: R`int total = 0;
for (int i = 1; i <= n; i++) total += i;
return total;`,
      js: R`let total = 0;
for (let i = 1; i <= n; i++) total += i;
return total;`,
      dart: R`var total = 0;
for (var i = 1; i <= n; i++) total += i;
return total;` },

    { id: 'fact', cat: 'bases', lvl: 1, title: 'Factorielle', fn: 'factorielle', sig: 'n:int -> long',
      desc: 'Renvoyez n! = 1 × 2 × … × n (avec 0! = 1). En Java, le résultat est un `long` car il grandit très vite.',
      t: [[[0], 1], [[1], 1], [[5], 120], [[10], 3628800], [[15], 1307674368000]],
      py: R`r = 1
for i in range(2, n + 1):
    r *= i
return r`,
      java: R`long r = 1;
for (int i = 2; i <= n; i++) r *= i;
return r;`,
      js: R`let r = 1;
for (let i = 2; i <= n; i++) r *= i;
return r;`,
      dart: R`var r = 1;
for (var i = 2; i <= n; i++) r *= i;
return r;` },

    { id: 'table', cat: 'bases', lvl: 1, title: 'Table de multiplication', fn: 'tableMultiplication', sig: 'n:int -> int[]',
      desc: 'Renvoyez la table de `n` : `[n×1, n×2, …, n×10]`.',
      t: [[[3], [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]], [[1], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], [[7], [7, 14, 21, 28, 35, 42, 49, 56, 63, 70]], [[0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]],
      py: R`return [n * i for i in range(1, 11)]`,
      java: R`int[] t = new int[10];
for (int i = 0; i < 10; i++) t[i] = n * (i + 1);
return t;`,
      js: R`const t = [];
for (let i = 1; i <= 10; i++) t.push(n * i);
return t;` },

    { id: 'fizzbuzz', cat: 'bases', lvl: 1, title: 'FizzBuzz', fn: 'fizzBuzz', sig: 'n:int -> str[]',
      desc: 'Renvoyez la liste des nombres de 1 à n sous forme de texte, mais : multiples de 3 → `"Fizz"`, de 5 → `"Buzz"`, de 3 et 5 → `"FizzBuzz"`.',
      hint: "Testez d'abord le cas « multiple de 15 », sinon il ne sera jamais atteint.",
      t: [[[5], ['1', '2', 'Fizz', '4', 'Buzz']], [[1], ['1']], [[3], ['1', '2', 'Fizz']],
        [[15], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']]],
      py: R`res = []
for i in range(1, n + 1):
    if i % 15 == 0:
        res.append("FizzBuzz")
    elif i % 3 == 0:
        res.append("Fizz")
    elif i % 5 == 0:
        res.append("Buzz")
    else:
        res.append(str(i))
return res`,
      java: R`String[] res = new String[n];
for (int i = 1; i <= n; i++) {
    if (i % 15 == 0) res[i - 1] = "FizzBuzz";
    else if (i % 3 == 0) res[i - 1] = "Fizz";
    else if (i % 5 == 0) res[i - 1] = "Buzz";
    else res[i - 1] = String.valueOf(i);
}
return res;`,
      js: R`const res = [];
for (let i = 1; i <= n; i++) {
  if (i % 15 === 0) res.push('FizzBuzz');
  else if (i % 3 === 0) res.push('Fizz');
  else if (i % 5 === 0) res.push('Buzz');
  else res.push(String(i));
}
return res;`,
      dart: R`final res = <String>[];
for (var i = 1; i <= n; i++) {
  if (i % 15 == 0) {
    res.add('FizzBuzz');
  } else if (i % 3 == 0) {
    res.add('Fizz');
  } else if (i % 5 == 0) {
    res.add('Buzz');
  } else {
    res.add('$i');
  }
}
return res;` },

    { id: 'mention', cat: 'bases', lvl: 1, title: 'Mention au bac', fn: 'mention', sig: 'note:float -> str',
      desc: 'Selon la note sur 20 : ≥ 16 `"Très bien"`, ≥ 14 `"Bien"`, ≥ 12 `"Assez bien"`, ≥ 10 `"Passable"`, sinon `"Ajourné"`.',
      t: [[[17.5], 'Très bien'], [[14], 'Bien'], [[12.5], 'Assez bien'], [[10], 'Passable'], [[9.99], 'Ajourné'], [[16], 'Très bien'], [[0], 'Ajourné']],
      py: R`if note >= 16:
    return "Très bien"
if note >= 14:
    return "Bien"
if note >= 12:
    return "Assez bien"
if note >= 10:
    return "Passable"
return "Ajourné"`,
      java: R`if (note >= 16) return "Très bien";
if (note >= 14) return "Bien";
if (note >= 12) return "Assez bien";
if (note >= 10) return "Passable";
return "Ajourné";`,
      js: R`if (note >= 16) return 'Très bien';
if (note >= 14) return 'Bien';
if (note >= 12) return 'Assez bien';
if (note >= 10) return 'Passable';
return 'Ajourné';`,
      dart: R`if (note >= 16) return 'Très bien';
if (note >= 14) return 'Bien';
if (note >= 12) return 'Assez bien';
if (note >= 10) return 'Passable';
return 'Ajourné';` },

    { id: 'bissextile', cat: 'bases', lvl: 1, title: 'Année bissextile', fn: 'estBissextile', sig: 'annee:int -> bool',
      desc: 'Une année est bissextile si elle est divisible par 4 mais pas par 100, **ou** si elle est divisible par 400.',
      t: [[[2024], true], [[1900], false], [[2000], true], [[2023], false], [[2100], false], [[1600], true]],
      py: R`return (annee % 4 == 0 and annee % 100 != 0) or annee % 400 == 0`,
      java: R`return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;`,
      js: R`return (annee % 4 === 0 && annee % 100 !== 0) || annee % 400 === 0;`,
      dart: R`return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;` },

    { id: 'nb-chiffres', cat: 'bases', lvl: 1, title: 'Nombre de chiffres', fn: 'nombreDeChiffres', sig: 'n:int -> int',
      desc: 'Comptez les chiffres de `n` (n ≥ 0) **sans** convertir en texte. 0 a un chiffre.',
      hint: 'Divisez par 10 (division entière) jusqu\'à atteindre 0.',
      t: [[[0], 1], [[7], 1], [[12345], 5], [[1000], 4], [[99], 2]],
      py: R`if n == 0:
    return 1
c = 0
while n > 0:
    n //= 10
    c += 1
return c`,
      java: R`if (n == 0) return 1;
int c = 0;
while (n > 0) { n /= 10; c++; }
return c;`,
      js: R`if (n === 0) return 1;
let c = 0;
while (n > 0) { n = Math.floor(n / 10); c++; }
return c;` },

    { id: 'somme-chiffres', cat: 'bases', lvl: 1, title: 'Somme des chiffres', fn: 'sommeChiffres', sig: 'n:int -> int',
      desc: 'Renvoyez la somme des chiffres de `n` (n ≥ 0). Exemple : 123 → 6.',
      t: [[[123], 6], [[0], 0], [[9999], 36], [[1005], 6], [[7], 7]],
      py: R`s = 0
while n > 0:
    s += n % 10
    n //= 10
return s`,
      java: R`int s = 0;
while (n > 0) { s += n % 10; n /= 10; }
return s;`,
      js: R`let s = 0;
while (n > 0) { s += n % 10; n = Math.floor(n / 10); }
return s;` },

    { id: 'inverser-nb', cat: 'bases', lvl: 1, title: 'Inverser un nombre', fn: 'inverserNombre', sig: 'n:int -> int',
      desc: 'Renvoyez le nombre écrit à l\'envers (n ≥ 0) : 1230 → 321.',
      t: [[[123], 321], [[1200], 21], [[5], 5], [[0], 0], [[908], 809]],
      py: R`r = 0
while n > 0:
    r = r * 10 + n % 10
    n //= 10
return r`,
      java: R`int r = 0;
while (n > 0) { r = r * 10 + n % 10; n /= 10; }
return r;`,
      js: R`let r = 0;
while (n > 0) { r = r * 10 + (n % 10); n = Math.floor(n / 10); }
return r;` },

    { id: 'puissance', cat: 'bases', lvl: 1, title: 'Puissance', fn: 'puissance', sig: 'base:int, exp:int -> long',
      desc: 'Calculez `base` à la puissance `exp` (exp ≥ 0) avec une boucle, sans opérateur de puissance.',
      t: [[[2, 10], 1024], [[3, 0], 1], [[5, 3], 125], [[-2, 3], -8], [[10, 9], 1000000000], [[7, 1], 7]],
      py: R`r = 1
for _ in range(exp):
    r *= base
return r`,
      java: R`long r = 1;
for (int i = 0; i < exp; i++) r *= base;
return r;`,
      js: R`let r = 1;
for (let i = 0; i < exp; i++) r *= base;
return r;` },

    { id: 'premier', cat: 'bases', lvl: 1, title: 'Nombre premier', fn: 'estPremier', sig: 'n:int -> bool',
      desc: 'Renvoyez vrai si `n` est premier (divisible seulement par 1 et lui-même ; 0 et 1 ne sont pas premiers).',
      hint: ['Inutile de tester les diviseurs au-delà de √n.', 'Boucle : tant que i × i ≤ n.'],
      t: [[[2], true], [[1], false], [[17], true], [[18], false], [[0], false], [[97], true], [[91], false], [[7919], true]],
      py: R`if n < 2:
    return False
i = 2
while i * i <= n:
    if n % i == 0:
        return False
    i += 1
return True`,
      java: R`if (n < 2) return false;
for (int i = 2; i * i <= n; i++) if (n % i == 0) return false;
return true;`,
      js: R`if (n < 2) return false;
for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
return true;`,
      dart: R`if (n < 2) return false;
for (var i = 2; i * i <= n; i++) {
  if (n % i == 0) return false;
}
return true;` },

    { id: 'pgcd', cat: 'bases', lvl: 1, title: 'PGCD (algorithme d\'Euclide)', fn: 'pgcd', sig: 'a:int, b:int -> int',
      desc: 'Renvoyez le plus grand commun diviseur de `a` et `b` (≥ 0) avec l\'algorithme d\'Euclide : pgcd(a, b) = pgcd(b, a mod b).',
      t: [[[12, 18], 6], [[17, 5], 1], [[100, 75], 25], [[0, 9], 9], [[48, 180], 12]],
      py: R`while b != 0:
    a, b = b, a % b
return a`,
      java: R`while (b != 0) { int t = a % b; a = b; b = t; }
return a;`,
      js: R`while (b !== 0) { [a, b] = [b, a % b]; }
return a;`,
      dart: R`while (b != 0) {
  final t = a % b;
  a = b;
  b = t;
}
return a;` },

    { id: 'ppcm', cat: 'bases', lvl: 1, title: 'PPCM', fn: 'ppcm', sig: 'a:int, b:int -> int',
      desc: 'Renvoyez le plus petit commun multiple de `a` et `b` (> 0). Indice : ppcm × pgcd = a × b.',
      t: [[[4, 6], 12], [[3, 5], 15], [[12, 18], 36], [[7, 7], 7], [[1, 9], 9]],
      py: R`x, y = a, b
while y:
    x, y = y, x % y
return a // x * b`,
      java: R`int x = a, y = b;
while (y != 0) { int t = x % y; x = y; y = t; }
return a / x * b;`,
      js: R`let x = a, y = b;
while (y !== 0) { [x, y] = [y, x % y]; }
return a / x * b;` },

    { id: 'fibo', cat: 'bases', lvl: 1, title: 'Suite de Fibonacci', fn: 'fibonacci', sig: 'n:int -> long',
      desc: 'F(0) = 0, F(1) = 1, F(n) = F(n-1) + F(n-2). Renvoyez F(n) avec une **boucle** (la récursion naïve serait trop lente pour n = 50).',
      t: [[[0], 0], [[1], 1], [[10], 55], [[20], 6765], [[50], 12586269025]],
      py: R`a, b = 0, 1
for _ in range(n):
    a, b = b, a + b
return a`,
      java: R`long a = 0, b = 1;
for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
return a;`,
      js: R`let a = 0, b = 1;
for (let i = 0; i < n; i++) [a, b] = [b, a + b];
return a;`,
      dart: R`var a = 0, b = 1;
for (var i = 0; i < n; i++) {
  final t = a + b;
  a = b;
  b = t;
}
return a;` },

    { id: 'diviseurs', cat: 'bases', lvl: 1, title: 'Compter les diviseurs', fn: 'compterDiviseurs', sig: 'n:int -> int',
      desc: 'Renvoyez le nombre de diviseurs de `n` (n ≥ 1). 12 a 6 diviseurs : 1, 2, 3, 4, 6, 12.',
      t: [[[1], 1], [[6], 4], [[12], 6], [[13], 2], [[36], 9], [[100], 9]],
      py: R`return sum(1 for d in range(1, n + 1) if n % d == 0)`,
      java: R`int c = 0;
for (int d = 1; d <= n; d++) if (n % d == 0) c++;
return c;`,
      js: R`let c = 0;
for (let d = 1; d <= n; d++) if (n % d === 0) c++;
return c;` },

    { id: 'parfait', cat: 'bases', lvl: 2, title: 'Nombre parfait', fn: 'estParfait', sig: 'n:int -> bool',
      desc: 'Un nombre est parfait s\'il est égal à la somme de ses diviseurs stricts (6 = 1 + 2 + 3).',
      t: [[[6], true], [[28], true], [[12], false], [[1], false], [[496], true], [[8128], true], [[27], false]],
      py: R`if n < 2:
    return False
return sum(d for d in range(1, n) if n % d == 0) == n`,
      java: R`if (n < 2) return false;
int s = 0;
for (int d = 1; d < n; d++) if (n % d == 0) s += d;
return s == n;`,
      js: R`if (n < 2) return false;
let s = 0;
for (let d = 1; d < n; d++) if (n % d === 0) s += d;
return s === n;` },

    { id: 'binaire', cat: 'bases', lvl: 2, title: 'Décimal vers binaire', fn: 'versBinaire', sig: 'n:int -> str',
      desc: 'Convertissez `n` (≥ 0) en binaire **sans** fonction de conversion toute faite. 10 → `"1010"`.',
      hint: 'Les restes successifs de la division par 2 donnent les bits, du dernier au premier.',
      t: [[[5], '101'], [[0], '0'], [[1], '1'], [[10], '1010'], [[255], '11111111'], [[16], '10000']],
      py: R`if n == 0:
    return "0"
bits = ""
while n > 0:
    bits = str(n % 2) + bits
    n //= 2
return bits`,
      java: R`if (n == 0) return "0";
StringBuilder sb = new StringBuilder();
while (n > 0) { sb.append(n % 2); n /= 2; }
return sb.reverse().toString();`,
      js: R`if (n === 0) return '0';
let s = '';
while (n > 0) { s = (n % 2) + s; n = Math.floor(n / 2); }
return s;`,
      dart: R`if (n == 0) return '0';
var s = '';
while (n > 0) {
  s = (n % 2).toString() + s;
  n = n ~/ 2;
}
return s;` },

    { id: 'bin-dec', cat: 'bases', lvl: 2, title: 'Binaire vers décimal', fn: 'binaireVersDecimal', sig: 's:str -> int',
      desc: 'Convertissez une chaîne binaire en entier, sans fonction toute faite. `"1010"` → 10.',
      hint: 'Pour chaque bit : valeur = valeur × 2 + bit.',
      t: [[['101'], 5], [['0'], 0], [['1111'], 15], [['100000'], 32], [['1010'], 10]],
      py: R`v = 0
for c in s:
    v = v * 2 + int(c)
return v`,
      java: R`int v = 0;
for (char c : s.toCharArray()) v = v * 2 + (c - '0');
return v;`,
      js: R`let v = 0;
for (const c of s) v = v * 2 + Number(c);
return v;` },

    { id: 'fahrenheit', cat: 'bases', lvl: 1, title: 'Celsius vers Fahrenheit', fn: 'celsiusVersFahrenheit', sig: 'c:float -> float',
      desc: 'F = C × 9 / 5 + 32.',
      t: [[[0], 32], [[100], 212], [[-40], -40], [[37], 98.6], [[21.5], 70.7]],
      py: R`return c * 9 / 5 + 32`, java: R`return c * 9 / 5 + 32;`, js: R`return c * 9 / 5 + 32;` },

    { id: 'triangle', cat: 'bases', lvl: 2, title: 'Type de triangle', fn: 'typeTriangle', sig: 'a:int, b:int, c:int -> str',
      desc: 'Renvoyez `"invalide"` si les longueurs ne forment pas un triangle (un côté ≤ 0, ou somme de deux côtés ≤ au troisième), sinon `"équilatéral"`, `"isocèle"` ou `"scalène"`.',
      t: [[[3, 3, 3], 'équilatéral'], [[3, 4, 5], 'scalène'], [[5, 5, 8], 'isocèle'], [[1, 2, 3], 'invalide'], [[0, 1, 1], 'invalide'], [[2, 7, 2], 'invalide'], [[7, 5, 7], 'isocèle']],
      py: R`if a <= 0 or b <= 0 or c <= 0 or a + b <= c or a + c <= b or b + c <= a:
    return "invalide"
if a == b == c:
    return "équilatéral"
if a == b or b == c or a == c:
    return "isocèle"
return "scalène"`,
      java: R`if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return "invalide";
if (a == b && b == c) return "équilatéral";
if (a == b || b == c || a == c) return "isocèle";
return "scalène";`,
      js: R`if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return 'invalide';
if (a === b && b === c) return 'équilatéral';
if (a === b || b === c || a === c) return 'isocèle';
return 'scalène';` },

    // ======================= CHAÎNES =======================
    { id: 'inverser', cat: 'chaines', lvl: 1, title: 'Inverser une chaîne', fn: 'inverserChaine', sig: 's:str -> str',
      desc: 'Renvoyez la chaîne à l\'envers.',
      t: [[['bonjour'], 'ruojnob'], [[''], ''], [['a'], 'a'], [['Kayak'], 'kayaK'], [['123 abc'], 'cba 321']],
      py: R`return s[::-1]`, java: R`return new StringBuilder(s).reverse().toString();`, js: R`return [...s].reverse().join('');`,
      dart: R`return s.split('').reversed.join();` },

    { id: 'palindrome', cat: 'chaines', lvl: 2, title: 'Palindrome', fn: 'estPalindrome', sig: 's:str -> bool',
      desc: 'Renvoyez vrai si `s` se lit pareil dans les deux sens, **en ignorant la casse et tout caractère non alphanumérique** (espaces, ponctuation).',
      hint: 'Nettoyez d\'abord la chaîne (minuscules, lettres et chiffres seulement), puis comparez-la à son inverse.',
      t: [[['kayak'], true], [['Bonjour'], false], [['Esope reste ici et se repose'], true], [[''], true], [['A man, a plan, a canal: Panama'], true], [['ab'], false]],
      py: R`t = [c.lower() for c in s if c.isalnum()]
return t == t[::-1]`,
      java: R`StringBuilder sb = new StringBuilder();
for (char c : s.toCharArray()) if (Character.isLetterOrDigit(c)) sb.append(Character.toLowerCase(c));
String t = sb.toString();
return t.equals(sb.reverse().toString());`,
      js: R`const t = s.toLowerCase().replace(/[^a-z0-9]/g, '');
return t === [...t].reverse().join('');`,
      dart: R`final t = s.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '');
return t == t.split('').reversed.join();` },

    { id: 'voyelles', cat: 'chaines', lvl: 1, title: 'Compter les voyelles', fn: 'compterVoyelles', sig: 's:str -> int',
      desc: 'Comptez les voyelles (a, e, i, o, u, y), majuscules comprises.',
      t: [[['bonjour'], 3], [['PYTHON'], 2], [['rythme'], 2], [[''], 0], [['Programmation'], 5]],
      py: R`return sum(1 for c in s.lower() if c in "aeiouy")`,
      java: R`int n = 0;
for (char c : s.toLowerCase().toCharArray()) if ("aeiouy".indexOf(c) >= 0) n++;
return n;`,
      js: R`return [...s.toLowerCase()].filter((c) => 'aeiouy'.includes(c)).length;`,
      dart: R`return s.toLowerCase().split('').where((c) => 'aeiouy'.contains(c)).length;` },

    { id: 'capitaliser', cat: 'chaines', lvl: 1, title: 'Majuscule à chaque mot', fn: 'majusculeMots', sig: 's:str -> str',
      desc: 'Les mots sont séparés par un espace. Chaque mot doit commencer par une majuscule, la suite en minuscules.',
      t: [[['bonjour le monde'], 'Bonjour Le Monde'], [['jAVA eT pYTHON'], 'Java Et Python'], [[''], ''], [['a'], 'A']],
      py: R`return " ".join(m[:1].upper() + m[1:].lower() for m in s.split(" "))`,
      java: R`String[] mots = s.split(" ", -1);
for (int i = 0; i < mots.length; i++) {
    String m = mots[i];
    if (!m.isEmpty()) mots[i] = m.substring(0, 1).toUpperCase() + m.substring(1).toLowerCase();
}
return String.join(" ", mots);`,
      js: R`return s.split(' ').map((m) => (m ? m[0].toUpperCase() + m.slice(1).toLowerCase() : m)).join(' ');` },

    { id: 'mots', cat: 'chaines', lvl: 1, title: 'Compter les mots', fn: 'compterMots', sig: 's:str -> int',
      desc: 'Comptez les mots d\'une phrase. Les mots peuvent être séparés par **plusieurs** espaces, et il peut y avoir des espaces au début et à la fin.',
      t: [[['Bonjour le monde'], 3], [['  plusieurs   espaces  ici '], 3], [[''], 0], [['un'], 1], [['   '], 0]],
      py: R`return len(s.split())`,
      java: R`String t = s.trim();
return t.isEmpty() ? 0 : t.split("\\s+").length;`,
      js: R`return s.split(/\s+/).filter(Boolean).length;` },

    { id: 'anagramme', cat: 'chaines', lvl: 1, title: 'Anagrammes', fn: 'estAnagramme', sig: 'a:str, b:str -> bool',
      desc: 'Deux mots sont anagrammes s\'ils utilisent exactement les mêmes lettres. Ignorez la casse et les espaces.',
      hint: 'Triez les lettres des deux chaînes, ou comptez-les.',
      t: [[['chien', 'niche'], true], [['Marie', 'aimer'], true], [['abc', 'abd'], false], [['abc', 'ab'], false], [['Le chien', 'chien le'], true], [['aab', 'abb'], false]],
      py: R`f = lambda x: sorted(x.replace(" ", "").lower())
return f(a) == f(b)`,
      java: R`char[] x = a.replace(" ", "").toLowerCase().toCharArray();
char[] y = b.replace(" ", "").toLowerCase().toCharArray();
Arrays.sort(x);
Arrays.sort(y);
return Arrays.equals(x, y);`,
      js: R`const f = (x) => [...x.replace(/ /g, '').toLowerCase()].sort().join('');
return f(a) === f(b);` },

    { id: 'compresser', cat: 'chaines', lvl: 2, title: 'Compression RLE', fn: 'compresser', sig: 's:str -> str',
      desc: 'Remplacez chaque suite de caractères identiques par le caractère suivi de sa longueur : `"aaabcc"` → `"a3b1c2"`.',
      t: [[['aaabcc'], 'a3b1c2'], [[''], ''], [['a'], 'a1'], [['abc'], 'a1b1c1'], [['zzzzzzzzzzzz'], 'z12'], [['aabbaa'], 'a2b2a2']],
      py: R`if not s:
    return ""
res = []
cur, n = s[0], 0
for c in s:
    if c == cur:
        n += 1
    else:
        res.append(cur + str(n))
        cur, n = c, 1
res.append(cur + str(n))
return "".join(res)`,
      java: R`if (s.isEmpty()) return "";
StringBuilder sb = new StringBuilder();
char cur = s.charAt(0);
int n = 0;
for (char c : s.toCharArray()) {
    if (c == cur) n++;
    else { sb.append(cur).append(n); cur = c; n = 1; }
}
sb.append(cur).append(n);
return sb.toString();`,
      js: R`if (!s) return '';
let res = '', cur = s[0], n = 0;
for (const c of s) {
  if (c === cur) n++;
  else { res += cur + n; cur = c; n = 1; }
}
return res + cur + n;`,
      dart: R`if (s.isEmpty) return '';
final sb = StringBuffer();
var cur = s[0];
var n = 0;
for (final c in s.split('')) {
  if (c == cur) {
    n++;
  } else {
    sb.write('$cur$n');
    cur = c;
    n = 1;
  }
}
sb.write('$cur$n');
return sb.toString();` },

    { id: 'unique', cat: 'chaines', lvl: 2, title: 'Premier caractère unique', fn: 'premierCaractereUnique', sig: 's:str -> int',
      desc: 'Renvoyez l\'indice du premier caractère qui n\'apparaît qu\'une seule fois, ou -1.',
      hint: 'Deux passages : un pour compter les occurrences (dictionnaire), un pour trouver le premier compte égal à 1.',
      t: [[['leetcode'], 0], [['loveleetcode'], 2], [['aabb'], -1], [[''], -1], [['abcab'], 2]],
      py: R`cnt = {}
for c in s:
    cnt[c] = cnt.get(c, 0) + 1
for i, c in enumerate(s):
    if cnt[c] == 1:
        return i
return -1`,
      java: R`Map<Character, Integer> cnt = new HashMap<>();
for (char c : s.toCharArray()) cnt.merge(c, 1, Integer::sum);
for (int i = 0; i < s.length(); i++) if (cnt.get(s.charAt(i)) == 1) return i;
return -1;`,
      js: R`const cnt = {};
for (const c of s) cnt[c] = (cnt[c] || 0) + 1;
for (let i = 0; i < s.length; i++) if (cnt[s[i]] === 1) return i;
return -1;` },

    { id: 'mot-long', cat: 'chaines', lvl: 1, title: 'Mot le plus long', fn: 'motLePlusLong', sig: 's:str -> str',
      desc: 'Renvoyez le mot le plus long de la phrase (mots séparés par un espace). En cas d\'égalité, le premier.',
      t: [[['le chat mange une souris'], 'souris'], [['un deux trois'], 'trois'], [['ab cd ef'], 'ab'], [['bonjour'], 'bonjour'], [[''], '']],
      py: R`best = ""
for m in s.split(" "):
    if len(m) > len(best):
        best = m
return best`,
      java: R`String best = "";
for (String m : s.split(" ")) if (m.length() > best.length()) best = m;
return best;`,
      js: R`let best = '';
for (const m of s.split(' ')) if (m.length > best.length) best = m;
return best;` },

    { id: 'frequences', cat: 'chaines', lvl: 2, title: 'Fréquence des lettres', fn: 'frequenceLettres', sig: 's:str -> map',
      desc: 'Renvoyez un dictionnaire lettre → nombre d\'occurrences. Ne comptez que les lettres a à z, en minuscules (convertissez les majuscules).',
      hint: 'Python : `dict`, Java : `Map<String, Integer>`, JS : objet `{}`.',
      t: [[['Hello'], { h: 1, e: 1, l: 2, o: 1 }], [['a a B'], { a: 2, b: 1 }], [[''], {}], [['Java 8!'], { j: 1, a: 2, v: 1 }]],
      py: R`f = {}
for c in s.lower():
    if "a" <= c <= "z":
        f[c] = f.get(c, 0) + 1
return f`,
      java: R`Map<String, Integer> f = new TreeMap<>();
for (char c : s.toLowerCase().toCharArray())
    if (c >= 'a' && c <= 'z') f.merge(String.valueOf(c), 1, Integer::sum);
return f;`,
      js: R`const f = {};
for (const c of s.toLowerCase()) if (c >= 'a' && c <= 'z') f[c] = (f[c] || 0) + 1;
return f;`,
      dart: R`final f = <String, int>{};
for (final c in s.toLowerCase().split('')) {
  if (RegExp(r'[a-z]').hasMatch(c)) f[c] = (f[c] ?? 0) + 1;
}
return f;` },

    { id: 'cesar', cat: 'chaines', lvl: 2, title: 'Chiffrement de César', fn: 'chiffrementCesar', sig: 's:str, k:int -> str',
      desc: 'Décalez chaque lettre de `k` positions dans l\'alphabet (0 ≤ k ≤ 25), en revenant au début après z. Conservez la casse ; les autres caractères ne changent pas.',
      hint: ['Utilisez les codes des caractères (`ord`/`chr` en Python, `charCodeAt` en JS, arithmétique sur `char` en Java).', '(code - code_de_a + k) % 26 + code_de_a'],
      t: [[['abc', 1], 'bcd'], [['xyz', 3], 'abc'], [['Bonjour !', 13], 'Obawbhe !'], [['Hello, World', 0], 'Hello, World'], [['Zebre', 2], 'Bgdtg']],
      py: R`res = []
for c in s:
    if "a" <= c <= "z":
        res.append(chr((ord(c) - 97 + k) % 26 + 97))
    elif "A" <= c <= "Z":
        res.append(chr((ord(c) - 65 + k) % 26 + 65))
    else:
        res.append(c)
return "".join(res)`,
      java: R`StringBuilder sb = new StringBuilder();
for (char c : s.toCharArray()) {
    if (c >= 'a' && c <= 'z') sb.append((char) ((c - 'a' + k) % 26 + 'a'));
    else if (c >= 'A' && c <= 'Z') sb.append((char) ((c - 'A' + k) % 26 + 'A'));
    else sb.append(c);
}
return sb.toString();`,
      js: R`return [...s].map((c) => {
  const x = c.charCodeAt(0);
  if (x >= 97 && x <= 122) return String.fromCharCode(((x - 97 + k) % 26) + 97);
  if (x >= 65 && x <= 90) return String.fromCharCode(((x - 65 + k) % 26) + 65);
  return c;
}).join('');`,
      dart: R`return String.fromCharCodes(s.codeUnits.map((x) {
  if (x >= 97 && x <= 122) return (x - 97 + k) % 26 + 97;
  if (x >= 65 && x <= 90) return (x - 65 + k) % 26 + 65;
  return x;
}));` },

    { id: 'doublons-str', cat: 'chaines', lvl: 1, title: 'Supprimer les caractères en double', fn: 'supprimerDoublonsChaine', sig: 's:str -> str',
      desc: 'Gardez seulement la première occurrence de chaque caractère (sensible à la casse).',
      t: [[['programmation'], 'progamtin'], [['aaaa'], 'a'], [[''], ''], [['abcabc'], 'abc'], [['Bob'], 'Bob']],
      py: R`vus = set()
res = []
for c in s:
    if c not in vus:
        vus.add(c)
        res.append(c)
return "".join(res)`,
      java: R`Set<Character> vus = new HashSet<>();
StringBuilder sb = new StringBuilder();
for (char c : s.toCharArray()) if (vus.add(c)) sb.append(c);
return sb.toString();`,
      js: R`return [...new Set(s)].join('');` },

    { id: 'rotation-str', cat: 'chaines', lvl: 2, title: 'Rotation de chaîne', fn: 'estRotation', sig: 'a:str, b:str -> bool',
      desc: '`b` est-elle une rotation de `a` ? (`"abcde"` → `"cdeab"` : oui). Astuce élégante possible en une ligne.',
      hint: 'Toutes les rotations de `a` sont des sous-chaînes de `a + a`.',
      t: [[['abcde', 'cdeab'], true], [['abcde', 'abced'], false], [['', ''], true], [['aa', 'a'], false], [['waterbottle', 'erbottlewat'], true]],
      py: R`return len(a) == len(b) and b in a + a`,
      java: R`return a.length() == b.length() && (a + a).contains(b);`,
      js: R`return a.length === b.length && (a + a).includes(b);` },

    { id: 'sous-chaine', cat: 'chaines', lvl: 2, title: 'Occurrences d\'un motif (avec chevauchement)', fn: 'compterSousChaine', sig: 's:str, motif:str -> int',
      desc: 'Comptez combien de fois `motif` apparaît dans `s`, **chevauchements compris** (`"aaaa"`, `"aa"` → 3). Un motif vide → 0.',
      t: [[['aaaa', 'aa'], 3], [['bonjour bonjour', 'jour'], 2], [['abc', 'd'], 0], [['abababa', 'aba'], 3], [['abc', ''], 0]],
      py: R`if not motif:
    return 0
n = 0
for i in range(len(s) - len(motif) + 1):
    if s[i:i + len(motif)] == motif:
        n += 1
return n`,
      java: R`if (motif.isEmpty()) return 0;
int n = 0;
for (int i = 0; i + motif.length() <= s.length(); i++) if (s.startsWith(motif, i)) n++;
return n;`,
      js: R`if (!motif) return 0;
let n = 0;
for (let i = 0; i + motif.length <= s.length; i++) if (s.startsWith(motif, i)) n++;
return n;` },

    { id: 'snake', cat: 'chaines', lvl: 1, title: 'camelCase vers snake_case', fn: 'camelVersSnake', sig: 's:str -> str',
      desc: 'Convertissez un identifiant camelCase en snake_case : `"monNomDeVariable"` → `"mon_nom_de_variable"`.',
      t: [[['monNomDeVariable'], 'mon_nom_de_variable'], [['x'], 'x'], [['getHttpResponse'], 'get_http_response'], [['dejaSnake'], 'deja_snake'], [[''], '']],
      py: R`return "".join("_" + c.lower() if c.isupper() else c for c in s)`,
      java: R`StringBuilder sb = new StringBuilder();
for (char c : s.toCharArray()) {
    if (Character.isUpperCase(c)) sb.append('_').append(Character.toLowerCase(c));
    else sb.append(c);
}
return sb.toString();`,
      js: R`return s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());` },

    // ======================= TABLEAUX =======================
    { id: 'somme-tab', cat: 'tableaux', lvl: 1, title: 'Somme d\'un tableau', fn: 'sommeTableau', sig: 'nums:int[] -> int',
      desc: 'Renvoyez la somme des éléments avec une boucle (sans `sum`).',
      t: [[[[1, 2, 3]], 6], [[[]], 0], [[[-5, 5, 10]], 10], [[[100]], 100]],
      py: R`total = 0
for x in nums:
    total += x
return total`,
      java: R`int total = 0;
for (int x : nums) total += x;
return total;`,
      js: R`let total = 0;
for (const x of nums) total += x;
return total;`,
      dart: R`var total = 0;
for (final x in nums) total += x;
return total;` },

    { id: 'moyenne', cat: 'tableaux', lvl: 1, title: 'Moyenne', fn: 'moyenne', sig: 'nums:int[] -> float',
      desc: 'Renvoyez la moyenne (nombre décimal). Tableau vide → 0.',
      hint: 'En Java, attention à la division entière : convertissez en `double`.',
      t: [[[[1, 2, 3, 4]], 2.5], [[[]], 0], [[[10]], 10], [[[-2, 2]], 0], [[[1, 2]], 1.5]],
      py: R`return sum(nums) / len(nums) if nums else 0.0`,
      java: R`if (nums.length == 0) return 0.0;
double s = 0;
for (int x : nums) s += x;
return s / nums.length;`,
      js: R`return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;`,
      dart: R`if (nums.isEmpty) return 0.0;
return nums.reduce((a, b) => a + b) / nums.length;` },

    { id: 'maximum', cat: 'tableaux', lvl: 1, title: 'Maximum d\'un tableau', fn: 'maximum', sig: 'nums:int[] -> int',
      desc: 'Renvoyez le plus grand élément (tableau non vide), sans fonction `max` toute faite.',
      t: [[[[3, 9, 2]], 9], [[[-5, -2, -9]], -2], [[[7]], 7], [[[1, 1, 1]], 1]],
      py: R`m = nums[0]
for x in nums:
    if x > m:
        m = x
return m`,
      java: R`int m = nums[0];
for (int x : nums) if (x > m) m = x;
return m;`,
      js: R`let m = nums[0];
for (const x of nums) if (x > m) m = x;
return m;`,
      dart: R`var m = nums[0];
for (final x in nums) {
  if (x > m) m = x;
}
return m;` },

    { id: 'indice-min', cat: 'tableaux', lvl: 1, title: 'Indice du minimum', fn: 'indiceMinimum', sig: 'nums:int[] -> int',
      desc: 'Renvoyez l\'indice de la **première** occurrence du plus petit élément.',
      t: [[[[3, 1, 2]], 1], [[[5]], 0], [[[2, 2, 1, 1]], 2], [[[-1, 4, -1]], 0]],
      py: R`best = 0
for i in range(1, len(nums)):
    if nums[i] < nums[best]:
        best = i
return best`,
      java: R`int best = 0;
for (int i = 1; i < nums.length; i++) if (nums[i] < nums[best]) best = i;
return best;`,
      js: R`let best = 0;
for (let i = 1; i < nums.length; i++) if (nums[i] < nums[best]) best = i;
return best;` },

    { id: 'occurrences', cat: 'tableaux', lvl: 1, title: 'Compter les occurrences', fn: 'compterOccurrences', sig: 'nums:int[], x:int -> int',
      desc: 'Combien de fois `x` apparaît-il dans `nums` ?',
      t: [[[[1, 2, 1, 3, 1], 1], 3], [[[], 5], 0], [[[4, 4], 5], 0], [[[7, 7, 7], 7], 3]],
      py: R`return sum(1 for v in nums if v == x)`,
      java: R`int c = 0;
for (int v : nums) if (v == x) c++;
return c;`,
      js: R`return nums.filter((v) => v === x).length;` },

    { id: 'inverser-tab', cat: 'tableaux', lvl: 1, title: 'Inverser un tableau', fn: 'inverserTableau', sig: 'nums:int[] -> int[]',
      desc: 'Renvoyez un **nouveau** tableau contenant les éléments dans l\'ordre inverse.',
      t: [[[[1, 2, 3]], [3, 2, 1]], [[[]], []], [[[5]], [5]], [[[1, 2]], [2, 1]]],
      py: R`return nums[::-1]`,
      java: R`int[] r = new int[nums.length];
for (int i = 0; i < nums.length; i++) r[i] = nums[nums.length - 1 - i];
return r;`,
      js: R`return [...nums].reverse();` },

    { id: 'est-trie', cat: 'tableaux', lvl: 1, title: 'Tableau trié ?', fn: 'estTrie', sig: 'nums:int[] -> bool',
      desc: 'Le tableau est-il trié par ordre croissant (égalités permises) ?',
      t: [[[[1, 2, 2, 5]], true], [[[3, 1]], false], [[[]], true], [[[1]], true], [[[1, 3, 2, 4]], false]],
      py: R`return all(nums[i] <= nums[i + 1] for i in range(len(nums) - 1))`,
      java: R`for (int i = 1; i < nums.length; i++) if (nums[i - 1] > nums[i]) return false;
return true;`,
      js: R`return nums.every((x, i) => i === 0 || nums[i - 1] <= x);`,
      dart: R`for (var i = 1; i < nums.length; i++) {
  if (nums[i - 1] > nums[i]) return false;
}
return true;` },

    { id: 'doublons', cat: 'tableaux', lvl: 1, title: 'Supprimer les doublons', fn: 'supprimerDoublons', sig: 'nums:int[] -> int[]',
      desc: 'Renvoyez les éléments sans doublons, **dans l\'ordre de première apparition**.',
      hint: 'Un ensemble (set) permet de savoir en O(1) si un élément a déjà été vu.',
      t: [[[[1, 2, 1, 3, 2]], [1, 2, 3]], [[[]], []], [[[5, 5, 5]], [5]], [[[3, 1, 3, 1]], [3, 1]]],
      py: R`vus = set()
res = []
for x in nums:
    if x not in vus:
        vus.add(x)
        res.append(x)
return res`,
      java: R`LinkedHashSet<Integer> s = new LinkedHashSet<>();
for (int x : nums) s.add(x);
int[] r = new int[s.size()];
int i = 0;
for (int x : s) r[i++] = x;
return r;`,
      js: R`return [...new Set(nums)];`,
      dart: R`return nums.toSet().toList();` },

    { id: 'fusion', cat: 'tableaux', lvl: 2, title: 'Fusionner deux tableaux triés', fn: 'fusionnerTries', sig: 'a:int[], b:int[] -> int[]',
      desc: 'Fusionnez deux tableaux triés en un tableau trié, en **un seul passage** (sans tout retrier).',
      hint: 'Deux indices i et j : à chaque étape, prenez le plus petit de a[i] et b[j].',
      t: [[[[1, 3, 5], [2, 4, 6]], [1, 2, 3, 4, 5, 6]], [[[], [1, 2]], [1, 2]], [[[1, 1], [1]], [1, 1, 1]], [[[5, 10], [1, 2, 3]], [1, 2, 3, 5, 10]], [[[], []], []]],
      py: R`i = j = 0
res = []
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        res.append(a[i])
        i += 1
    else:
        res.append(b[j])
        j += 1
return res + a[i:] + b[j:]`,
      java: R`int[] r = new int[a.length + b.length];
int i = 0, j = 0, k = 0;
while (i < a.length && j < b.length) r[k++] = a[i] <= b[j] ? a[i++] : b[j++];
while (i < a.length) r[k++] = a[i++];
while (j < b.length) r[k++] = b[j++];
return r;`,
      js: R`const r = [];
let i = 0, j = 0;
while (i < a.length && j < b.length) r.push(a[i] <= b[j] ? a[i++] : b[j++]);
return r.concat(a.slice(i), b.slice(j));` },

    { id: 'two-sum', cat: 'tableaux', lvl: 2, title: 'Deux nombres dont la somme vaut la cible', fn: 'deuxSommes', sig: 'nums:int[], cible:int -> int[]',
      desc: 'Renvoyez les indices `[i, j]` (i < j) de deux éléments dont la somme vaut `cible`. Il existe exactement une solution. Visez O(n) au lieu de O(n²).',
      hint: ['Solution naïve : deux boucles imbriquées.', 'Solution O(n) : un dictionnaire valeur → indice des éléments déjà vus ; cherchez `cible - x`.'],
      t: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]], [[[1, 5, 8, 10], 18], [2, 3]], [[[-1, 4, 0, 6], 5], [0, 3]]],
      py: R`vus = {}
for i, x in enumerate(nums):
    if cible - x in vus:
        return [vus[cible - x], i]
    vus[x] = i
return []`,
      java: R`Map<Integer, Integer> vus = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    Integer j = vus.get(cible - nums[i]);
    if (j != null) return new int[]{j, i};
    vus.put(nums[i], i);
}
return new int[0];`,
      js: R`const vus = new Map();
for (let i = 0; i < nums.length; i++) {
  if (vus.has(cible - nums[i])) return [vus.get(cible - nums[i]), i];
  vus.set(nums[i], i);
}
return [];`,
      dart: R`final vus = <int, int>{};
for (var i = 0; i < nums.length; i++) {
  final j = vus[cible - nums[i]];
  if (j != null) return [j, i];
  vus[nums[i]] = i;
}
return [];` },

    { id: 'rotation', cat: 'tableaux', lvl: 2, title: 'Rotation vers la droite', fn: 'rotationDroite', sig: 'nums:int[], k:int -> int[]',
      desc: 'Décalez les éléments de `k` positions vers la droite (k peut dépasser la taille). `[1,2,3,4,5]`, 2 → `[4,5,1,2,3]`.',
      hint: 'L\'élément d\'indice i va à l\'indice (i + k) mod n.',
      t: [[[[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]], [[[1, 2, 3], 0], [1, 2, 3]], [[[1, 2, 3], 4], [3, 1, 2]], [[[], 3], []], [[[7], 5], [7]]],
      py: R`n = len(nums)
if n == 0:
    return []
k %= n
return nums[n - k:] + nums[:n - k]`,
      java: R`int n = nums.length;
int[] r = new int[n];
for (int i = 0; i < n; i++) r[(i + k) % n] = nums[i];
return r;`,
      js: R`const n = nums.length;
const r = new Array(n);
for (let i = 0; i < n; i++) r[(i + k) % n] = nums[i];
return r;` },

    { id: 'second', cat: 'tableaux', lvl: 2, title: 'Deuxième plus grand', fn: 'deuxiemePlusGrand', sig: 'nums:int[] -> int',
      desc: 'Renvoyez la deuxième plus grande valeur **distincte**, ou -1 s\'il n\'y en a pas. Un seul parcours, sans trier.',
      t: [[[[3, 9, 7]], 7], [[[5, 5, 5]], -1], [[[1]], -1], [[[10, 10, 9]], 9], [[[-3, -1, -2]], -2]],
      py: R`premier = second = None
for x in nums:
    if premier is None or x > premier:
        premier, second = x, premier
    elif x != premier and (second is None or x > second):
        second = x
return -1 if second is None else second`,
      java: R`Integer premier = null, second = null;
for (int x : nums) {
    if (premier == null || x > premier) { second = premier; premier = x; }
    else if (x != premier && (second == null || x > second)) second = x;
}
return second == null ? -1 : second;`,
      js: R`let p = null, s = null;
for (const x of nums) {
  if (p === null || x > p) { s = p; p = x; }
  else if (x !== p && (s === null || x > s)) s = x;
}
return s === null ? -1 : s;` },

    { id: 'kadane', cat: 'tableaux', lvl: 3, title: 'Sous-tableau de somme maximale', fn: 'sommeMaxSousTableau', sig: 'nums:int[] -> int',
      desc: 'Renvoyez la plus grande somme d\'un sous-tableau **contigu** non vide. Algorithme de Kadane en O(n).',
      hint: ['À chaque position, la meilleure somme qui se termine ici est soit l\'élément seul, soit l\'élément + la meilleure somme qui se terminait juste avant.'],
      t: [[[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6], [[[1]], 1], [[[-3, -1, -2]], -1], [[[5, 4, -1, 7, 8]], 23], [[[2, -1, 2]], 3]],
      py: R`best = cur = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
return best`,
      java: R`int best = nums[0], cur = nums[0];
for (int i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
}
return best;`,
      js: R`let best = nums[0], cur = nums[0];
for (let i = 1; i < nums.length; i++) {
  cur = Math.max(nums[i], cur + nums[i]);
  best = Math.max(best, cur);
}
return best;`,
      dart: R`var best = nums[0], cur = nums[0];
for (var i = 1; i < nums.length; i++) {
  cur = nums[i] > cur + nums[i] ? nums[i] : cur + nums[i];
  if (cur > best) best = cur;
}
return best;` },

    { id: 'majoritaire', cat: 'tableaux', lvl: 2, title: 'Élément majoritaire', fn: 'elementMajoritaire', sig: 'nums:int[] -> int',
      desc: 'Un élément apparaît strictement plus de n/2 fois : trouvez-le. Bonus : algorithme de vote de Boyer-Moore (O(n), mémoire O(1)).',
      t: [[[[3, 2, 3]], 3], [[[2, 2, 1, 1, 1, 2, 2]], 2], [[[7]], 7], [[[1, 1, 2]], 1]],
      py: R`cand, n = None, 0
for x in nums:
    if n == 0:
        cand = x
    n += 1 if x == cand else -1
return cand`,
      java: R`int cand = 0, n = 0;
for (int x : nums) {
    if (n == 0) cand = x;
    n += x == cand ? 1 : -1;
}
return cand;`,
      js: R`let cand = null, n = 0;
for (const x of nums) {
  if (n === 0) cand = x;
  n += x === cand ? 1 : -1;
}
return cand;` },

    { id: 'zeros', cat: 'tableaux', lvl: 1, title: 'Déplacer les zéros à la fin', fn: 'deplacerZeros', sig: 'nums:int[] -> int[]',
      desc: 'Renvoyez le tableau avec tous les zéros à la fin, l\'ordre des autres éléments étant conservé.',
      t: [[[[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0]], [[[0]], [0]], [[[1, 2]], [1, 2]], [[[0, 0, 1]], [1, 0, 0]]],
      py: R`nz = [x for x in nums if x != 0]
return nz + [0] * (len(nums) - len(nz))`,
      java: R`int[] r = new int[nums.length];
int k = 0;
for (int x : nums) if (x != 0) r[k++] = x;
return r;`,
      js: R`const nz = nums.filter((x) => x !== 0);
return nz.concat(Array(nums.length - nz.length).fill(0));`,
      dart: R`final nz = nums.where((x) => x != 0).toList();
return [...nz, ...List.filled(nums.length - nz.length, 0)];` },

    { id: 'intersection', cat: 'tableaux', lvl: 1, title: 'Intersection de deux tableaux', fn: 'intersection', sig: 'a:int[], b:int[] -> int[]',
      desc: 'Renvoyez les valeurs présentes dans les deux tableaux, sans doublons, **triées** par ordre croissant.',
      t: [[[[1, 2, 2, 1], [2, 2]], [2]], [[[4, 9, 5], [9, 4, 9, 8, 4]], [4, 9]], [[[1, 2], [3]], []], [[[5, 1, 3], [3, 5, 1]], [1, 3, 5]]],
      py: R`return sorted(set(a) & set(b))`,
      java: R`Set<Integer> sa = new HashSet<>();
for (int x : a) sa.add(x);
TreeSet<Integer> r = new TreeSet<>();
for (int x : b) if (sa.contains(x)) r.add(x);
int[] out = new int[r.size()];
int i = 0;
for (int x : r) out[i++] = x;
return out;`,
      js: R`const sa = new Set(a);
return [...new Set(b.filter((x) => sa.has(x)))].sort((x, y) => x - y);` },

    { id: 'produit', cat: 'tableaux', lvl: 3, title: 'Produit sauf soi-même', fn: 'produitSaufSoi', sig: 'nums:int[] -> int[]',
      desc: 'Renvoyez un tableau où chaque case i contient le produit de tous les éléments **sauf** nums[i], **sans utiliser la division**, en O(n).',
      hint: ['Produit des éléments à gauche × produit des éléments à droite.', 'Deux passages : gauche → droite puis droite → gauche.'],
      t: [[[[1, 2, 3, 4]], [24, 12, 8, 6]], [[[2, 3]], [3, 2]], [[[0, 1, 2]], [2, 0, 0]], [[[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]]],
      py: R`n = len(nums)
res = [1] * n
g = 1
for i in range(n):
    res[i] = g
    g *= nums[i]
d = 1
for i in range(n - 1, -1, -1):
    res[i] *= d
    d *= nums[i]
return res`,
      java: R`int n = nums.length;
int[] res = new int[n];
int g = 1;
for (int i = 0; i < n; i++) { res[i] = g; g *= nums[i]; }
int d = 1;
for (int i = n - 1; i >= 0; i--) { res[i] *= d; d *= nums[i]; }
return res;`,
      js: R`const n = nums.length;
const res = new Array(n);
let g = 1;
for (let i = 0; i < n; i++) { res[i] = g; g *= nums[i]; }
let d = 1;
for (let i = n - 1; i >= 0; i--) { res[i] *= d; d *= nums[i]; }
return res;` },

    { id: 'manquant', cat: 'tableaux', lvl: 1, title: 'Nombre manquant', fn: 'nombreManquant', sig: 'nums:int[] -> int',
      desc: 'Le tableau contient n nombres distincts pris dans 0..n : un seul manque. Trouvez-le.',
      hint: 'Somme attendue de 0 à n moins la somme réelle.',
      t: [[[[3, 0, 1]], 2], [[[0, 1]], 2], [[[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8], [[[1]], 0], [[[0]], 1]],
      py: R`n = len(nums)
return n * (n + 1) // 2 - sum(nums)`,
      java: R`int n = nums.length;
int s = n * (n + 1) / 2;
for (int x : nums) s -= x;
return s;`,
      js: R`const n = nums.length;
return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);` },

    { id: 'paires', cat: 'tableaux', lvl: 1, title: 'Compter les paires de somme donnée', fn: 'compterPaires', sig: 'nums:int[], cible:int -> int',
      desc: 'Comptez les paires d\'indices (i, j) avec i < j telles que nums[i] + nums[j] = cible.',
      t: [[[[1, 2, 3, 4, 3], 6], 2], [[[1, 1, 1], 2], 3], [[[], 0], 0], [[[5, -5, 0], 0], 1]],
      py: R`n = 0
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] == cible:
            n += 1
return n`,
      java: R`int n = 0;
for (int i = 0; i < nums.length; i++)
    for (int j = i + 1; j < nums.length; j++)
        if (nums[i] + nums[j] == cible) n++;
return n;`,
      js: R`let n = 0;
for (let i = 0; i < nums.length; i++)
  for (let j = i + 1; j < nums.length; j++)
    if (nums[i] + nums[j] === cible) n++;
return n;` },

    { id: 'transposer', cat: 'tableaux', lvl: 2, title: 'Transposer une matrice', fn: 'transposer', sig: 'm:int[][] -> int[][]',
      desc: 'Les lignes deviennent les colonnes : `[[1,2,3],[4,5,6]]` → `[[1,4],[2,5],[3,6]]`.',
      t: [[[[[1, 2, 3], [4, 5, 6]]], [[1, 4], [2, 5], [3, 6]]], [[[[1]]], [[1]]], [[[[1, 2], [3, 4]]], [[1, 3], [2, 4]]]],
      py: R`return [list(r) for r in zip(*m)]`,
      java: R`int[][] t = new int[m[0].length][m.length];
for (int i = 0; i < m.length; i++)
    for (int j = 0; j < m[0].length; j++) t[j][i] = m[i][j];
return t;`,
      js: R`return m[0].map((_, j) => m.map((r) => r[j]));` },

    { id: 'diagonale', cat: 'tableaux', lvl: 1, title: 'Somme de la diagonale', fn: 'sommeDiagonale', sig: 'm:int[][] -> int',
      desc: 'Renvoyez la somme de la diagonale principale d\'une matrice carrée.',
      t: [[[[[1, 2], [3, 4]]], 5], [[[[5]]], 5], [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], 15]],
      py: R`return sum(m[i][i] for i in range(len(m)))`,
      java: R`int s = 0;
for (int i = 0; i < m.length; i++) s += m[i][i];
return s;`,
      js: R`return m.reduce((s, r, i) => s + r[i], 0);` },

    { id: 'spirale', cat: 'tableaux', lvl: 3, title: 'Parcours en spirale', fn: 'spirale', sig: 'm:int[][] -> int[]',
      desc: 'Parcourez la matrice en spirale (sens horaire, en partant du coin haut-gauche).',
      hint: 'Gérez quatre bornes : haut, bas, gauche, droite, que vous resserrez après chaque côté parcouru.',
      t: [[[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 2, 3, 6, 9, 8, 7, 4, 5]], [[[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]],
        [[[[1]]], [1]], [[[[1, 2], [3, 4]]], [1, 2, 4, 3]], [[[[1], [2], [3]]], [1, 2, 3]]],
      py: R`res = []
haut, bas, g, d = 0, len(m) - 1, 0, len(m[0]) - 1
while haut <= bas and g <= d:
    for j in range(g, d + 1):
        res.append(m[haut][j])
    haut += 1
    for i in range(haut, bas + 1):
        res.append(m[i][d])
    d -= 1
    if haut <= bas:
        for j in range(d, g - 1, -1):
            res.append(m[bas][j])
        bas -= 1
    if g <= d:
        for i in range(bas, haut - 1, -1):
            res.append(m[i][g])
        g += 1
return res`,
      java: R`List<Integer> res = new ArrayList<>();
int haut = 0, bas = m.length - 1, g = 0, d = m[0].length - 1;
while (haut <= bas && g <= d) {
    for (int j = g; j <= d; j++) res.add(m[haut][j]);
    haut++;
    for (int i = haut; i <= bas; i++) res.add(m[i][d]);
    d--;
    if (haut <= bas) { for (int j = d; j >= g; j--) res.add(m[bas][j]); bas--; }
    if (g <= d) { for (int i = bas; i >= haut; i--) res.add(m[i][g]); g++; }
}
int[] r = new int[res.size()];
for (int i = 0; i < r.length; i++) r[i] = res.get(i);
return r;`,
      js: R`const res = [];
let haut = 0, bas = m.length - 1, g = 0, d = m[0].length - 1;
while (haut <= bas && g <= d) {
  for (let j = g; j <= d; j++) res.push(m[haut][j]);
  haut++;
  for (let i = haut; i <= bas; i++) res.push(m[i][d]);
  d--;
  if (haut <= bas) { for (let j = d; j >= g; j--) res.push(m[bas][j]); bas--; }
  if (g <= d) { for (let i = bas; i >= haut; i--) res.push(m[i][g]); g++; }
}
return res;` },

    // ======================= ALGORITHMES =======================
    { id: 'dicho', cat: 'algos', lvl: 2, title: 'Recherche dichotomique', fn: 'rechercheBinaire', sig: 'nums:int[], x:int -> int',
      desc: 'Le tableau est trié (valeurs distinctes). Renvoyez l\'indice de `x` ou -1, en O(log n) : coupez l\'intervalle en deux à chaque étape.',
      hint: 'Bornes g = 0 et d = n - 1 ; milieu m ; si nums[m] < x alors g = m + 1, sinon d = m - 1.',
      t: [[[[1, 3, 5, 7, 9], 7], 3], [[[1, 3, 5], 4], -1], [[[], 1], -1], [[[2], 2], 0], [[[1, 2, 3, 4, 5, 6], 1], 0], [[[1, 2, 3, 4, 5, 6], 6], 5]],
      py: R`g, d = 0, len(nums) - 1
while g <= d:
    m = (g + d) // 2
    if nums[m] == x:
        return m
    if nums[m] < x:
        g = m + 1
    else:
        d = m - 1
return -1`,
      java: R`int g = 0, d = nums.length - 1;
while (g <= d) {
    int m = (g + d) / 2;
    if (nums[m] == x) return m;
    if (nums[m] < x) g = m + 1; else d = m - 1;
}
return -1;`,
      js: R`let g = 0, d = nums.length - 1;
while (g <= d) {
  const m = Math.floor((g + d) / 2);
  if (nums[m] === x) return m;
  if (nums[m] < x) g = m + 1; else d = m - 1;
}
return -1;`,
      dart: R`var g = 0, d = nums.length - 1;
while (g <= d) {
  final m = (g + d) ~/ 2;
  if (nums[m] == x) return m;
  if (nums[m] < x) {
    g = m + 1;
  } else {
    d = m - 1;
  }
}
return -1;` },

    { id: 'tri-bulles', cat: 'algos', lvl: 2, title: 'Tri à bulles', fn: 'triBulles', sig: 'nums:int[] -> int[]',
      desc: 'Implémentez le **tri à bulles** (sans fonction de tri toute faite) : échangez les voisins mal ordonnés, passage après passage. Complexité O(n²).',
      t: SORT_T,
      py: R`a = list(nums)
n = len(a)
for i in range(n):
    for j in range(n - 1 - i):
        if a[j] > a[j + 1]:
            a[j], a[j + 1] = a[j + 1], a[j]
return a`,
      java: R`int[] a = nums.clone();
for (int i = 0; i < a.length; i++)
    for (int j = 0; j < a.length - 1 - i; j++)
        if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
return a;`,
      js: R`const a = [...nums];
for (let i = 0; i < a.length; i++)
  for (let j = 0; j < a.length - 1 - i; j++)
    if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
return a;`,
      dart: R`final a = [...nums];
for (var i = 0; i < a.length; i++) {
  for (var j = 0; j < a.length - 1 - i; j++) {
    if (a[j] > a[j + 1]) {
      final t = a[j];
      a[j] = a[j + 1];
      a[j + 1] = t;
    }
  }
}
return a;` },

    { id: 'tri-selection', cat: 'algos', lvl: 2, title: 'Tri par sélection', fn: 'triSelection', sig: 'nums:int[] -> int[]',
      desc: 'Implémentez le **tri par sélection** : à chaque étape, cherchez le minimum de la partie non triée et placez-le au bon endroit.',
      t: SORT_T,
      py: R`a = list(nums)
for i in range(len(a)):
    m = i
    for j in range(i + 1, len(a)):
        if a[j] < a[m]:
            m = j
    a[i], a[m] = a[m], a[i]
return a`,
      java: R`int[] a = nums.clone();
for (int i = 0; i < a.length; i++) {
    int m = i;
    for (int j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
    int t = a[i]; a[i] = a[m]; a[m] = t;
}
return a;`,
      js: R`const a = [...nums];
for (let i = 0; i < a.length; i++) {
  let m = i;
  for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
  [a[i], a[m]] = [a[m], a[i]];
}
return a;` },

    { id: 'tri-insertion', cat: 'algos', lvl: 2, title: 'Tri par insertion', fn: 'triInsertion', sig: 'nums:int[] -> int[]',
      desc: 'Implémentez le **tri par insertion** (comme on trie des cartes en main). Très efficace sur des données presque triées.',
      t: SORT_T,
      py: R`a = list(nums)
for i in range(1, len(a)):
    x = a[i]
    j = i - 1
    while j >= 0 and a[j] > x:
        a[j + 1] = a[j]
        j -= 1
    a[j + 1] = x
return a`,
      java: R`int[] a = nums.clone();
for (int i = 1; i < a.length; i++) {
    int x = a[i], j = i - 1;
    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
    a[j + 1] = x;
}
return a;`,
      js: R`const a = [...nums];
for (let i = 1; i < a.length; i++) {
  const x = a[i];
  let j = i - 1;
  while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
  a[j + 1] = x;
}
return a;` },

    { id: 'tri-fusion', cat: 'algos', lvl: 3, title: 'Tri fusion', fn: 'triFusion', sig: 'nums:int[] -> int[]',
      desc: 'Implémentez le **tri fusion** (diviser pour régner, récursif) : coupez en deux, triez chaque moitié, fusionnez. O(n log n).',
      hint: ['Cas de base : un tableau de 0 ou 1 élément est déjà trié.', 'Réutilisez la logique de « fusionner deux tableaux triés ».'],
      t: SORT_T,
      py: R`if len(nums) <= 1:
    return list(nums)
m = len(nums) // 2
g, d = tri_fusion(nums[:m]), tri_fusion(nums[m:])
res, i, j = [], 0, 0
while i < len(g) and j < len(d):
    if g[i] <= d[j]:
        res.append(g[i])
        i += 1
    else:
        res.append(d[j])
        j += 1
return res + g[i:] + d[j:]`,
      java: R`if (nums.length <= 1) return nums.clone();
int m = nums.length / 2;
int[] g = triFusion(Arrays.copyOfRange(nums, 0, m));
int[] d = triFusion(Arrays.copyOfRange(nums, m, nums.length));
int[] r = new int[nums.length];
int i = 0, j = 0, k = 0;
while (i < g.length && j < d.length) r[k++] = g[i] <= d[j] ? g[i++] : d[j++];
while (i < g.length) r[k++] = g[i++];
while (j < d.length) r[k++] = d[j++];
return r;`,
      js: R`if (nums.length <= 1) return [...nums];
const m = Math.floor(nums.length / 2);
const g = triFusion(nums.slice(0, m)), d = triFusion(nums.slice(m));
const r = [];
let i = 0, j = 0;
while (i < g.length && j < d.length) r.push(g[i] <= d[j] ? g[i++] : d[j++]);
return r.concat(g.slice(i), d.slice(j));` },

    { id: 'tri-rapide', cat: 'algos', lvl: 3, title: 'Tri rapide (quicksort)', fn: 'triRapide', sig: 'nums:int[] -> int[]',
      desc: 'Implémentez le **tri rapide** : choisissez un pivot, partitionnez en « plus petits », « égaux », « plus grands », triez récursivement. O(n log n) en moyenne, O(n²) au pire.',
      t: SORT_T,
      py: R`if len(nums) <= 1:
    return list(nums)
pivot = nums[len(nums) // 2]
petits = [x for x in nums if x < pivot]
egaux = [x for x in nums if x == pivot]
grands = [x for x in nums if x > pivot]
return tri_rapide(petits) + egaux + tri_rapide(grands)`,
      java: R`if (nums.length <= 1) return nums.clone();
int p = nums[nums.length / 2];
List<Integer> g = new ArrayList<>(), e = new ArrayList<>(), d = new ArrayList<>();
for (int x : nums) { if (x < p) g.add(x); else if (x == p) e.add(x); else d.add(x); }
int[] gs = triRapide(g.stream().mapToInt(Integer::intValue).toArray());
int[] ds = triRapide(d.stream().mapToInt(Integer::intValue).toArray());
int[] r = new int[nums.length];
int k = 0;
for (int x : gs) r[k++] = x;
for (int x : e) r[k++] = x;
for (int x : ds) r[k++] = x;
return r;`,
      js: R`if (nums.length <= 1) return [...nums];
const p = nums[Math.floor(nums.length / 2)];
return [...triRapide(nums.filter((x) => x < p)), ...nums.filter((x) => x === p), ...triRapide(nums.filter((x) => x > p))];` },

    { id: 'permutations', cat: 'algos', lvl: 3, title: 'Permutations d\'une chaîne', fn: 'permutations', sig: 's:str -> str[]',
      desc: 'Renvoyez toutes les permutations **distinctes** de `s`, triées par ordre alphabétique. Utilisez la récursion (retour arrière / backtracking).',
      hint: ['Fixez chaque caractère en première position puis permutez le reste.', 'Un ensemble évite les doublons quand des lettres se répètent.'],
      t: [[['abc'], ['abc', 'acb', 'bac', 'bca', 'cab', 'cba']], [['a'], ['a']], [['aab'], ['aab', 'aba', 'baa']], [['ab'], ['ab', 'ba']]],
      py: R`res = set()
def gen(pref, reste):
    if not reste:
        res.add(pref)
    for i in range(len(reste)):
        gen(pref + reste[i], reste[:i] + reste[i + 1:])
gen("", s)
return sorted(res)`,
      java: R`import java.util.*;

class Solution {
    public static String[] permutations(String s) {
        TreeSet<String> res = new TreeSet<>();
        gen("", s, res);
        return res.toArray(new String[0]);
    }

    static void gen(String pref, String reste, Set<String> res) {
        if (reste.isEmpty()) res.add(pref);
        for (int i = 0; i < reste.length(); i++)
            gen(pref + reste.charAt(i), reste.substring(0, i) + reste.substring(i + 1), res);
    }
}`,
      js: R`const res = new Set();
const gen = (pref, reste) => {
  if (!reste) res.add(pref);
  for (let i = 0; i < reste.length; i++) gen(pref + reste[i], reste.slice(0, i) + reste.slice(i + 1));
};
gen('', s);
return [...res].sort();` },

    { id: 'sous-ensembles', cat: 'algos', lvl: 3, title: 'Tous les sous-ensembles', fn: 'sousEnsembles', sig: 'nums:int[] -> int[][]', unordered: true,
      desc: 'Renvoyez les 2ⁿ sous-ensembles de `nums` (éléments distincts). Dans chaque sous-ensemble, gardez l\'ordre d\'origine ; l\'ordre des sous-ensembles est libre.',
      hint: 'Partez de `[[]]` ; pour chaque élément x, ajoutez une copie de chaque sous-ensemble existant complété par x.',
      t: [[[[1, 2, 3]], [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]], [[[]], [[]]], [[[5]], [[], [5]]], [[[4, 7]], [[], [4], [7], [4, 7]]]],
      py: R`res = [[]]
for x in nums:
    res += [sub + [x] for sub in res]
return res`,
      java: R`List<List<Integer>> res = new ArrayList<>();
res.add(new ArrayList<Integer>());
for (int x : nums) {
    int n = res.size();
    for (int i = 0; i < n; i++) {
        List<Integer> c = new ArrayList<>(res.get(i));
        c.add(x);
        res.add(c);
    }
}
int[][] out = new int[res.size()][];
for (int i = 0; i < out.length; i++) out[i] = res.get(i).stream().mapToInt(Integer::intValue).toArray();
return out;`,
      js: R`let res = [[]];
for (const x of nums) res = res.concat(res.map((s) => [...s, x]));
return res;` },

    { id: 'borne-inf', cat: 'algos', lvl: 2, title: 'Borne inférieure (lower bound)', fn: 'borneInferieure', sig: 'nums:int[], x:int -> int',
      desc: 'Tableau trié (doublons possibles). Renvoyez le **premier** indice i tel que nums[i] ≥ x, ou la longueur du tableau si aucun. En O(log n).',
      t: [[[[1, 2, 4, 4, 5], 4], 2], [[[1, 2, 3], 0], 0], [[[1, 2, 3], 10], 3], [[[], 5], 0], [[[1, 1, 1], 1], 0]],
      py: R`g, d = 0, len(nums)
while g < d:
    m = (g + d) // 2
    if nums[m] < x:
        g = m + 1
    else:
        d = m
return g`,
      java: R`int g = 0, d = nums.length;
while (g < d) {
    int m = (g + d) / 2;
    if (nums[m] < x) g = m + 1; else d = m;
}
return g;`,
      js: R`let g = 0, d = nums.length;
while (g < d) {
  const m = (g + d) >> 1;
  if (nums[m] < x) g = m + 1; else d = m;
}
return g;` },

    { id: 'kieme', cat: 'algos', lvl: 1, title: 'k-ième plus petit élément', fn: 'kiemePlusPetit', sig: 'nums:int[], k:int -> int',
      desc: 'Renvoyez le k-ième plus petit élément (k commence à 1). Ici, trier est autorisé.',
      hint: 'En JavaScript, `sort()` trie par défaut comme du texte : utilisez `(a, b) => a - b`.',
      t: [[[[7, 10, 4, 3, 20, 15], 3], 7], [[[1], 1], 1], [[[5, 1, 4], 1], 1], [[[2, 2, 1], 2], 2], [[[10, 9, 100], 3], 100]],
      py: R`return sorted(nums)[k - 1]`,
      java: R`int[] a = nums.clone();
Arrays.sort(a);
return a[k - 1];`,
      js: R`return [...nums].sort((a, b) => a - b)[k - 1];` },

    { id: 'iles', cat: 'algos', lvl: 3, title: 'Nombre d\'îles', fn: 'nombreIles', sig: 'grille:int[][] -> int',
      desc: 'Une grille contient des 1 (terre) et des 0 (eau). Une île est un groupe de 1 reliés horizontalement ou verticalement. Comptez les îles.',
      hint: ['Parcourez la grille ; à chaque 1 rencontré, comptez une île puis « coulez-la » entièrement (parcours en profondeur).', 'Travaillez sur une copie pour ne pas modifier l\'entrée.'],
      t: [[[[[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]]], 2], [[[[0]]], 0], [[[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], 5], [[[[1, 1], [1, 1]]], 1]],
      py: R`g = [list(r) for r in grille]
h, w = len(g), len(g[0])
def couler(i, j):
    if 0 <= i < h and 0 <= j < w and g[i][j] == 1:
        g[i][j] = 0
        couler(i + 1, j)
        couler(i - 1, j)
        couler(i, j + 1)
        couler(i, j - 1)
n = 0
for i in range(h):
    for j in range(w):
        if g[i][j] == 1:
            n += 1
            couler(i, j)
return n`,
      java: R`import java.util.*;

class Solution {
    public static int nombreIles(int[][] grille) {
        int[][] g = new int[grille.length][];
        for (int i = 0; i < grille.length; i++) g[i] = grille[i].clone();
        int n = 0;
        for (int i = 0; i < g.length; i++)
            for (int j = 0; j < g[0].length; j++)
                if (g[i][j] == 1) { n++; couler(g, i, j); }
        return n;
    }

    static void couler(int[][] g, int i, int j) {
        if (i < 0 || j < 0 || i >= g.length || j >= g[0].length || g[i][j] != 1) return;
        g[i][j] = 0;
        couler(g, i + 1, j); couler(g, i - 1, j); couler(g, i, j + 1); couler(g, i, j - 1);
    }
}`,
      js: R`const g = grille.map((r) => [...r]);
const couler = (i, j) => {
  if (i < 0 || j < 0 || i >= g.length || j >= g[0].length || g[i][j] !== 1) return;
  g[i][j] = 0;
  couler(i + 1, j); couler(i - 1, j); couler(i, j + 1); couler(i, j - 1);
};
let n = 0;
for (let i = 0; i < g.length; i++)
  for (let j = 0; j < g[0].length; j++)
    if (g[i][j] === 1) { n++; couler(i, j); }
return n;` },

    { id: 'bfs-grille', cat: 'algos', lvl: 3, title: 'Plus court chemin dans une grille', fn: 'plusCourtChemin', sig: 'grille:int[][] -> int',
      desc: 'Grille : 0 = libre, 1 = mur. Renvoyez le nombre minimal de déplacements (haut/bas/gauche/droite) pour aller du coin haut-gauche au coin bas-droit, ou -1 si impossible.',
      hint: ['Le parcours en largeur (BFS) avec une **file** trouve le plus court chemin dans un graphe non pondéré.', 'Mémorisez la distance de chaque case visitée.'],
      t: [[[[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], 4], [[[[0, 1], [1, 0]]], -1], [[[[0]]], 0], [[[[0, 0], [0, 0]]], 2], [[[[0, 0, 0], [0, 1, 0], [0, 1, 0]]], 4], [[[[1, 0], [0, 0]]], -1]],
      py: R`from collections import deque
h, w = len(grille), len(grille[0])
if grille[0][0] == 1 or grille[h - 1][w - 1] == 1:
    return -1
dist = {(0, 0): 0}
file = deque([(0, 0)])
while file:
    i, j = file.popleft()
    if (i, j) == (h - 1, w - 1):
        return dist[(i, j)]
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        a, b = i + di, j + dj
        if 0 <= a < h and 0 <= b < w and grille[a][b] == 0 and (a, b) not in dist:
            dist[(a, b)] = dist[(i, j)] + 1
            file.append((a, b))
return -1`,
      java: R`int h = grille.length, w = grille[0].length;
if (grille[0][0] == 1 || grille[h - 1][w - 1] == 1) return -1;
int[][] dist = new int[h][w];
for (int[] r : dist) Arrays.fill(r, -1);
dist[0][0] = 0;
ArrayDeque<int[]> file = new ArrayDeque<>();
file.add(new int[]{0, 0});
int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
while (!file.isEmpty()) {
    int[] c = file.poll();
    for (int[] d : dirs) {
        int a = c[0] + d[0], b = c[1] + d[1];
        if (a >= 0 && b >= 0 && a < h && b < w && grille[a][b] == 0 && dist[a][b] < 0) {
            dist[a][b] = dist[c[0]][c[1]] + 1;
            file.add(new int[]{a, b});
        }
    }
}
return dist[h - 1][w - 1];`,
      js: R`const h = grille.length, w = grille[0].length;
if (grille[0][0] === 1 || grille[h - 1][w - 1] === 1) return -1;
const dist = grille.map((r) => r.map(() => -1));
dist[0][0] = 0;
const file = [[0, 0]];
for (let k = 0; k < file.length; k++) {
  const [i, j] = file[k];
  for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const a = i + di, b = j + dj;
    if (a >= 0 && b >= 0 && a < h && b < w && grille[a][b] === 0 && dist[a][b] < 0) {
      dist[a][b] = dist[i][j] + 1;
      file.push([a, b]);
    }
  }
}
return dist[h - 1][w - 1];` },

    { id: 'hanoi', cat: 'algos', lvl: 2, title: 'Tours de Hanoï', fn: 'tourDeHanoi', sig: 'n:int -> str[]',
      desc: 'Déplacez n disques de la tour A vers la tour C (en passant par B). Renvoyez la liste des mouvements sous la forme `"A->C"`. Algorithme récursif classique : déplacer n-1 disques sur B, le grand sur C, puis les n-1 sur C.',
      t: [[[1], ['A->C']], [[2], ['A->B', 'A->C', 'B->C']], [[3], ['A->C', 'A->B', 'C->B', 'A->C', 'B->A', 'B->C', 'A->C']], [[0], []]],
      py: R`res = []
def h(k, depuis, vers, via):
    if k == 0:
        return
    h(k - 1, depuis, via, vers)
    res.append(depuis + "->" + vers)
    h(k - 1, via, vers, depuis)
h(n, "A", "C", "B")
return res`,
      java: R`import java.util.*;

class Solution {
    public static String[] tourDeHanoi(int n) {
        List<String> res = new ArrayList<>();
        h(n, "A", "C", "B", res);
        return res.toArray(new String[0]);
    }

    static void h(int k, String depuis, String vers, String via, List<String> res) {
        if (k == 0) return;
        h(k - 1, depuis, via, vers, res);
        res.add(depuis + "->" + vers);
        h(k - 1, via, vers, depuis, res);
    }
}`,
      js: R`const res = [];
const h = (k, depuis, vers, via) => {
  if (k === 0) return;
  h(k - 1, depuis, via, vers);
  res.push(depuis + '->' + vers);
  h(k - 1, via, vers, depuis);
};
h(n, 'A', 'C', 'B');
return res;` },

    // ======================= STRUCTURES =======================
    { id: 'parentheses', cat: 'structures', lvl: 2, title: 'Parenthèses équilibrées', fn: 'parenthesesValides', sig: 's:str -> bool',
      desc: 'Vérifiez que les `()`, `[]` et `{}` sont correctement ouvertes et fermées dans le bon ordre. Les autres caractères sont ignorés. Structure clé : la **pile**.',
      hint: ['Empilez chaque ouvrante ; à chaque fermante, le sommet de pile doit être l\'ouvrante correspondante.', 'À la fin, la pile doit être vide.'],
      t: [[['()'], true], [['()[]{}'], true], [['(]'], false], [['([{}])'], true], [['(('], false], [[''], true], [['())'], false], [['a(b[c]d)e'], true]],
      py: R`paires = {")": "(", "]": "[", "}": "{"}
pile = []
for c in s:
    if c in "([{":
        pile.append(c)
    elif c in paires:
        if not pile or pile.pop() != paires[c]:
            return False
return not pile`,
      java: R`Deque<Character> pile = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    if (c == '(' || c == '[' || c == '{') pile.push(c);
    else if (c == ')' || c == ']' || c == '}') {
        if (pile.isEmpty()) return false;
        char o = pile.pop();
        if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;
    }
}
return pile.isEmpty();`,
      js: R`const paires = { ')': '(', ']': '[', '}': '{' };
const pile = [];
for (const c of s) {
  if ('([{'.includes(c)) pile.push(c);
  else if (c in paires && pile.pop() !== paires[c]) return false;
}
return pile.length === 0;` },

    { id: 'rpn', cat: 'structures', lvl: 2, title: 'Notation polonaise inverse', fn: 'evaluerRPN', sig: 'tokens:str[] -> int',
      desc: 'Évaluez une expression en notation postfixée : `["2","1","+","3","*"]` = (2 + 1) × 3 = 9. Opérateurs `+ - * /`, division entière **tronquée vers zéro**.',
      hint: ['Un nombre → on l\'empile. Un opérateur → on dépile b puis a, on empile a op b.', 'Python : `int(a / b)` tronque vers zéro, contrairement à `//`.'],
      t: [[[['2', '1', '+', '3', '*']], 9], [[['4', '13', '5', '/', '+']], 6], [[['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], 22], [[['3']], 3], [[['7', '-2', '/']], -3]],
      py: R`pile = []
for t in tokens:
    if t in ("+", "-", "*", "/"):
        b, a = pile.pop(), pile.pop()
        if t == "+":
            pile.append(a + b)
        elif t == "-":
            pile.append(a - b)
        elif t == "*":
            pile.append(a * b)
        else:
            pile.append(int(a / b))
    else:
        pile.append(int(t))
return pile[-1]`,
      java: R`Deque<Integer> pile = new ArrayDeque<>();
for (String t : tokens) {
    if (t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/")) {
        int b = pile.pop(), a = pile.pop();
        switch (t) {
            case "+": pile.push(a + b); break;
            case "-": pile.push(a - b); break;
            case "*": pile.push(a * b); break;
            default: pile.push(a / b);
        }
    } else pile.push(Integer.parseInt(t));
}
return pile.peek();`,
      js: R`const pile = [];
for (const t of tokens) {
  if (['+', '-', '*', '/'].includes(t)) {
    const b = pile.pop(), a = pile.pop();
    pile.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
  } else pile.push(Number(t));
}
return pile[pile.length - 1];`,
      dart: R`final pile = <int>[];
for (final t in tokens) {
  if (t == '+' || t == '-' || t == '*' || t == '/') {
    final b = pile.removeLast();
    final a = pile.removeLast();
    if (t == '+') {
      pile.add(a + b);
    } else if (t == '-') {
      pile.add(a - b);
    } else if (t == '*') {
      pile.add(a * b);
    } else {
      pile.add(a ~/ b);
    }
  } else {
    pile.add(int.parse(t));
  }
}
return pile.last;` },

    { id: 'josephus', cat: 'structures', lvl: 2, title: 'Problème de Josèphe (file)', fn: 'josephus', sig: 'n:int, k:int -> int',
      desc: 'n personnes numérotées 1..n sont en cercle. On compte k personnes et on élimine la k-ième, puis on recommence à compter à partir de la suivante. Renvoyez le numéro du survivant. Simulez avec une **file**.',
      hint: 'Faites passer k-1 personnes de l\'avant à l\'arrière de la file, puis retirez celle de devant.',
      t: [[[7, 3], 4], [[1, 5], 1], [[5, 2], 3], [[6, 1], 6], [[10, 3], 4]],
      py: R`from collections import deque
file = deque(range(1, n + 1))
while len(file) > 1:
    file.rotate(-(k - 1))
    file.popleft()
return file[0]`,
      java: R`ArrayDeque<Integer> f = new ArrayDeque<>();
for (int i = 1; i <= n; i++) f.add(i);
while (f.size() > 1) {
    for (int i = 1; i < k; i++) f.add(f.poll());
    f.poll();
}
return f.peek();`,
      js: R`const f = Array.from({ length: n }, (_, i) => i + 1);
let i = 0;
while (f.length > 1) {
  i = (i + k - 1) % f.length;
  f.splice(i, 1);
}
return f[0];` },

    { id: 'next-greater', cat: 'structures', lvl: 3, title: 'Prochain élément plus grand', fn: 'prochainPlusGrand', sig: 'nums:int[] -> int[]',
      desc: 'Pour chaque élément, renvoyez le premier élément **strictement plus grand** situé à sa droite, ou -1. Visez O(n) avec une pile monotone.',
      hint: 'Gardez une pile d\'indices « en attente » ; quand un élément plus grand arrive, il résout tous ceux du sommet qui sont plus petits.',
      t: [[[[2, 1, 2, 4, 3]], [4, 2, 4, -1, -1]], [[[]], []], [[[5, 4, 3]], [-1, -1, -1]], [[[1, 2, 3]], [2, 3, -1]], [[[3, 3]], [-1, -1]]],
      py: R`res = [-1] * len(nums)
pile = []
for i, x in enumerate(nums):
    while pile and nums[pile[-1]] < x:
        res[pile.pop()] = x
    pile.append(i)
return res`,
      java: R`int[] res = new int[nums.length];
Arrays.fill(res, -1);
Deque<Integer> pile = new ArrayDeque<>();
for (int i = 0; i < nums.length; i++) {
    while (!pile.isEmpty() && nums[pile.peek()] < nums[i]) res[pile.pop()] = nums[i];
    pile.push(i);
}
return res;`,
      js: R`const res = new Array(nums.length).fill(-1);
const pile = [];
nums.forEach((x, i) => {
  while (pile.length && nums[pile[pile.length - 1]] < x) res[pile.pop()] = x;
  pile.push(i);
});
return res;` },

    { id: 'premier-doublon', cat: 'structures', lvl: 1, title: 'Premier doublon', fn: 'premierDoublon', sig: 'nums:int[] -> int',
      desc: 'En parcourant le tableau, renvoyez le premier élément déjà vu auparavant, ou -1. Utilisez un ensemble (set).',
      t: [[[[2, 1, 3, 5, 3, 2]], 3], [[[1, 2, 3]], -1], [[[]], -1], [[[4, 4]], 4], [[[1, 2, 1, 2]], 1]],
      py: R`vus = set()
for x in nums:
    if x in vus:
        return x
    vus.add(x)
return -1`,
      java: R`Set<Integer> vus = new HashSet<>();
for (int x : nums) if (!vus.add(x)) return x;
return -1;`,
      js: R`const vus = new Set();
for (const x of nums) {
  if (vus.has(x)) return x;
  vus.add(x);
}
return -1;` },

    { id: 'groupes-anagrammes', cat: 'structures', lvl: 2, title: 'Groupes d\'anagrammes', fn: 'groupesAnagrammes', sig: 'mots:str[] -> int',
      desc: 'Combien de groupes d\'anagrammes distincts y a-t-il dans la liste ? (`chien`, `niche`, `chine` forment un seul groupe.)',
      hint: 'Clé de hachage : les lettres du mot triées.',
      t: [[[['chien', 'niche', 'chine', 'abc', 'bca', 'x']], 3], [[[]], 0], [[['a', 'a']], 1], [[['ab', 'ba', 'abc']], 2]],
      py: R`return len({"".join(sorted(m)) for m in mots})`,
      java: R`Set<String> s = new HashSet<>();
for (String m : mots) {
    char[] c = m.toCharArray();
    Arrays.sort(c);
    s.add(new String(c));
}
return s.size();`,
      js: R`return new Set(mots.map((m) => [...m].sort().join(''))).size;` },

    { id: 'top-k', cat: 'structures', lvl: 2, title: 'Les k éléments les plus fréquents', fn: 'kPlusFrequents', sig: 'nums:int[], k:int -> int[]',
      desc: 'Renvoyez les k valeurs les plus fréquentes, triées par fréquence décroissante puis par valeur croissante en cas d\'égalité.',
      t: [[[[1, 1, 1, 2, 2, 3], 2], [1, 2]], [[[4], 1], [4]], [[[5, 5, 6, 6, 7], 2], [5, 6]], [[[3, 1, 2, 2, 3, 1, 1], 3], [1, 2, 3]]],
      py: R`f = {}
for x in nums:
    f[x] = f.get(x, 0) + 1
return sorted(f, key=lambda x: (-f[x], x))[:k]`,
      java: R`Map<Integer, Integer> f = new HashMap<>();
for (int x : nums) f.merge(x, 1, Integer::sum);
List<Integer> keys = new ArrayList<>(f.keySet());
keys.sort((a, b) -> !f.get(a).equals(f.get(b)) ? f.get(b) - f.get(a) : a - b);
int[] r = new int[k];
for (int i = 0; i < k; i++) r[i] = keys.get(i);
return r;`,
      js: R`const f = new Map();
for (const x of nums) f.set(x, (f.get(x) || 0) + 1);
return [...f.keys()].sort((a, b) => f.get(b) - f.get(a) || a - b).slice(0, k);` },

    { id: 'composantes', cat: 'structures', lvl: 3, title: 'Composantes connexes d\'un graphe', fn: 'nombreComposantes', sig: 'n:int, aretes:int[][] -> int',
      desc: 'Graphe non orienté de n sommets (0..n-1) donné par sa liste d\'arêtes. Combien de composantes connexes ? (DFS ou Union-Find.)',
      hint: 'Union-Find : chaque sommet pointe vers un parent ; deux sommets sont dans la même composante s\'ils ont la même racine. Chaque union réussie fait perdre une composante.',
      t: [[[5, [[0, 1], [1, 2], [3, 4]]], 2], [[3, []], 3], [[4, [[0, 1], [2, 3], [1, 2]]], 1], [[1, []], 1], [[6, [[0, 1], [0, 2], [1, 2], [4, 5]]], 3]],
      py: R`parent = list(range(n))
def racine(x):
    while parent[x] != x:
        x = parent[x]
    return x
comp = n
for a, b in aretes:
    ra, rb = racine(a), racine(b)
    if ra != rb:
        parent[ra] = rb
        comp -= 1
return comp`,
      java: R`int[] parent = new int[n];
for (int i = 0; i < n; i++) parent[i] = i;
int comp = n;
for (int[] e : aretes) {
    int a = e[0], b = e[1];
    while (parent[a] != a) a = parent[a];
    while (parent[b] != b) b = parent[b];
    if (a != b) { parent[a] = b; comp--; }
}
return comp;`,
      js: R`const parent = Array.from({ length: n }, (_, i) => i);
const racine = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
let comp = n;
for (const [a, b] of aretes) {
  const ra = racine(a), rb = racine(b);
  if (ra !== rb) { parent[ra] = rb; comp--; }
}
return comp;` },

    { id: 'bfs', cat: 'structures', lvl: 2, title: 'Parcours en largeur (BFS)', fn: 'parcoursLargeur', sig: 'n:int, aretes:int[][], depart:int -> int[]',
      desc: 'Graphe non orienté. Renvoyez l\'ordre de visite d\'un parcours en largeur depuis `depart`, en visitant les voisins par **ordre croissant**.',
      hint: 'Construisez une liste d\'adjacence, puis utilisez une file et un tableau « déjà vu ».',
      t: [[[5, [[0, 1], [0, 2], [1, 3], [2, 4]], 0], [0, 1, 2, 3, 4]], [[4, [[0, 3], [0, 1], [1, 2]], 0], [0, 1, 3, 2]], [[3, [[0, 1]], 2], [2]], [[4, [[2, 0], [2, 3], [0, 1]], 2], [2, 0, 3, 1]]],
      py: R`adj = [[] for _ in range(n)]
for a, b in aretes:
    adj[a].append(b)
    adj[b].append(a)
vus = [False] * n
vus[depart] = True
file = [depart]
ordre = []
while file:
    x = file.pop(0)
    ordre.append(x)
    for y in sorted(adj[x]):
        if not vus[y]:
            vus[y] = True
            file.append(y)
return ordre`,
      java: R`List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<Integer>());
for (int[] e : aretes) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
boolean[] vus = new boolean[n];
ArrayDeque<Integer> file = new ArrayDeque<>();
List<Integer> ordre = new ArrayList<>();
file.add(depart);
vus[depart] = true;
while (!file.isEmpty()) {
    int x = file.poll();
    ordre.add(x);
    List<Integer> v = adj.get(x);
    Collections.sort(v);
    for (int y : v) if (!vus[y]) { vus[y] = true; file.add(y); }
}
int[] r = new int[ordre.size()];
for (int i = 0; i < r.length; i++) r[i] = ordre.get(i);
return r;`,
      js: R`const adj = Array.from({ length: n }, () => []);
for (const [a, b] of aretes) { adj[a].push(b); adj[b].push(a); }
const vus = new Array(n).fill(false);
vus[depart] = true;
const file = [depart];
for (let k = 0; k < file.length; k++) {
  for (const y of adj[file[k]].sort((a, b) => a - b)) {
    if (!vus[y]) { vus[y] = true; file.push(y); }
  }
}
return file;` },

    { id: 'hauteur', cat: 'structures', lvl: 2, title: 'Hauteur d\'un arbre', fn: 'hauteurArbre', sig: 'parents:int[] -> int',
      desc: 'Un arbre est donné par un tableau `parents` : parents[i] est le parent du nœud i, -1 pour la racine. Renvoyez la hauteur (nombre de nœuds du plus long chemin racine → feuille). Arbre vide → 0.',
      t: [[[[-1, 0, 0, 1, 3]], 4], [[[-1]], 1], [[[]], 0], [[[1, -1, 1, 0]], 3]],
      py: R`best = 0
for i in range(len(parents)):
    d, j = 1, i
    while parents[j] != -1:
        j = parents[j]
        d += 1
    best = max(best, d)
return best`,
      java: R`int best = 0;
for (int i = 0; i < parents.length; i++) {
    int d = 1, j = i;
    while (parents[j] != -1) { j = parents[j]; d++; }
    best = Math.max(best, d);
}
return best;`,
      js: R`let best = 0;
for (let i = 0; i < parents.length; i++) {
  let d = 1, j = i;
  while (parents[j] !== -1) { j = parents[j]; d++; }
  best = Math.max(best, d);
}
return best;` },

    { id: 'chemin', cat: 'structures', lvl: 2, title: 'Simplifier un chemin Unix', fn: 'simplifierChemin', sig: 'chemin:str -> str',
      desc: 'Simplifiez un chemin absolu : `.` = dossier courant, `..` = dossier parent, `//` = `/`. Le résultat commence par `/` et ne finit pas par `/` (sauf racine).',
      t: [[['/home/'], '/home'], [['/a/./b/../../c/'], '/c'], [['/../'], '/'], [['/home//foo/'], '/home/foo'], [['/a/b/c/../d'], '/a/b/d']],
      py: R`pile = []
for p in chemin.split("/"):
    if p == "..":
        if pile:
            pile.pop()
    elif p and p != ".":
        pile.append(p)
return "/" + "/".join(pile)`,
      java: R`Deque<String> pile = new ArrayDeque<>();
for (String p : chemin.split("/")) {
    if (p.equals("..")) { if (!pile.isEmpty()) pile.pollLast(); }
    else if (!p.isEmpty() && !p.equals(".")) pile.addLast(p);
}
return "/" + String.join("/", pile);`,
      js: R`const pile = [];
for (const p of chemin.split('/')) {
  if (p === '..') pile.pop();
  else if (p && p !== '.') pile.push(p);
}
return '/' + pile.join('/');` },

    // ======================= PROGRAMMATION DYNAMIQUE =======================
    { id: 'escaliers', cat: 'dp', lvl: 2, title: 'Monter un escalier', fn: 'escaliers', sig: 'n:int -> long',
      desc: 'On monte un escalier de n marches, 1 ou 2 marches à la fois. De combien de façons ? (n ≥ 1)',
      hint: ['Pour arriver à la marche n, on vient de n-1 ou de n-2.', 'C\'est la suite de Fibonacci décalée ; la récursion naïve est trop lente pour n = 45.'],
      t: [[[1], 1], [[2], 2], [[3], 3], [[5], 8], [[10], 89], [[45], 1836311903]],
      py: R`a, b = 1, 1
for _ in range(n):
    a, b = b, a + b
return a`,
      java: R`long a = 1, b = 1;
for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
return a;`,
      js: R`let a = 1, b = 1;
for (let i = 0; i < n; i++) [a, b] = [b, a + b];
return a;`,
      dart: R`var a = 1, b = 1;
for (var i = 0; i < n; i++) {
  final t = a + b;
  a = b;
  b = t;
}
return a;` },

    { id: 'monnaie', cat: 'dp', lvl: 3, title: 'Rendu de monnaie', fn: 'renduMonnaie', sig: 'pieces:int[], montant:int -> int',
      desc: 'Avec des pièces en quantité illimitée, quel est le nombre minimal de pièces pour obtenir `montant` ? -1 si impossible. (L\'algorithme glouton ne marche pas toujours : [1, 3, 4] pour 6.)',
      hint: ['dp[m] = nombre minimal de pièces pour le montant m.', 'dp[m] = min(dp[m - p] + 1) pour chaque pièce p ≤ m ; dp[0] = 0.'],
      t: [[[[1, 2, 5], 11], 3], [[[2], 3], -1], [[[1], 0], 0], [[[1, 3, 4], 6], 2], [[[5, 10], 3], -1], [[[2, 5, 10, 1], 27], 4]],
      py: R`INF = float("inf")
dp = [0] + [INF] * montant
for m in range(1, montant + 1):
    for p in pieces:
        if p <= m and dp[m - p] + 1 < dp[m]:
            dp[m] = dp[m - p] + 1
return -1 if dp[montant] == INF else dp[montant]`,
      java: R`int[] dp = new int[montant + 1];
Arrays.fill(dp, Integer.MAX_VALUE);
dp[0] = 0;
for (int m = 1; m <= montant; m++)
    for (int p : pieces)
        if (p <= m && dp[m - p] != Integer.MAX_VALUE) dp[m] = Math.min(dp[m], dp[m - p] + 1);
return dp[montant] == Integer.MAX_VALUE ? -1 : dp[montant];`,
      js: R`const dp = new Array(montant + 1).fill(Infinity);
dp[0] = 0;
for (let m = 1; m <= montant; m++)
  for (const p of pieces)
    if (p <= m) dp[m] = Math.min(dp[m], dp[m - p] + 1);
return dp[montant] === Infinity ? -1 : dp[montant];`,
      dart: R`const inf = 1 << 30;
final dp = List.filled(montant + 1, inf);
dp[0] = 0;
for (var m = 1; m <= montant; m++) {
  for (final p in pieces) {
    if (p <= m && dp[m - p] + 1 < dp[m]) dp[m] = dp[m - p] + 1;
  }
}
return dp[montant] >= inf ? -1 : dp[montant];` },

    { id: 'lcs', cat: 'dp', lvl: 3, title: 'Plus longue sous-séquence commune', fn: 'plusLongueSousSequenceCommune', sig: 'a:str, b:str -> int',
      desc: 'Renvoyez la longueur de la plus longue sous-séquence commune (lettres dans le même ordre, pas forcément contiguës). `"abcde"` et `"ace"` → 3.',
      hint: 'dp[i][j] = LCS des i premiers caractères de a et j premiers de b. Si a[i-1] == b[j-1] : dp[i-1][j-1] + 1, sinon max(dp[i-1][j], dp[i][j-1]).',
      t: [[['abcde', 'ace'], 3], [['abc', 'abc'], 3], [['abc', 'def'], 0], [['', ''], 0], [['AGGTAB', 'GXTXAYB'], 4]],
      py: R`dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
return dp[len(a)][len(b)]`,
      java: R`int[][] dp = new int[a.length() + 1][b.length() + 1];
for (int i = 1; i <= a.length(); i++)
    for (int j = 1; j <= b.length(); j++)
        dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
return dp[a.length()][b.length()];`,
      js: R`const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
for (let i = 1; i <= a.length; i++)
  for (let j = 1; j <= b.length; j++)
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
return dp[a.length][b.length];`,
      dart: R`final dp = List.generate(a.length + 1, (_) => List.filled(b.length + 1, 0));
for (var i = 1; i <= a.length; i++) {
  for (var j = 1; j <= b.length; j++) {
    if (a[i - 1] == b[j - 1]) {
      dp[i][j] = dp[i - 1][j - 1] + 1;
    } else {
      dp[i][j] = dp[i - 1][j] > dp[i][j - 1] ? dp[i - 1][j] : dp[i][j - 1];
    }
  }
}
return dp[a.length][b.length];` },

    { id: 'sac', cat: 'dp', lvl: 3, title: 'Sac à dos 0/1', fn: 'sacADos', sig: 'poids:int[], valeurs:int[], capacite:int -> int',
      desc: 'Chaque objet i a un poids et une valeur, et ne peut être pris qu\'une fois. Maximisez la valeur totale sans dépasser la capacité.',
      hint: 'dp[c] = meilleure valeur pour une capacité c. Pour chaque objet, parcourez c **de la capacité max vers le bas** pour ne pas le prendre deux fois.',
      t: [[[[1, 3, 4, 5], [1, 4, 5, 7], 7], 9], [[[10], [5], 5], 0], [[[1, 2, 3], [6, 10, 12], 5], 22], [[[], [], 10], 0]],
      py: R`dp = [0] * (capacite + 1)
for p, v in zip(poids, valeurs):
    for c in range(capacite, p - 1, -1):
        dp[c] = max(dp[c], dp[c - p] + v)
return dp[capacite]`,
      java: R`int[] dp = new int[capacite + 1];
for (int i = 0; i < poids.length; i++)
    for (int c = capacite; c >= poids[i]; c--)
        dp[c] = Math.max(dp[c], dp[c - poids[i]] + valeurs[i]);
return dp[capacite];`,
      js: R`const dp = new Array(capacite + 1).fill(0);
poids.forEach((p, i) => {
  for (let c = capacite; c >= p; c--) dp[c] = Math.max(dp[c], dp[c - p] + valeurs[i]);
});
return dp[capacite];` },

    { id: 'lis', cat: 'dp', lvl: 3, title: 'Plus longue sous-suite croissante', fn: 'plusLongueSousSuiteCroissante', sig: 'nums:int[] -> int',
      desc: 'Longueur de la plus longue sous-suite **strictement** croissante (éléments pas forcément contigus). O(n²) suffit.',
      t: [[[[10, 9, 2, 5, 3, 7, 101, 18]], 4], [[[0, 1, 0, 3, 2, 3]], 4], [[[7, 7, 7]], 1], [[[]], 0], [[[1, 2, 3]], 3]],
      py: R`if not nums:
    return 0
dp = [1] * len(nums)
for i in range(len(nums)):
    for j in range(i):
        if nums[j] < nums[i]:
            dp[i] = max(dp[i], dp[j] + 1)
return max(dp)`,
      java: R`int best = 0;
int[] dp = new int[nums.length];
for (int i = 0; i < nums.length; i++) {
    dp[i] = 1;
    for (int j = 0; j < i; j++) if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    best = Math.max(best, dp[i]);
}
return best;`,
      js: R`const dp = nums.map(() => 1);
for (let i = 0; i < nums.length; i++)
  for (let j = 0; j < i; j++) if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
return nums.length ? Math.max(...dp) : 0;` },

    { id: 'levenshtein', cat: 'dp', lvl: 3, title: 'Distance d\'édition (Levenshtein)', fn: 'distanceEdition', sig: 'a:str, b:str -> int',
      desc: 'Nombre minimal d\'insertions, suppressions ou remplacements d\'un caractère pour transformer `a` en `b`.',
      hint: 'dp[i][j] = min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + (a[i-1] != b[j-1])). Bords : dp[i][0] = i, dp[0][j] = j.',
      t: [[['chat', 'chats'], 1], [['kitten', 'sitting'], 3], [['', ''], 0], [['abc', ''], 3], [['intention', 'execution'], 5]],
      py: R`dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(len(a) + 1):
    dp[i][0] = i
for j in range(len(b) + 1):
    dp[0][j] = j
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        cout = 0 if a[i - 1] == b[j - 1] else 1
        dp[i][j] = min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cout)
return dp[len(a)][len(b)]`,
      java: R`int[][] dp = new int[a.length() + 1][b.length() + 1];
for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
for (int i = 1; i <= a.length(); i++)
    for (int j = 1; j <= b.length(); j++) {
        int cout = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
        dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1), dp[i - 1][j - 1] + cout);
    }
return dp[a.length()][b.length()];`,
      js: R`const dp = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
for (let i = 1; i <= a.length; i++)
  for (let j = 1; j <= b.length; j++)
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
return dp[a.length][b.length];` },

    { id: 'chemins', cat: 'dp', lvl: 2, title: 'Chemins dans une grille', fn: 'cheminsGrille', sig: 'lignes:int, colonnes:int -> long',
      desc: 'On part du coin haut-gauche et on ne peut aller que vers la droite ou vers le bas. Combien de chemins mènent au coin bas-droit ?',
      t: [[[3, 7], 28], [[3, 2], 3], [[1, 1], 1], [[10, 10], 48620], [[2, 2], 2]],
      py: R`dp = [1] * colonnes
for _ in range(1, lignes):
    for j in range(1, colonnes):
        dp[j] += dp[j - 1]
return dp[-1]`,
      java: R`long[] dp = new long[colonnes];
Arrays.fill(dp, 1);
for (int i = 1; i < lignes; i++)
    for (int j = 1; j < colonnes; j++) dp[j] += dp[j - 1];
return dp[colonnes - 1];`,
      js: R`const dp = new Array(colonnes).fill(1);
for (let i = 1; i < lignes; i++)
  for (let j = 1; j < colonnes; j++) dp[j] += dp[j - 1];
return dp[colonnes - 1];` },

    { id: 'voleur', cat: 'dp', lvl: 2, title: 'Le cambrioleur', fn: 'voleurMaisons', sig: 'nums:int[] -> int',
      desc: 'Des maisons alignées contiennent chacune un montant. On ne peut pas cambrioler deux maisons **voisines**. Quel montant maximal ?',
      hint: 'Pour chaque maison : soit on la prend (meilleur jusqu\'à i-2 + nums[i]), soit on la saute (meilleur jusqu\'à i-1).',
      t: [[[[1, 2, 3, 1]], 4], [[[2, 7, 9, 3, 1]], 12], [[[]], 0], [[[5]], 5], [[[2, 1, 1, 2]], 4]],
      py: R`avant, cur = 0, 0
for x in nums:
    avant, cur = cur, max(cur, avant + x)
return cur`,
      java: R`int avant = 0, cur = 0;
for (int x : nums) { int n = Math.max(cur, avant + x); avant = cur; cur = n; }
return cur;`,
      js: R`let avant = 0, cur = 0;
for (const x of nums) [avant, cur] = [cur, Math.max(cur, avant + x)];
return cur;` },
  ]);
})();
