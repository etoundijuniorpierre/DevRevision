/* Modules de logique pour Kotlin, C#, Go, Rust, C, C++ et TypeScript, construits sur les problèmes partagés (core.js, core2.js).
 * Les corrigés natifs de ces langages sont ajoutés ici, problème par problème. Quand un corrigé manque encore,
 * l'exercice reste proposé (option « tous ») et la page de solution montre la même logique dans un autre langage.
 * C : chaînes renvoyées en char* ; tableaux reçus avec leur taille (nom_size) et renvoyés avec *return_size.
 */
(function () {
  const R = String.raw;
  const byId = {};
  RD.coreProblems.forEach((p) => { byId[p.id] = p; });
  const S = (id, sols) => { if (byId[id]) Object.assign(byId[id], sols); };

  // ---------------- core.js : les bases ----------------
  S('max2', {
    kt: R`return if (a > b) a else b`, cs: R`return a > b ? a : b;`, go: R`if a > b {
	return a
}
return b`, rs: R`if a > b { a } else { b }`, c: R`return a > b ? a : b;`, cpp: R`return a > b ? a : b;` });
  S('pair', {
    kt: R`return n % 2 == 0`, cs: R`return n % 2 == 0;`, go: R`return n%2 == 0`, rs: R`n % 2 == 0`, c: R`return n % 2 == 0;`, cpp: R`return n % 2 == 0;` });
  S('abs', {
    kt: R`return if (n < 0) -n else n`, cs: R`return n < 0 ? -n : n;`, go: R`if n < 0 {
	return -n
}
return n`, rs: R`if n < 0 { -n } else { n }`, c: R`return n < 0 ? -n : n;`, cpp: R`return n < 0 ? -n : n;` });
  S('signe', {
    kt: R`return when {
    n > 0 -> "positif"
    n < 0 -> "négatif"
    else -> "nul"
}`,
    cs: R`if (n > 0) return "positif";
if (n < 0) return "négatif";
return "nul";`,
    go: R`if n > 0 {
	return "positif"
}
if n < 0 {
	return "négatif"
}
return "nul"`,
    rs: R`if n > 0 {
    "positif".to_string()
} else if n < 0 {
    "négatif".to_string()
} else {
    "nul".to_string()
}`,
    c: R`if (n > 0) return "positif";
if (n < 0) return "négatif";
return "nul";`,
    cpp: R`if (n > 0) return "positif";
if (n < 0) return "négatif";
return "nul";` });
  S('somme-n', {
    kt: R`var total = 0
for (i in 1..n) total += i
return total`,
    cs: R`int total = 0;
for (int i = 1; i <= n; i++) total += i;
return total;`,
    go: R`total := 0
for i := 1; i <= n; i++ {
	total += i
}
return total`,
    rs: R`let mut total = 0;
for i in 1..=n {
    total += i;
}
total`,
    c: R`int total = 0;
for (int i = 1; i <= n; i++) total += i;
return total;`,
    cpp: R`int total = 0;
for (int i = 1; i <= n; i++) total += i;
return total;` });
  S('fact', {
    kt: R`var r = 1L
for (i in 2..n) r *= i
return r`,
    cs: R`long r = 1;
for (int i = 2; i <= n; i++) r *= i;
return r;`,
    go: R`var r int64 = 1
for i := 2; i <= n; i++ {
	r *= int64(i)
}
return r`,
    rs: R`let mut r: i64 = 1;
for i in 2..=n as i64 {
    r *= i;
}
r`,
    c: R`long long r = 1;
for (int i = 2; i <= n; i++) r *= i;
return r;`,
    cpp: R`long long r = 1;
for (int i = 2; i <= n; i++) r *= i;
return r;` });
  S('bissextile', {
    kt: R`return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0`,
    cs: R`return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;`,
    go: R`return (annee%4 == 0 && annee%100 != 0) || annee%400 == 0`,
    rs: R`(annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0`,
    c: R`return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;`,
    cpp: R`return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;` });
  S('premier', {
    kt: R`if (n < 2) return false
var d = 2
while (d * d <= n) {
    if (n % d == 0) return false
    d++
}
return true`,
    cs: R`if (n < 2) return false;
for (int d = 2; d * d <= n; d++) if (n % d == 0) return false;
return true;`,
    go: R`if n < 2 {
	return false
}
for d := 2; d*d <= n; d++ {
	if n%d == 0 {
		return false
	}
}
return true`,
    rs: R`if n < 2 {
    return false;
}
let mut d = 2;
while d * d <= n {
    if n % d == 0 {
        return false;
    }
    d += 1;
}
true`,
    c: R`if (n < 2) return false;
for (int d = 2; d * d <= n; d++) if (n % d == 0) return false;
return true;`,
    cpp: R`if (n < 2) return false;
for (int d = 2; d * d <= n; d++) if (n % d == 0) return false;
return true;` });
  S('pgcd', {
    kt: R`var x = a
var y = b
while (y != 0) {
    val t = x % y
    x = y
    y = t
}
return x`,
    cs: R`while (b != 0) { int t = a % b; a = b; b = t; }
return a;`,
    go: R`for b != 0 {
	a, b = b, a%b
}
return a`,
    rs: R`let (mut x, mut y) = (a, b);
while y != 0 {
    let t = x % y;
    x = y;
    y = t;
}
x`,
    c: R`while (b != 0) { int t = a % b; a = b; b = t; }
return a;`,
    cpp: R`while (b != 0) { int t = a % b; a = b; b = t; }
return a;` });
  S('fibo', {
    kt: R`var a = 0L
var b = 1L
repeat(n) {
    val t = a + b
    a = b
    b = t
}
return a`,
    cs: R`long a = 0, b = 1;
for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
return a;`,
    go: R`var a, b int64 = 0, 1
for i := 0; i < n; i++ {
	a, b = b, a+b
}
return a`,
    rs: R`let (mut a, mut b): (i64, i64) = (0, 1);
for _ in 0..n {
    let t = a + b;
    a = b;
    b = t;
}
a`,
    c: R`long long a = 0, b = 1;
for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
return a;`,
    cpp: R`long long a = 0, b = 1;
for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
return a;` });
  S('somme-tab', {
    kt: R`var total = 0
for (x in nums) total += x
return total`,
    cs: R`int total = 0;
foreach (int x in nums) total += x;
return total;`,
    go: R`total := 0
for _, x := range nums {
	total += x
}
return total`,
    rs: R`let mut total = 0;
for &x in nums {
    total += x;
}
total`,
    c: R`int total = 0;
for (int i = 0; i < nums_size; i++) total += nums[i];
return total;`,
    cpp: R`int total = 0;
for (int x : nums) total += x;
return total;` });
  S('maximum', {
    kt: R`var m = nums[0]
for (x in nums) if (x > m) m = x
return m`,
    cs: R`int m = nums[0];
foreach (int x in nums) if (x > m) m = x;
return m;`,
    go: R`m := nums[0]
for _, x := range nums {
	if x > m {
		m = x
	}
}
return m`,
    rs: R`let mut m = nums[0];
for &x in nums {
    if x > m {
        m = x;
    }
}
m`,
    c: R`int m = nums[0];
for (int i = 1; i < nums_size; i++) if (nums[i] > m) m = nums[i];
return m;`,
    cpp: R`int m = nums[0];
for (int x : nums) if (x > m) m = x;
return m;` });

  // ---------------- core2.js : conditions ----------------
  S('c-age', {
    kt: R`return when {
    age < 12 -> "enfant"
    age < 18 -> "ado"
    age < 65 -> "adulte"
    else -> "senior"
}`,
    cs: R`if (age < 12) return "enfant";
if (age < 18) return "ado";
if (age < 65) return "adulte";
return "senior";`,
    go: R`if age < 12 {
	return "enfant"
}
if age < 18 {
	return "ado"
}
if age < 65 {
	return "adulte"
}
return "senior"`,
    rs: R`let s = if age < 12 {
    "enfant"
} else if age < 18 {
    "ado"
} else if age < 65 {
    "adulte"
} else {
    "senior"
};
s.to_string()`,
    c: R`if (age < 12) return "enfant";
if (age < 18) return "ado";
if (age < 65) return "adulte";
return "senior";`,
    cpp: R`if (age < 12) return "enfant";
if (age < 18) return "ado";
if (age < 65) return "adulte";
return "senior";` });
  S('c-max3', {
    kt: R`var m = a
if (b > m) m = b
if (c > m) m = c
return m`,
    cs: R`int m = a;
if (b > m) m = b;
if (c > m) m = c;
return m;`,
    go: R`m := a
if b > m {
	m = b
}
if c > m {
	m = c
}
return m`,
    rs: R`let mut m = a;
if b > m {
    m = b;
}
if c > m {
    m = c;
}
m`,
    c: R`int m = a;
if (b > m) m = b;
if (c > m) m = c;
return m;`,
    cpp: R`int m = a;
if (b > m) m = b;
if (c > m) m = c;
return m;` });
  S('c-cinema', {
    kt: R`return when {
    age < 4 -> 0.0
    age >= 65 -> 7.5
    age < 18 || etudiant -> 6.5
    else -> 10.0
}`,
    cs: R`if (age < 4) return 0;
if (age >= 65) return 7.5;
if (age < 18 || etudiant) return 6.5;
return 10;`,
    go: R`if age < 4 {
	return 0
}
if age >= 65 {
	return 7.5
}
if age < 18 || etudiant {
	return 6.5
}
return 10`,
    rs: R`if age < 4 {
    0.0
} else if age >= 65 {
    7.5
} else if age < 18 || etudiant {
    6.5
} else {
    10.0
}`,
    c: R`if (age < 4) return 0;
if (age >= 65) return 7.5;
if (age < 18 || etudiant) return 6.5;
return 10;`,
    cpp: R`if (age < 4) return 0;
if (age >= 65) return 7.5;
if (age < 18 || etudiant) return 6.5;
return 10;` });
  S('c-imc', {
    kt: R`val imc = poids / (taille * taille)
return when {
    imc < 18.5 -> "maigreur"
    imc < 25 -> "normal"
    imc < 30 -> "surpoids"
    else -> "obésité"
}`,
    cs: R`double imc = poids / (taille * taille);
if (imc < 18.5) return "maigreur";
if (imc < 25) return "normal";
if (imc < 30) return "surpoids";
return "obésité";`,
    go: R`imc := poids / (taille * taille)
switch {
case imc < 18.5:
	return "maigreur"
case imc < 25:
	return "normal"
case imc < 30:
	return "surpoids"
default:
	return "obésité"
}`,
    rs: R`let imc = poids / (taille * taille);
let s = if imc < 18.5 {
    "maigreur"
} else if imc < 25.0 {
    "normal"
} else if imc < 30.0 {
    "surpoids"
} else {
    "obésité"
};
s.to_string()`,
    c: R`double imc = poids / (taille * taille);
if (imc < 18.5) return "maigreur";
if (imc < 25) return "normal";
if (imc < 30) return "surpoids";
return "obésité";`,
    cpp: R`double imc = poids / (taille * taille);
if (imc < 18.5) return "maigreur";
if (imc < 25) return "normal";
if (imc < 30) return "surpoids";
return "obésité";` });
  S('c-saison', {
    kt: R`return when (mois) {
    12, 1, 2 -> "hiver"
    in 3..5 -> "printemps"
    in 6..8 -> "été"
    in 9..11 -> "automne"
    else -> "invalide"
}`,
    cs: R`return mois switch
{
    12 or 1 or 2 => "hiver",
    >= 3 and <= 5 => "printemps",
    >= 6 and <= 8 => "été",
    >= 9 and <= 11 => "automne",
    _ => "invalide"
};`,
    go: R`switch mois {
case 12, 1, 2:
	return "hiver"
case 3, 4, 5:
	return "printemps"
case 6, 7, 8:
	return "été"
case 9, 10, 11:
	return "automne"
default:
	return "invalide"
}`,
    rs: R`let s = match mois {
    12 | 1 | 2 => "hiver",
    3..=5 => "printemps",
    6..=8 => "été",
    9..=11 => "automne",
    _ => "invalide",
};
s.to_string()`,
    c: R`switch (mois) {
    case 12: case 1: case 2: return "hiver";
    case 3: case 4: case 5: return "printemps";
    case 6: case 7: case 8: return "été";
    case 9: case 10: case 11: return "automne";
    default: return "invalide";
}`,
    cpp: R`switch (mois) {
    case 12: case 1: case 2: return "hiver";
    case 3: case 4: case 5: return "printemps";
    case 6: case 7: case 8: return "été";
    case 9: case 10: case 11: return "automne";
    default: return "invalide";
}` });
  S('c-jours-mois', {
    kt: R`return when (mois) {
    2 -> if ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) 29 else 28
    4, 6, 9, 11 -> 30
    else -> 31
}`,
    cs: R`if (mois == 2) return (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0 ? 29 : 28;
if (mois == 4 || mois == 6 || mois == 9 || mois == 11) return 30;
return 31;`,
    go: R`switch mois {
case 2:
	if (annee%4 == 0 && annee%100 != 0) || annee%400 == 0 {
		return 29
	}
	return 28
case 4, 6, 9, 11:
	return 30
default:
	return 31
}`,
    rs: R`match mois {
    2 => {
        if (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0 { 29 } else { 28 }
    }
    4 | 6 | 9 | 11 => 30,
    _ => 31,
}`,
    c: R`if (mois == 2) return ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) ? 29 : 28;
if (mois == 4 || mois == 6 || mois == 9 || mois == 11) return 30;
return 31;`,
    cpp: R`if (mois == 2) return ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) ? 29 : 28;
if (mois == 4 || mois == 6 || mois == 9 || mois == 11) return 30;
return 31;` });
  S('c-feu', {
    kt: R`return when (couleur) {
    "vert" -> "orange"
    "orange" -> "rouge"
    "rouge" -> "vert"
    else -> "inconnu"
}`,
    cs: R`return couleur switch
{
    "vert" => "orange",
    "orange" => "rouge",
    "rouge" => "vert",
    _ => "inconnu"
};`,
    go: R`switch couleur {
case "vert":
	return "orange"
case "orange":
	return "rouge"
case "rouge":
	return "vert"
}
return "inconnu"`,
    rs: R`let s = match couleur {
    "vert" => "orange",
    "orange" => "rouge",
    "rouge" => "vert",
    _ => "inconnu",
};
s.to_string()`,
    c: R`/* en C, switch ne marche pas sur les chaînes : on compare avec strcmp */
if (strcmp(couleur, "vert") == 0) return "orange";
if (strcmp(couleur, "orange") == 0) return "rouge";
if (strcmp(couleur, "rouge") == 0) return "vert";
return "inconnu";`,
    cpp: R`if (couleur == "vert") return "orange";
if (couleur == "orange") return "rouge";
if (couleur == "rouge") return "vert";
return "inconnu";` });
  S('c-chifoumi', {
    kt: R`if (a == b) return 0
val bat = mapOf("pierre" to "ciseaux", "ciseaux" to "feuille", "feuille" to "pierre")
return if (bat[a] == b) 1 else -1`,
    cs: R`if (a == b) return 0;
var bat = new Dictionary<string, string> { ["pierre"] = "ciseaux", ["ciseaux"] = "feuille", ["feuille"] = "pierre" };
return bat[a] == b ? 1 : -1;`,
    go: R`if a == b {
	return 0
}
bat := map[string]string{"pierre": "ciseaux", "ciseaux": "feuille", "feuille": "pierre"}
if bat[a] == b {
	return 1
}
return -1`,
    rs: R`if a == b {
    return 0;
}
let gagne = matches!((a, b), ("pierre", "ciseaux") | ("ciseaux", "feuille") | ("feuille", "pierre"));
if gagne { 1 } else { -1 }`,
    c: R`if (strcmp(a, b) == 0) return 0;
bool gagne = (strcmp(a, "pierre") == 0 && strcmp(b, "ciseaux") == 0)
          || (strcmp(a, "ciseaux") == 0 && strcmp(b, "feuille") == 0)
          || (strcmp(a, "feuille") == 0 && strcmp(b, "pierre") == 0);
return gagne ? 1 : -1;`,
    cpp: R`if (a == b) return 0;
map<string, string> bat = {{"pierre", "ciseaux"}, {"ciseaux", "feuille"}, {"feuille", "pierre"}};
return bat[a] == b ? 1 : -1;` });
  S('c-date', {
    kt: R`if (mois !in 1..12 || jour < 1) return false
val maxi = when (mois) {
    2 -> if ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) 29 else 28
    4, 6, 9, 11 -> 30
    else -> 31
}
return jour <= maxi`,
    cs: R`if (mois < 1 || mois > 12 || jour < 1) return false;
int maxi = mois == 2 ? ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0 ? 29 : 28)
         : (mois == 4 || mois == 6 || mois == 9 || mois == 11) ? 30 : 31;
return jour <= maxi;`,
    go: R`if mois < 1 || mois > 12 || jour < 1 {
	return false
}
maxi := 31
if mois == 2 {
	maxi = 28
	if (annee%4 == 0 && annee%100 != 0) || annee%400 == 0 {
		maxi = 29
	}
} else if mois == 4 || mois == 6 || mois == 9 || mois == 11 {
	maxi = 30
}
return jour <= maxi`,
    rs: R`if !(1..=12).contains(&mois) || jour < 1 {
    return false;
}
let maxi = match mois {
    2 => if (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0 { 29 } else { 28 },
    4 | 6 | 9 | 11 => 30,
    _ => 31,
};
jour <= maxi`,
    c: R`if (mois < 1 || mois > 12 || jour < 1) return false;
int maxi = 31;
if (mois == 2) maxi = ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) ? 29 : 28;
else if (mois == 4 || mois == 6 || mois == 9 || mois == 11) maxi = 30;
return jour <= maxi;`,
    cpp: R`if (mois < 1 || mois > 12 || jour < 1) return false;
int maxi = 31;
if (mois == 2) maxi = ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) ? 29 : 28;
else if (mois == 4 || mois == 6 || mois == 9 || mois == 11) maxi = 30;
return jour <= maxi;` });
  S('c-equation', {
    kt: R`val delta = b * b - 4 * a * c
return when {
    delta > 0 -> 2
    delta == 0 -> 1
    else -> 0
}`,
    cs: R`int delta = b * b - 4 * a * c;
return delta > 0 ? 2 : delta == 0 ? 1 : 0;`,
    go: R`delta := b*b - 4*a*c
if delta > 0 {
	return 2
}
if delta == 0 {
	return 1
}
return 0`,
    rs: R`let delta = b * b - 4 * a * c;
if delta > 0 { 2 } else if delta == 0 { 1 } else { 0 }`,
    c: R`int delta = b * b - 4 * a * c;
if (delta > 0) return 2;
if (delta == 0) return 1;
return 0;`,
    cpp: R`int delta = b * b - 4 * a * c;
if (delta > 0) return 2;
if (delta == 0) return 1;
return 0;` });
  S('c-remise', {
    kt: R`return when {
    total >= 100 -> total * 0.9
    total >= 50 -> total * 0.95
    else -> total
}`,
    cs: R`if (total >= 100) return total * 0.9;
if (total >= 50) return total * 0.95;
return total;`,
    go: R`if total >= 100 {
	return total * 0.9
}
if total >= 50 {
	return total * 0.95
}
return total`,
    rs: R`if total >= 100.0 {
    total * 0.9
} else if total >= 50.0 {
    total * 0.95
} else {
    total
}`,
    c: R`if (total >= 100) return total * 0.9;
if (total >= 50) return total * 0.95;
return total;`,
    cpp: R`if (total >= 100) return total * 0.9;
if (total >= 50) return total * 0.95;
return total;` });
  S('c-lettre', {
    kt: R`return when {
    note >= 90 -> "A"
    note >= 80 -> "B"
    note >= 70 -> "C"
    note >= 60 -> "D"
    else -> "F"
}`,
    cs: R`return note switch
{
    >= 90 => "A",
    >= 80 => "B",
    >= 70 => "C",
    >= 60 => "D",
    _ => "F"
};`,
    go: R`switch {
case note >= 90:
	return "A"
case note >= 80:
	return "B"
case note >= 70:
	return "C"
case note >= 60:
	return "D"
}
return "F"`,
    rs: R`let s = if note >= 90 {
    "A"
} else if note >= 80 {
    "B"
} else if note >= 70 {
    "C"
} else if note >= 60 {
    "D"
} else {
    "F"
};
s.to_string()`,
    c: R`if (note >= 90) return "A";
if (note >= 80) return "B";
if (note >= 70) return "C";
if (note >= 60) return "D";
return "F";`,
    cpp: R`if (note >= 90) return "A";
if (note >= 80) return "B";
if (note >= 70) return "C";
if (note >= 60) return "D";
return "F";` });
  S('c-intervalle', {
    kt: R`return x in minOf(a, b)..maxOf(a, b)`,
    cs: R`return x >= Math.Min(a, b) && x <= Math.Max(a, b);`,
    go: R`bas, haut := a, b
if a > b {
	bas, haut = b, a
}
return x >= bas && x <= haut`,
    rs: R`(a.min(b)..=a.max(b)).contains(&x)`,
    c: R`int bas = a < b ? a : b, haut = a < b ? b : a;
return x >= bas && x <= haut;`,
    cpp: R`return x >= min(a, b) && x <= max(a, b);` });
  S('c-mdp', {
    kt: R`if (mdp.length < 8) return "faible"
val n = listOf(mdp.any { it.isLowerCase() }, mdp.any { it.isUpperCase() },
               mdp.any { it.isDigit() }, mdp.any { !it.isLetterOrDigit() }).count { it }
return when (n) {
    4 -> "fort"
    3 -> "moyen"
    else -> "faible"
}`,
    cs: R`if (mdp.Length < 8) return "faible";
int n = (mdp.Any(char.IsLower) ? 1 : 0) + (mdp.Any(char.IsUpper) ? 1 : 0)
      + (mdp.Any(char.IsDigit) ? 1 : 0) + (mdp.Any(c => !char.IsLetterOrDigit(c)) ? 1 : 0);
return n == 4 ? "fort" : n == 3 ? "moyen" : "faible";`,
    go: R`if len(mdp) < 8 {
	return "faible"
}
minus, majus, chiffre, autre := 0, 0, 0, 0
for _, c := range mdp {
	switch {
	case unicode.IsLower(c):
		minus = 1
	case unicode.IsUpper(c):
		majus = 1
	case unicode.IsDigit(c):
		chiffre = 1
	default:
		autre = 1
	}
}
n := minus + majus + chiffre + autre
if n == 4 {
	return "fort"
}
if n == 3 {
	return "moyen"
}
return "faible"`,
    rs: R`if mdp.chars().count() < 8 {
    return "faible".to_string();
}
let n = [
    mdp.chars().any(|c| c.is_lowercase()),
    mdp.chars().any(|c| c.is_uppercase()),
    mdp.chars().any(|c| c.is_ascii_digit()),
    mdp.chars().any(|c| !c.is_alphanumeric()),
]
.iter()
.filter(|&&b| b)
.count();
let s = match n {
    4 => "fort",
    3 => "moyen",
    _ => "faible",
};
s.to_string()`,
    c: R`if (strlen(mdp) < 8) return "faible";
int minus = 0, majus = 0, chiffre = 0, autre = 0;
for (int i = 0; mdp[i]; i++) {
    unsigned char c = (unsigned char) mdp[i];
    if (islower(c)) minus = 1;
    else if (isupper(c)) majus = 1;
    else if (isdigit(c)) chiffre = 1;
    else autre = 1;
}
int n = minus + majus + chiffre + autre;
if (n == 4) return "fort";
return n == 3 ? "moyen" : "faible";`,
    cpp: R`if (mdp.size() < 8) return "faible";
bool minus = false, majus = false, chiffre = false, autre = false;
for (unsigned char c : mdp) {
    if (islower(c)) minus = true;
    else if (isupper(c)) majus = true;
    else if (isdigit(c)) chiffre = true;
    else autre = true;
}
int n = minus + majus + chiffre + autre;
if (n == 4) return "fort";
return n == 3 ? "moyen" : "faible";` });
  S('c-heure', {
    kt: R`return h in 0..23 && m in 0..59`, cs: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59;`,
    go: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59`, rs: R`(0..=23).contains(&h) && (0..=59).contains(&m)`,
    c: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59;`, cpp: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59;` });
  S('c-tri3', {
    kt: R`var x = a; var y = b; var z = c
if (x > y) { val t = x; x = y; y = t }
if (y > z) { val t = y; y = z; z = t }
if (x > y) { val t = x; x = y; y = t }
return listOf(x, y, z)`,
    cs: R`if (a > b) (a, b) = (b, a);
if (b > c) (b, c) = (c, b);
if (a > b) (a, b) = (b, a);
return new[] { a, b, c };`,
    go: R`if a > b {
	a, b = b, a
}
if b > c {
	b, c = c, b
}
if a > b {
	a, b = b, a
}
return []int{a, b, c}`,
    rs: R`let (mut x, mut y, mut z) = (a, b, c);
if x > y { std::mem::swap(&mut x, &mut y); }
if y > z { std::mem::swap(&mut y, &mut z); }
if x > y { std::mem::swap(&mut x, &mut y); }
vec![x, y, z]`,
    c: R`int t;
if (a > b) { t = a; a = b; b = t; }
if (b > c) { t = b; b = c; c = t; }
if (a > b) { t = a; a = b; b = t; }
int *res = malloc(3 * sizeof(int));
res[0] = a; res[1] = b; res[2] = c;
*return_size = 3;
return res;`,
    cpp: R`if (a > b) swap(a, b);
if (b > c) swap(b, c);
if (a > b) swap(a, b);
return {a, b, c};` });

  // ---------------- core2.js : boucles ----------------
  S('b-rebours', {
    kt: R`return (n downTo 0).toList()`,
    cs: R`var res = new int[n + 1];
for (int i = 0; i <= n; i++) res[i] = n - i;
return res;`,
    go: R`res := []int{}
for i := n; i >= 0; i-- {
	res = append(res, i)
}
return res`,
    rs: R`(0..=n).rev().collect()`,
    c: R`int *res = malloc((n + 1) * sizeof(int));
for (int i = 0; i <= n; i++) res[i] = n - i;
*return_size = n + 1;
return res;`,
    cpp: R`vector<int> res;
for (int i = n; i >= 0; i--) res.push_back(i);
return res;` });
  S('b-somme-pairs', {
    kt: R`var total = 0
for (i in 0..n step 2) total += i
return total`,
    cs: R`int total = 0;
for (int i = 0; i <= n; i += 2) total += i;
return total;`,
    go: R`total := 0
for i := 0; i <= n; i += 2 {
	total += i
}
return total`,
    rs: R`(0..=n).step_by(2).sum()`,
    c: R`int total = 0;
for (int i = 0; i <= n; i += 2) total += i;
return total;`,
    cpp: R`int total = 0;
for (int i = 0; i <= n; i += 2) total += i;
return total;` });
  S('b-multiples', {
    kt: R`return (1..k).map { n * it }`,
    cs: R`var res = new int[k];
for (int i = 1; i <= k; i++) res[i - 1] = n * i;
return res;`,
    go: R`res := []int{}
for i := 1; i <= k; i++ {
	res = append(res, n*i)
}
return res`,
    rs: R`(1..=k).map(|i| n * i).collect()`,
    c: R`int *res = malloc((k > 0 ? k : 1) * sizeof(int));
for (int i = 1; i <= k; i++) res[i - 1] = n * i;
*return_size = k;
return res;`,
    cpp: R`vector<int> res;
for (int i = 1; i <= k; i++) res.push_back(n * i);
return res;` });
  S('b-produit-chiffres', {
    kt: R`if (n == 0) return 0
var x = n
var p = 1
while (x > 0) { p *= x % 10; x /= 10 }
return p`,
    cs: R`if (n == 0) return 0;
int p = 1;
while (n > 0) { p *= n % 10; n /= 10; }
return p;`,
    go: R`if n == 0 {
	return 0
}
p := 1
for n > 0 {
	p *= n % 10
	n /= 10
}
return p`,
    rs: R`if n == 0 {
    return 0;
}
let (mut x, mut p) = (n, 1);
while x > 0 {
    p *= x % 10;
    x /= 10;
}
p`,
    c: R`if (n == 0) return 0;
int p = 1;
while (n > 0) { p *= n % 10; n /= 10; }
return p;`,
    cpp: R`if (n == 0) return 0;
int p = 1;
while (n > 0) { p *= n % 10; n /= 10; }
return p;` });
  S('b-collatz', {
    kt: R`var x = n
var etapes = 0
while (x != 1) {
    x = if (x % 2 == 0) x / 2 else 3 * x + 1
    etapes++
}
return etapes`,
    cs: R`int etapes = 0;
while (n != 1) { n = n % 2 == 0 ? n / 2 : 3 * n + 1; etapes++; }
return etapes;`,
    go: R`etapes := 0
for n != 1 {
	if n%2 == 0 {
		n /= 2
	} else {
		n = 3*n + 1
	}
	etapes++
}
return etapes`,
    rs: R`let (mut x, mut etapes) = (n, 0);
while x != 1 {
    x = if x % 2 == 0 { x / 2 } else { 3 * x + 1 };
    etapes += 1;
}
etapes`,
    c: R`int etapes = 0;
while (n != 1) { n = n % 2 == 0 ? n / 2 : 3 * n + 1; etapes++; }
return etapes;`,
    cpp: R`int etapes = 0;
while (n != 1) { n = n % 2 == 0 ? n / 2 : 3 * n + 1; etapes++; }
return etapes;` });
  S('b-premiers', {
    kt: R`return (2..n).filter { k -> (2..k).takeWhile { it * it <= k }.none { k % it == 0 } }`,
    cs: R`var res = new List<int>();
for (int k = 2; k <= n; k++)
{
    bool estPremier = true;
    for (int d = 2; d * d <= k; d++) if (k % d == 0) { estPremier = false; break; }
    if (estPremier) res.Add(k);
}
return res.ToArray();`,
    go: R`res := []int{}
for k := 2; k <= n; k++ {
	estPremier := true
	for d := 2; d*d <= k; d++ {
		if k%d == 0 {
			estPremier = false
			break
		}
	}
	if estPremier {
		res = append(res, k)
	}
}
return res`,
    rs: R`(2..=n).filter(|&k| (2..).take_while(|d| d * d <= k).all(|d| k % d != 0)).collect()`,
    c: R`int *res = malloc((n > 1 ? n : 1) * sizeof(int));
int m = 0;
for (int k = 2; k <= n; k++) {
    bool est_premier = true;
    for (int d = 2; d * d <= k; d++) if (k % d == 0) { est_premier = false; break; }
    if (est_premier) res[m++] = k;
}
*return_size = m;
return res;`,
    cpp: R`vector<int> res;
for (int k = 2; k <= n; k++) {
    bool estPremier = true;
    for (int d = 2; d * d <= k; d++) if (k % d == 0) { estPremier = false; break; }
    if (estPremier) res.push_back(k);
}
return res;` });
  S('b-carres', {
    kt: R`return (1..n).sumOf { it * it }`,
    cs: R`int s = 0;
for (int i = 1; i <= n; i++) s += i * i;
return s;`,
    go: R`s := 0
for i := 1; i <= n; i++ {
	s += i * i
}
return s`,
    rs: R`(1..=n).map(|i| i * i).sum()`,
    c: R`int s = 0;
for (int i = 1; i <= n; i++) s += i * i;
return s;`,
    cpp: R`int s = 0;
for (int i = 1; i <= n; i++) s += i * i;
return s;` });
  S('b-triangle', {
    kt: R`return (1..n).map { "*".repeat(it) }`,
    cs: R`var res = new string[n];
for (int i = 1; i <= n; i++) res[i - 1] = new string('*', i);
return res;`,
    go: R`res := []string{}
for i := 1; i <= n; i++ {
	res = append(res, strings.Repeat("*", i))
}
return res`,
    rs: R`(1..=n).map(|i| "*".repeat(i as usize)).collect()`,
    c: R`char **res = malloc((n > 0 ? n : 1) * sizeof(char *));
for (int i = 1; i <= n; i++) {
    res[i - 1] = malloc(i + 1);
    memset(res[i - 1], '*', i);
    res[i - 1][i] = '\0';
}
*return_size = n;
return res;`,
    cpp: R`vector<string> res;
for (int i = 1; i <= n; i++) res.push_back(string(i, '*'));
return res;` });
  S('b-pyramide', {
    kt: R`return (1..n).map { i -> " ".repeat(n - i) + "*".repeat(2 * i - 1) }`,
    cs: R`var res = new string[n];
for (int i = 1; i <= n; i++) res[i - 1] = new string(' ', n - i) + new string('*', 2 * i - 1);
return res;`,
    go: R`res := []string{}
for i := 1; i <= n; i++ {
	res = append(res, strings.Repeat(" ", n-i)+strings.Repeat("*", 2*i-1))
}
return res`,
    rs: R`(1..=n)
    .map(|i| " ".repeat((n - i) as usize) + &"*".repeat((2 * i - 1) as usize))
    .collect()`,
    c: R`char **res = malloc((n > 0 ? n : 1) * sizeof(char *));
for (int i = 1; i <= n; i++) {
    int esp = n - i, et = 2 * i - 1;
    char *l = malloc(esp + et + 1);
    memset(l, ' ', esp);
    memset(l + esp, '*', et);
    l[esp + et] = '\0';
    res[i - 1] = l;
}
*return_size = n;
return res;`,
    cpp: R`vector<string> res;
for (int i = 1; i <= n; i++) res.push_back(string(n - i, ' ') + string(2 * i - 1, '*'));
return res;` });
  S('b-damier', {
    kt: R`return (0 until n).map { r -> (0 until n).joinToString("") { c -> if ((r + c) % 2 == 0) "#" else "." } }`,
    cs: R`var res = new string[n];
for (int r = 0; r < n; r++)
{
    var sb = new StringBuilder();
    for (int c = 0; c < n; c++) sb.Append((r + c) % 2 == 0 ? '#' : '.');
    res[r] = sb.ToString();
}
return res;`,
    go: R`res := []string{}
for r := 0; r < n; r++ {
	var sb strings.Builder
	for c := 0; c < n; c++ {
		if (r+c)%2 == 0 {
			sb.WriteByte('#')
		} else {
			sb.WriteByte('.')
		}
	}
	res = append(res, sb.String())
}
return res`,
    rs: R`(0..n)
    .map(|r| (0..n).map(|c| if (r + c) % 2 == 0 { '#' } else { '.' }).collect::<String>())
    .collect()`,
    c: R`char **res = malloc((n > 0 ? n : 1) * sizeof(char *));
for (int r = 0; r < n; r++) {
    res[r] = malloc(n + 1);
    for (int c = 0; c < n; c++) res[r][c] = (r + c) % 2 == 0 ? '#' : '.';
    res[r][n] = '\0';
}
*return_size = n;
return res;`,
    cpp: R`vector<string> res;
for (int r = 0; r < n; r++) {
    string l;
    for (int c = 0; c < n; c++) l += (r + c) % 2 == 0 ? '#' : '.';
    res.push_back(l);
}
return res;` });
  S('b-armstrong', {
    kt: R`val s = n.toString()
return s.sumOf { Math.pow((it - '0').toDouble(), s.length.toDouble()).toInt() } == n`,
    cs: R`string s = n.ToString();
int total = 0;
foreach (char c in s) total += (int)Math.Pow(c - '0', s.Length);
return total == n;`,
    go: R`s := strconv.Itoa(n)
total := 0
for _, c := range s {
	p := 1
	for i := 0; i < len(s); i++ {
		p *= int(c - '0')
	}
	total += p
}
return total == n`,
    rs: R`let s = n.to_string();
let k = s.len() as u32;
let total: i32 = s.chars().map(|c| (c.to_digit(10).unwrap() as i32).pow(k)).sum();
total == n`,
    c: R`int k = 0, x = n, total = 0;
do { k++; x /= 10; } while (x > 0);
for (x = n; x > 0; x /= 10) {
    int p = 1;
    for (int i = 0; i < k; i++) p *= x % 10;
    total += p;
}
return total == n;`,
    cpp: R`string s = to_string(n);
int total = 0;
for (char c : s) {
    int p = 1;
    for (size_t i = 0; i < s.size(); i++) p *= c - '0';
    total += p;
}
return total == n;` });
  S('b-chiffre-max', {
    kt: R`var x = n
var m = 0
while (x > 0) { m = maxOf(m, x % 10); x /= 10 }
return m`,
    cs: R`int m = 0;
while (n > 0) { m = Math.Max(m, n % 10); n /= 10; }
return m;`,
    go: R`m := 0
for n > 0 {
	if n%10 > m {
		m = n % 10
	}
	n /= 10
}
return m`,
    rs: R`let (mut x, mut m) = (n, 0);
while x > 0 {
    m = m.max(x % 10);
    x /= 10;
}
m`,
    c: R`int m = 0;
while (n > 0) { if (n % 10 > m) m = n % 10; n /= 10; }
return m;`,
    cpp: R`int m = 0;
while (n > 0) { m = max(m, n % 10); n /= 10; }
return m;` });
  S('b-epargne', {
    kt: R`var capital = 100.0
var annees = 0
while (capital < 200) { capital *= 1 + taux / 100; annees++ }
return annees`,
    cs: R`double capital = 100;
int annees = 0;
while (capital < 200) { capital *= 1 + taux / 100; annees++; }
return annees;`,
    go: R`capital, annees := 100.0, 0
for capital < 200 {
	capital *= 1 + taux/100
	annees++
}
return annees`,
    rs: R`let (mut capital, mut annees) = (100.0, 0);
while capital < 200.0 {
    capital *= 1.0 + taux / 100.0;
    annees += 1;
}
annees`,
    c: R`double capital = 100;
int annees = 0;
while (capital < 200) { capital *= 1 + taux / 100; annees++; }
return annees;`,
    cpp: R`double capital = 100;
int annees = 0;
while (capital < 200) { capital *= 1 + taux / 100; annees++; }
return annees;` });
  S('b-suite', {
    kt: R`var u = 1L
repeat(n) { u = 2 * u + 1 }
return u`,
    cs: R`long u = 1;
for (int i = 0; i < n; i++) u = 2 * u + 1;
return u;`,
    go: R`var u int64 = 1
for i := 0; i < n; i++ {
	u = 2*u + 1
}
return u`,
    rs: R`let mut u: i64 = 1;
for _ in 0..n {
    u = 2 * u + 1;
}
u`,
    c: R`long long u = 1;
for (int i = 0; i < n; i++) u = 2 * u + 1;
return u;`,
    cpp: R`long long u = 1;
for (int i = 0; i < n; i++) u = 2 * u + 1;
return u;` });

  // ---------------- core2.js : fonctions ----------------
  S('f-cercle', {
    kt: R`return Math.PI * r * r`, cs: R`return Math.PI * r * r;`, go: R`return math.Pi * r * r`,
    rs: R`std::f64::consts::PI * r * r`, c: R`return acos(-1.0) * r * r;   /* acos(-1) = π, portable */`, cpp: R`return acos(-1.0) * r * r;` });
  S('f-distance', {
    kt: R`return Math.hypot(x2 - x1, y2 - y1)`, cs: R`return Math.Sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));`,
    go: R`return math.Hypot(x2-x1, y2-y1)`, rs: R`(x2 - x1).hypot(y2 - y1)`,
    c: R`return sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));`, cpp: R`return hypot(x2 - x1, y2 - y1);` });
  S('f-ttc', {
    kt: R`return ht * (1 + taux / 100)`, cs: R`return ht * (1 + taux / 100);`, go: R`return ht * (1 + taux/100)`,
    rs: R`ht * (1.0 + taux / 100.0)`, c: R`return ht * (1 + taux / 100);`, cpp: R`return ht * (1 + taux / 100);` });
  S('f-voyelle', {
    kt: R`return c.lowercase() in listOf("a", "e", "i", "o", "u", "y")`,
    cs: R`return "aeiouy".Contains(char.ToLower(c[0]));`,
    go: R`return strings.Contains("aeiouy", strings.ToLower(c))`,
    rs: R`"aeiouy".contains(&c.to_lowercase())`,
    c: R`return strchr("aeiouy", tolower((unsigned char) c[0])) != NULL && c[0] != '\0';`,
    cpp: R`return string("aeiouy").find((char) tolower(c[0])) != string::npos;` });
  S('f-binomial', {
    kt: R`if (k < 0 || k > n) return 0L
var r = 1L
for (i in 1..k) r = r * (n - k + i) / i
return r`,
    cs: R`if (k < 0 || k > n) return 0;
long r = 1;
for (int i = 1; i <= k; i++) r = r * (n - k + i) / i;
return r;`,
    go: R`if k < 0 || k > n {
	return 0
}
var r int64 = 1
for i := 1; i <= k; i++ {
	r = r * int64(n-k+i) / int64(i)
}
return r`,
    rs: R`if k < 0 || k > n {
    return 0;
}
let mut r: i64 = 1;
for i in 1..=k as i64 {
    r = r * (n as i64 - k as i64 + i) / i;
}
r`,
    c: R`if (k < 0 || k > n) return 0;
long long r = 1;
for (int i = 1; i <= k; i++) r = r * (n - k + i) / i;
return r;`,
    cpp: R`if (k < 0 || k > n) return 0;
long long r = 1;
for (int i = 1; i <= k; i++) r = r * (n - k + i) / i;
return r;` });
  S('bits-puiss2', {
    kt: R`return n > 0 && (n and (n - 1)) == 0`, cs: R`return n > 0 && (n & (n - 1)) == 0;`, go: R`return n > 0 && n&(n-1) == 0`,
    rs: R`n > 0 && (n & (n - 1)) == 0`, c: R`return n > 0 && (n & (n - 1)) == 0;`, cpp: R`return n > 0 && (n & (n - 1)) == 0;` });
  S('bits-unique', {
    kt: R`return nums.fold(0) { r, x -> r xor x }`, cs: R`return nums.Aggregate(0, (r, x) => r ^ x);`,
    go: R`r := 0
for _, x := range nums {
	r ^= x
}
return r`,
    rs: R`nums.iter().fold(0, |r, &x| r ^ x)`,
    c: R`int r = 0;
for (int i = 0; i < nums_size; i++) r ^= nums[i];
return r;`,
    cpp: R`int r = 0;
for (int x : nums) r ^= x;
return r;` });
  S('bits-gray', {
    kt: R`return n xor (n shr 1)`, cs: R`return n ^ (n >> 1);`, go: R`return n ^ (n >> 1)`, rs: R`n ^ (n >> 1)`, c: R`return n ^ (n >> 1);`, cpp: R`return n ^ (n >> 1);` });

  // ---------------- Les modules ----------------
  const NOTE = 'Les exercices sont les mêmes problèmes de logique que dans les autres langages : comparer les solutions est le meilleur moyen de comprendre ce qui est propre au langage et ce qui relève de la logique. Quand un corrigé n\'est pas encore rédigé dans ce langage, la solution affiche la même logique dans un autre langage, à traduire.';
  RD.coreModule({
    id: 'kotlin-logic', track: 'mobile', lang: 'kotlin', tous: true, title: 'Kotlin — Logique & algorithmes',
    intro: 'Kotlin est le langage officiel d\'Android, concis et sûr face à `null`, et il tourne aussi côté serveur (Ktor, Spring). Nécessite le compilateur Kotlin (page **Outils**). ' + NOTE });
  RD.coreModule({
    id: 'csharp-logic', track: 'backend', lang: 'csharp', tous: true, title: 'C# — Logique & algorithmes',
    intro: 'C# est le langage de .NET : applications d\'entreprise, API web (ASP.NET Core), jeux vidéo (Unity), applications Windows. Nécessite le SDK .NET (page **Outils**). ' + NOTE });
  RD.coreModule({
    id: 'go-logic', track: 'backend', lang: 'go', tous: true, title: 'Go — Logique & algorithmes',
    intro: 'Go (Google) est le langage du cloud : Docker, Kubernetes et Terraform sont écrits en Go. Simple, compilé, excellent pour les serveurs et la concurrence. Nécessite Go (page **Outils**). ' + NOTE });
  RD.coreModule({
    id: 'rust-logic', track: 'systemes', lang: 'rust', tous: true, title: 'Rust — Logique & algorithmes',
    intro: 'Rust offre la vitesse du C avec la sécurité mémoire garantie par le compilateur. Il entre dans le noyau Linux, Windows, Android, les navigateurs. Nécessite Rust (page **Outils**). ' + NOTE });
  RD.coreModule({
    id: 'c-logic', track: 'systemes', lang: 'c', tous: true, title: 'C — Logique & algorithmes',
    intro: 'Le C est la langue maternelle des systèmes : noyaux (Linux, Windows), pilotes, microcontrôleurs, interpréteurs (Python lui-même est écrit en C). Seuls les problèmes dont les types s\'expriment simplement en C sont proposés. Nécessite GCC (page **Outils**). ' + NOTE });
  RD.coreModule({
    id: 'cpp-logic', track: 'systemes', lang: 'cpp', tous: true, title: 'C++ — Logique & algorithmes',
    intro: 'C++ : performance et abstraction. Jeux vidéo (Unreal), moteurs de navigateurs, finance haute fréquence, logiciels embarqués, bibliothèques d\'IA (le cœur de PyTorch). Nécessite GCC (page **Outils**). ' + NOTE });
  RD.coreModule({
    id: 'ts-logic', track: 'frontend', lang: 'typescript', title: 'TypeScript — Logique & algorithmes',
    intro: 'Les mêmes problèmes de logique, en TypeScript : du JavaScript avec des types. Tout s\'exécute dans le navigateur, rien à installer. ' + NOTE });
})();
