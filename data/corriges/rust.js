/* Corrigés Rust des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la fonction. */
RD.corriges('rs', String.raw`
@f-duree
format!("{:02}:{:02}:{:02}", s / 3600, s % 3600 / 60, s % 60)
@f-puissance-rapide
if n == 0 {
    return 1;
}
let moitie = puissance_rapide(x, n / 2);
if n % 2 == 0 { moitie * moitie } else { moitie * moitie * x as i64 }
@f-somme-rec
match nums {
    [] => 0,
    [premier, reste @ ..] => premier + somme_rec(reste),
}
@table
(1..=10).map(|i| n * i).collect()
@fizzbuzz
(1..=n)
    .map(|i| match (i % 3, i % 5) {
        (0, 0) => "FizzBuzz".to_string(),
        (0, _) => "Fizz".to_string(),
        (_, 0) => "Buzz".to_string(),
        _ => i.to_string(),
    })
    .collect()
@mention
let m = if note >= 16.0 {
    "Très bien"
} else if note >= 14.0 {
    "Bien"
} else if note >= 12.0 {
    "Assez bien"
} else if note >= 10.0 {
    "Passable"
} else {
    "Ajourné"
};
m.to_string()
@nb-chiffres
if n == 0 {
    return 1;
}
let (mut n, mut c) = (n, 0);
while n > 0 {
    n /= 10;
    c += 1;
}
c
@somme-chiffres
let (mut n, mut s) = (n, 0);
while n > 0 {
    s += n % 10;
    n /= 10;
}
s
@inverser-nb
let (mut n, mut r) = (n, 0);
while n > 0 {
    r = r * 10 + n % 10;
    n /= 10;
}
r
@puissance
(0..exp).fold(1, |r, _| r * base as i64)
@ppcm
let (mut x, mut y) = (a, b);
while y != 0 {
    (x, y) = (y, x % y);
}
a / x * b
@diviseurs
(1..=n).filter(|d| n % d == 0).count() as i32
@fahrenheit
c * 9.0 / 5.0 + 32.0
@parfait
n > 1 && (1..n).filter(|d| n % d == 0).sum::<i32>() == n
@binaire
format!("{:b}", n)
@bin-dec
s.chars().fold(0, |v, c| v * 2 + c.to_digit(2).unwrap() as i32)
@triangle
let t = if a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a {
    "invalide"
} else if a == b && b == c {
    "équilatéral"
} else if a == b || b == c || a == c {
    "isocèle"
} else {
    "scalène"
};
t.to_string()
@m-ponderee
let total: f64 = notes.iter().zip(coefs).map(|(n, c)| n * c).sum();
total / coefs.iter().sum::<f64>()
@m-racine-num
let mut n = n;
while n >= 10 {
    n = n.to_string().chars().map(|c| c.to_digit(10).unwrap() as i32).sum();
}
n
@m-facteurs
let (mut n, mut d, mut res) = (n, 2, vec![]);
while d * d <= n {
    while n % d == 0 {
        res.push(d);
        n /= d;
    }
    d += 1;
}
if n > 1 {
    res.push(n);
}
res
@m-amis
let sd = |n: i32| (1..n).filter(|d| n % d == 0).sum::<i32>();
a != b && sd(a) == b && sd(b) == a
@m-racine
let (mut bas, mut haut) = (0i64, n as i64);
while bas < haut {
    let milieu = (bas + haut + 1) / 2;
    if milieu * milieu <= n as i64 {
        bas = milieu;
    } else {
        haut = milieu - 1;
    }
}
bas as i32
@m-base
let chiffres: Vec<char> = "0123456789ABCDEF".chars().collect();
if n == 0 {
    return "0".to_string();
}
let (mut n, mut res) = (n, vec![]);
while n > 0 {
    res.push(chiffres[(n % b) as usize]);
    n /= b;
}
res.iter().rev().collect()
@m-romain
let table = [
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"), (50, "L"),
    (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
];
let (mut n, mut res) = (n, String::new());
for (valeur, symbole) in table {
    while n >= valeur {
        res.push_str(symbole);
        n -= valeur;
    }
}
res
@m-depuis-romain
let valeur = |c| match c {
    'I' => 1, 'V' => 5, 'X' => 10, 'L' => 50, 'C' => 100, 'D' => 500, _ => 1000,
};
let v: Vec<i32> = s.chars().map(valeur).collect();
let mut total = 0;
for i in 0..v.len() {
    if i + 1 < v.len() && v[i] < v[i + 1] { total -= v[i] } else { total += v[i] }
}
total
@m-pascal
let mut ligne = vec![1];
for _ in 0..n {
    let mut suivante = vec![1];
    suivante.extend(ligne.windows(2).map(|w| w[0] + w[1]));
    suivante.push(1);
    ligne = suivante;
}
ligne
@m-pgcd-liste
fn pgcd(a: i32, b: i32) -> i32 {
    if b == 0 { a } else { pgcd(b, a % b) }
}
nums.iter().fold(0, |g, &x| pgcd(g, x))
@m-luhn
let t: Vec<char> = s.chars().filter(|&c| c != ' ').collect();
if t.len() < 2 || !t.iter().all(|c| c.is_ascii_digit()) {
    return false;
}
let total: u32 = t.iter().rev().enumerate().map(|(i, c)| {
    let d = c.to_digit(10).unwrap() * if i % 2 == 1 { 2 } else { 1 };
    if d > 9 { d - 9 } else { d }
}).sum();
total % 10 == 0
@inverser
s.chars().rev().collect()
@voyelles
s.to_lowercase().chars().filter(|&c| "aeiouy".contains(c)).count() as i32
@capitaliser
s.split(' ')
    .map(|m| {
        let mut lettres = m.chars();
        match lettres.next() {
            Some(c) => c.to_uppercase().collect::<String>() + &lettres.as_str().to_lowercase(),
            None => String::new(),
        }
    })
    .collect::<Vec<_>>()
    .join(" ")
@mots
s.split_whitespace().count() as i32
@anagramme
let f = |x: &str| {
    let mut v: Vec<char> = x.to_lowercase().chars().filter(|&c| c != ' ').collect();
    v.sort();
    v
};
f(a) == f(b)
@mot-long
let mut best = "";
for m in s.split(' ') {
    if m.chars().count() > best.chars().count() {
        best = m;
    }
}
best.to_string()
@doublons-str
let mut vus = HashSet::new();
s.chars().filter(|&c| vus.insert(c)).collect()
@snake
let mut res = String::new();
for c in s.chars() {
    if c.is_uppercase() {
        res.push('_');
    }
    res.extend(c.to_lowercase());
}
res
@s-majuscules
s.chars().filter(|c| c.is_uppercase()).count() as i32
@s-initiales
nom.split_whitespace().filter_map(|m| m.chars().next()).flat_map(|c| c.to_uppercase()).collect()
@s-sans-voyelles
s.chars().filter(|c| !"aeiouy".contains(c.to_ascii_lowercase())).collect()
@s-inverser-mots
s.split(' ').rev().collect::<Vec<_>>().join(" ")
@s-compter-mot
let cible = mot.to_lowercase();
texte.to_lowercase().split_whitespace().filter(|m| *m == cible).count() as i32
@s-tronquer
let n = n as usize;
if s.chars().count() <= n {
    return s.to_string();
}
s.chars().take(n - 3).collect::<String>() + "..."
@s-somme-chiffres-texte
s.chars().filter_map(|c| c.to_digit(10)).sum::<u32>() as i32
@s-alterner-casse
s.chars()
    .map(|c| if c.is_uppercase() { c.to_lowercase().to_string() } else { c.to_uppercase().to_string() })
    .collect()
@palindrome
let t: Vec<char> = s.to_lowercase().chars().filter(|c| c.is_alphanumeric()).collect();
t.iter().eq(t.iter().rev())
@compresser
let t: Vec<char> = s.chars().collect();
t.chunk_by(|a, b| a == b).map(|g| format!("{}{}", g[0], g.len())).collect()
@unique
let mut compte = HashMap::new();
for c in s.chars() {
    *compte.entry(c).or_insert(0) += 1;
}
s.chars().position(|c| compte[&c] == 1).map_or(-1, |i| i as i32)
@frequences
let mut f = HashMap::new();
for c in s.to_lowercase().chars().filter(|c| c.is_ascii_lowercase()) {
    *f.entry(c.to_string()).or_insert(0) += 1;
}
f
@cesar
let decaler = |c: char, debut: u8| (debut + (c as u8 - debut + k.rem_euclid(26) as u8) % 26) as char;
s.chars()
    .map(|c| match c {
        'a'..='z' => decaler(c, b'a'),
        'A'..='Z' => decaler(c, b'A'),
        _ => c,
    })
    .collect()
@rotation-str
a.len() == b.len() && a.repeat(2).contains(b)
@sous-chaine
if motif.is_empty() {
    return 0;
}
s.char_indices().filter(|&(i, _)| s[i..].starts_with(motif)).count() as i32
@s-pangramme
let lettres: HashSet<char> = s.to_lowercase().chars().filter(|c| c.is_ascii_lowercase()).collect();
lettres.len() == 26
@s-email
if s.contains(' ') || s.matches('@').count() != 1 {
    return false;
}
let (local, domaine) = s.split_once('@').unwrap();
!local.is_empty() && !domaine.starts_with('.') && !domaine.ends_with('.') && domaine.contains('.')
@s-decompresser
let mut res = String::new();
let mut lettres = s.chars().peekable();
while let Some(lettre) = lettres.next() {
    let mut nb = 0;
    while let Some(d) = lettres.peek().and_then(|c| c.to_digit(10)) {
        nb = nb * 10 + d as usize;
        lettres.next();
    }
    res.push_str(&lettre.to_string().repeat(nb));
}
res
@s-isogramme
let mut vues = HashSet::new();
s.to_lowercase().chars().filter(|c| !" -".contains(*c)).all(|c| vues.insert(c))
@s-prefixe
let mut prefixe = mots[0].clone();
for m in mots {
    while !m.starts_with(&prefixe) {
        prefixe.pop();
    }
}
prefixe
@s-slug
titre
    .to_lowercase()
    .split(|c: char| !c.is_ascii_alphanumeric())
    .filter(|m| !m.is_empty())
    .collect::<Vec<_>>()
    .join("-")
@moyenne
if nums.is_empty() {
    return 0.0;
}
nums.iter().sum::<i32>() as f64 / nums.len() as f64
@indice-min
(0..nums.len()).min_by_key(|&i| nums[i]).unwrap() as i32
@occurrences
nums.iter().filter(|&&v| v == x).count() as i32
@inverser-tab
nums.iter().rev().copied().collect()
@est-trie
nums.windows(2).all(|w| w[0] <= w[1])
@doublons
let mut vus = HashSet::new();
nums.iter().copied().filter(|x| vus.insert(*x)).collect()
@zeros
let mut res: Vec<i32> = nums.iter().copied().filter(|&x| x != 0).collect();
res.resize(nums.len(), 0);
res
@intersection
let a: BTreeSet<i32> = a.iter().copied().collect();
let b: BTreeSet<i32> = b.iter().copied().collect();
a.intersection(&b).copied().collect()
@manquant
let n = nums.len() as i32;
n * (n + 1) / 2 - nums.iter().sum::<i32>()
@paires
let mut n = 0;
for (i, x) in nums.iter().enumerate() {
    n += nums[i + 1..].iter().filter(|&y| x + y == cible).count();
}
n as i32
@diagonale
m.iter().enumerate().map(|(i, ligne)| ligne[i]).sum()
@t-pairs
nums.iter().copied().filter(|x| x % 2 == 0).collect()
@t-cumul
nums.iter().scan(0, |total, x| { *total += x; Some(*total) }).collect()
@t-ecart
nums.iter().max().unwrap() - nums.iter().min().unwrap()
@t-superieurs
nums.iter().filter(|&&v| v > x).count() as i32
@t-sommes-lignes
m.iter().map(|ligne| ligne.iter().sum()).collect()
@t-max-matrice
*m.iter().flatten().max().unwrap()
@fusion
let (mut i, mut j, mut res) = (0, 0, vec![]);
while i < a.len() && j < b.len() {
    if a[i] <= b[j] {
        res.push(a[i]);
        i += 1;
    } else {
        res.push(b[j]);
        j += 1;
    }
}
res.extend_from_slice(&a[i..]);
res.extend_from_slice(&b[j..]);
res
@two-sum
let mut vus = HashMap::new();
for (i, x) in nums.iter().enumerate() {
    if let Some(&j) = vus.get(&(cible - x)) {
        return vec![j, i as i32];
    }
    vus.insert(*x, i as i32);
}
vec![]
@rotation
let mut res = nums.to_vec();
if !res.is_empty() {
    let d = k as usize % res.len();
    res.rotate_right(d);
}
res
@second
let tries: BTreeSet<i32> = nums.iter().copied().collect();
tries.iter().rev().nth(1).copied().unwrap_or(-1)
@majoritaire
let (mut cand, mut n) = (nums[0], 0);
for &x in nums {
    if n == 0 {
        cand = x;
    }
    n += if x == cand { 1 } else { -1 };
}
cand
@transposer
(0..m[0].len()).map(|j| m.iter().map(|ligne| ligne[j]).collect()).collect()
@t-plus-proche
*nums.iter().min_by_key(|&&v| ((v - x).abs(), v)).unwrap()
@t-serie
nums.chunk_by(|a, b| a == b).map(|g| g.len()).max().unwrap_or(0) as i32
@t-rotation-gauche
let mut res = nums.to_vec();
if !res.is_empty() {
    let d = k as usize % res.len();
    res.rotate_left(d);
}
res
@t-entrelacer
let mut res = vec![];
for i in 0..a.len().max(b.len()) {
    res.extend(a.get(i));
    res.extend(b.get(i));
}
res
@t-pic
let n = nums.len();
(0..n)
    .find(|&i| (i == 0 || nums[i] > nums[i - 1]) && (i == n - 1 || nums[i] > nums[i + 1]))
    .map_or(-1, |i| i as i32)
@t-glissante
nums.windows(k as usize).map(|w| w.iter().sum::<i32>() as f64 / k as f64).collect()
@kadane
let (mut best, mut cur) = (nums[0], nums[0]);
for &x in &nums[1..] {
    cur = x.max(cur + x);
    best = best.max(cur);
}
best
@produit
let mut res = vec![1; nums.len()];
let (mut g, mut d) = (1, 1);
for i in 0..nums.len() {
    res[i] = g;
    g *= nums[i];
}
for i in (0..nums.len()).rev() {
    res[i] *= d;
    d *= nums[i];
}
res
@spirale
let mut res = vec![];
let (mut haut, mut bas, mut g, mut d) = (0i32, m.len() as i32 - 1, 0i32, m[0].len() as i32 - 1);
while haut <= bas && g <= d {
    for j in g..=d {
        res.push(m[haut as usize][j as usize]);
    }
    haut += 1;
    for i in haut..=bas {
        res.push(m[i as usize][d as usize]);
    }
    d -= 1;
    if haut <= bas {
        for j in (g..=d).rev() {
            res.push(m[bas as usize][j as usize]);
        }
        bas -= 1;
    }
    if g <= d {
        for i in (haut..=bas).rev() {
            res.push(m[i as usize][g as usize]);
        }
        g += 1;
    }
}
res
@d-mots
let mut compte = HashMap::new();
for m in s.to_lowercase().split_whitespace() {
    *compte.entry(m.to_string()).or_insert(0) += 1;
}
compte
@d-tous-differents
let vus: HashSet<_> = nums.iter().collect();
vus.len() == nums.len()
@d-scrabble
mot.to_lowercase()
    .chars()
    .map(|c| match c {
        'a' | 'e' | 'i' | 'l' | 'n' | 'o' | 'r' | 's' | 't' | 'u' => 1,
        'd' | 'g' | 'm' => 2,
        'b' | 'c' | 'p' => 3,
        'f' | 'h' | 'v' => 4,
        'j' | 'q' => 8,
        'k' | 'w' | 'x' | 'y' | 'z' => 10,
        _ => 0,
    })
    .sum()
@d-mode
let mut compte = HashMap::new();
for &x in nums {
    *compte.entry(x).or_insert(0) += 1;
}
compte.into_iter().min_by_key(|&(x, n)| (-n, x)).unwrap().0
@d-mot-repete
let mut vus = HashSet::new();
for m in s.to_lowercase().split_whitespace() {
    if !vus.insert(m.to_string()) {
        return m.to_string();
    }
}
String::new()
@d-communs3
let res: BTreeSet<i32> = a.iter().copied().filter(|x| b.contains(x) && c.contains(x)).collect();
res.into_iter().collect()
@d-diff-sym
let a: BTreeSet<i32> = a.iter().copied().collect();
let b: BTreeSet<i32> = b.iter().copied().collect();
a.symmetric_difference(&b).copied().collect()
@sim-ascenseur
let mut position = 0;
let mut total = 0;
for &e in etages {
    total += (e - position).abs();
    position = e;
}
total
@sim-robot
let (mut x, mut y) = (0, 0);
for c in cmds.chars() {
    match c {
        'U' => y += 1,
        'D' => y -= 1,
        'R' => x += 1,
        'L' => x -= 1,
        _ => {}
    }
}
vec![x, y]
@sim-panier
let total: f64 = prix.iter().zip(qte).map(|(p, &q)| p * q as f64).sum();
if total > 100.0 { total * 0.9 } else { total }
@sim-stats
vec![
    *notes.iter().min().unwrap(),
    *notes.iter().max().unwrap(),
    notes.iter().filter(|&&n| n >= 10).count() as i32,
]
@sim-points
resultats.iter().map(|r| match r.as_str() { "V" => 3, "N" => 1, _ => 0 }).sum()
@sim-monnaie
let (mut reste, mut res) = (paye - prix, vec![]);
for c in [50, 20, 10, 5, 2, 1] {
    while reste >= c {
        res.push(c);
        reste -= c;
    }
}
res
@sim-stock
mouvements.iter().fold(initial, |stock, m| if stock + m >= 0 { stock + m } else { stock })
@sim-parking
if minutes <= 30 {
    return 0.0;
}
let heures = (minutes - 30 + 59) / 60;
(2 * heures).min(20) as f64
@sim-banque
let mut solde = 0;
for op in operations {
    let (sorte, texte) = op.split_once(' ').unwrap();
    let montant: i32 = texte.parse().unwrap();
    if sorte == "depot" {
        solde += montant;
    } else if montant <= solde {
        solde -= montant;
    }
}
solde
@sim-guichets
let mut libre = vec![0; guichets as usize];
for d in durees {
    *libre.iter_mut().min().unwrap() += d;
}
*libre.iter().max().unwrap()
@bits-actif
(n >> k) & 1 == 1
@bits-uns
n.count_ones() as i32
@bits-basculer
n ^ (1 << k)
@kieme
let mut a = nums.to_vec();
a.sort();
a[k as usize - 1]
@dicho
let (mut g, mut d) = (0, nums.len() as i32 - 1);
while g <= d {
    let m = (g + d) / 2;
    let v = nums[m as usize];
    if v == x {
        return m;
    }
    if v < x { g = m + 1 } else { d = m - 1 }
}
-1
@tri-bulles
let mut a = nums.to_vec();
for i in 0..a.len() {
    for j in 1..a.len() - i {
        if a[j - 1] > a[j] {
            a.swap(j - 1, j);
        }
    }
}
a
@tri-selection
let mut a = nums.to_vec();
for i in 0..a.len() {
    let mut m = i;
    for j in i + 1..a.len() {
        if a[j] < a[m] {
            m = j;
        }
    }
    a.swap(i, m);
}
a
@tri-insertion
let mut a = nums.to_vec();
for i in 1..a.len() {
    let mut j = i;
    while j > 0 && a[j - 1] > a[j] {
        a.swap(j - 1, j);
        j -= 1;
    }
}
a
@borne-inf
let (mut g, mut d) = (0, nums.len());
while g < d {
    let m = (g + d) / 2;
    if nums[m] < x { g = m + 1 } else { d = m }
}
g as i32
@hanoi
fn h(k: i32, depuis: &str, vers: &str, via: &str, res: &mut Vec<String>) {
    if k == 0 {
        return;
    }
    h(k - 1, depuis, via, vers, res);
    res.push(format!("{}->{}", depuis, vers));
    h(k - 1, via, vers, depuis, res);
}
let mut res = vec![];
h(n, "A", "C", "B", &mut res);
res
@tri-fusion
if nums.len() <= 1 {
    return nums.to_vec();
}
let (g, d) = nums.split_at(nums.len() / 2);
let (g, d) = (tri_fusion(g), tri_fusion(d));
let (mut i, mut j, mut res) = (0, 0, vec![]);
while i < g.len() && j < d.len() {
    if g[i] <= d[j] {
        res.push(g[i]);
        i += 1;
    } else {
        res.push(d[j]);
        j += 1;
    }
}
res.extend_from_slice(&g[i..]);
res.extend_from_slice(&d[j..]);
res
@tri-rapide
if nums.len() <= 1 {
    return nums.to_vec();
}
let pivot = nums[nums.len() / 2];
let garder = |f: fn(&i32, &i32) -> bool| nums.iter().copied().filter(|x| f(x, &pivot)).collect::<Vec<i32>>();
[tri_rapide(&garder(|x, p| x < p)), garder(|x, p| x == p), tri_rapide(&garder(|x, p| x > p))].concat()
@permutations
fn gen_perm(pref: String, reste: &str, res: &mut BTreeSet<String>) {
    if reste.is_empty() {
        res.insert(pref);
        return;
    }
    for (i, c) in reste.char_indices() {
        let suite = format!("{}{}", &reste[..i], &reste[i + c.len_utf8()..]);
        gen_perm(format!("{}{}", pref, c), &suite, res);
    }
}
let mut res = BTreeSet::new();
gen_perm(String::new(), s, &mut res);
res.into_iter().collect()
@sous-ensembles
let mut res: Vec<Vec<i32>> = vec![vec![]];
for &x in nums {
    for i in 0..res.len() {
        let mut sub = res[i].clone();
        sub.push(x);
        res.push(sub);
    }
}
res
@iles
fn couler(g: &mut Vec<Vec<i32>>, i: usize, j: usize) {
    if i >= g.len() || j >= g[0].len() || g[i][j] != 1 {
        return;
    }
    g[i][j] = 0;
    couler(g, i + 1, j);
    couler(g, i, j + 1);
    if i > 0 { couler(g, i - 1, j) }
    if j > 0 { couler(g, i, j - 1) }
}
let mut g = grille.to_vec();
let mut n = 0;
for i in 0..g.len() {
    for j in 0..g[0].len() {
        if g[i][j] == 1 {
            n += 1;
            couler(&mut g, i, j);
        }
    }
}
n
@bfs-grille
let (h, w) = (grille.len() as i32, grille[0].len() as i32);
let libre = |i: i32, j: i32| i >= 0 && j >= 0 && i < h && j < w && grille[i as usize][j as usize] == 0;
if !libre(0, 0) || !libre(h - 1, w - 1) {
    return -1;
}
let mut dist = HashMap::from([((0, 0), 0)]);
let mut file = VecDeque::from([(0, 0)]);
while let Some((i, j)) = file.pop_front() {
    let d = dist[&(i, j)];
    if (i, j) == (h - 1, w - 1) {
        return d;
    }
    for (a, b) in [(i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)] {
        if libre(a, b) && !dist.contains_key(&(a, b)) {
            dist.insert((a, b), d + 1);
            file.push_back((a, b));
        }
    }
}
-1
@premier-doublon
let mut vus = HashSet::new();
nums.iter().copied().find(|x| !vus.insert(*x)).unwrap_or(-1)
@parentheses
let mut pile = vec![];
for c in s.chars() {
    let ouvrante = match c {
        '(' | '[' | '{' => {
            pile.push(c);
            continue;
        }
        ')' => '(',
        ']' => '[',
        '}' => '{',
        _ => continue,
    };
    if pile.pop() != Some(ouvrante) {
        return false;
    }
}
pile.is_empty()
@rpn
let mut pile: Vec<i32> = vec![];
for t in tokens {
    if let Ok(nombre) = t.parse() {
        pile.push(nombre);
        continue;
    }
    let (b, a) = (pile.pop().unwrap(), pile.pop().unwrap());
    pile.push(match t.as_str() {
        "+" => a + b,
        "-" => a - b,
        "*" => a * b,
        _ => a / b,
    });
}
pile[pile.len() - 1]
@josephus
let mut file: VecDeque<i32> = (1..=n).collect();
while file.len() > 1 {
    let d = (k - 1) as usize % file.len();
    file.rotate_left(d);
    file.pop_front();
}
file[0]
@groupes-anagrammes
let groupes: HashSet<Vec<char>> = mots
    .iter()
    .map(|m| {
        let mut v: Vec<char> = m.chars().collect();
        v.sort();
        v
    })
    .collect();
groupes.len() as i32
@top-k
let mut f = HashMap::new();
for &x in nums {
    *f.entry(x).or_insert(0) += 1;
}
let mut cles: Vec<i32> = f.keys().copied().collect();
cles.sort_by_key(|x| (-f[x], *x));
cles.truncate(k as usize);
cles
@bfs
let mut adj = vec![vec![]; n as usize];
for a in aretes {
    adj[a[0] as usize].push(a[1]);
    adj[a[1] as usize].push(a[0]);
}
let mut vus = HashSet::from([depart]);
let mut file = VecDeque::from([depart]);
let mut ordre = vec![];
while let Some(x) = file.pop_front() {
    ordre.push(x);
    adj[x as usize].sort();
    for &y in &adj[x as usize] {
        if vus.insert(y) {
            file.push_back(y);
        }
    }
}
ordre
@hauteur
let profondeur = |i: usize| {
    let (mut d, mut j) = (1, i);
    while parents[j] != -1 {
        j = parents[j] as usize;
        d += 1;
    }
    d
};
(0..parents.len()).map(profondeur).max().unwrap_or(0)
@chemin
let mut pile = vec![];
for p in chemin.split('/') {
    match p {
        "" | "." => {}
        ".." => {
            pile.pop();
        }
        _ => pile.push(p),
    }
}
format!("/{}", pile.join("/"))
@next-greater
let mut res = vec![-1; nums.len()];
let mut pile: Vec<usize> = vec![];
for (i, &x) in nums.iter().enumerate() {
    while let Some(&j) = pile.last() {
        if nums[j] >= x {
            break;
        }
        res[j] = x;
        pile.pop();
    }
    pile.push(i);
}
res
@composantes
fn racine(parent: &[usize], mut x: usize) -> usize {
    while parent[x] != x {
        x = parent[x];
    }
    x
}
let mut parent: Vec<usize> = (0..n as usize).collect();
let mut comp = n;
for a in aretes {
    let (ra, rb) = (racine(&parent, a[0] as usize), racine(&parent, a[1] as usize));
    if ra != rb {
        parent[ra] = rb;
        comp -= 1;
    }
}
comp
@escaliers
let (mut a, mut b) = (1i64, 1i64);
for _ in 0..n {
    (a, b) = (b, a + b);
}
a
@chemins
let mut dp = vec![1i64; colonnes as usize];
for _ in 1..lignes {
    for j in 1..dp.len() {
        dp[j] += dp[j - 1];
    }
}
dp[dp.len() - 1]
@voleur
let (mut avant, mut cur) = (0, 0);
for x in nums {
    (avant, cur) = (cur, cur.max(avant + x));
}
cur
@monnaie
let n = montant as usize;
let infini = montant + 1;
let mut dp = vec![infini; n + 1];
dp[0] = 0;
for m in 1..=n {
    for &p in pieces {
        if p as usize <= m {
            dp[m] = dp[m].min(dp[m - p as usize] + 1);
        }
    }
}
if dp[n] == infini { -1 } else { dp[n] }
@lcs
let (a, b): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
let mut dp = vec![vec![0; b.len() + 1]; a.len() + 1];
for i in 1..=a.len() {
    for j in 1..=b.len() {
        dp[i][j] = if a[i - 1] == b[j - 1] { dp[i - 1][j - 1] + 1 } else { dp[i - 1][j].max(dp[i][j - 1]) };
    }
}
dp[a.len()][b.len()]
@sac
let mut dp = vec![0; capacite as usize + 1];
for (&p, &v) in poids.iter().zip(valeurs) {
    for c in (p as usize..dp.len()).rev() {
        dp[c] = dp[c].max(dp[c - p as usize] + v);
    }
}
dp[capacite as usize]
@lis
let mut dp = vec![1; nums.len()];
for i in 0..nums.len() {
    for j in 0..i {
        if nums[j] < nums[i] {
            dp[i] = dp[i].max(dp[j] + 1);
        }
    }
}
dp.into_iter().max().unwrap_or(0)
@levenshtein
let (a, b): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
let mut dp = vec![vec![0; b.len() + 1]; a.len() + 1];
for i in 0..=a.len() {
    dp[i][0] = i as i32;
}
for j in 0..=b.len() {
    dp[0][j] = j as i32;
}
for i in 1..=a.len() {
    for j in 1..=b.len() {
        let cout = if a[i - 1] == b[j - 1] { 0 } else { 1 };
        dp[i][j] = (dp[i - 1][j] + 1).min(dp[i][j - 1] + 1).min(dp[i - 1][j - 1] + cout);
    }
}
dp[a.len()][b.len()]
`);
