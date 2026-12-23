/* Corrigés Dart des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la fonction. */
RD.corriges('dart', String.raw`
@abs
return n < 0 ? -n : n;
@table
return [for (var i = 1; i <= 10; i++) n * i];
@nb-chiffres
return n.toString().length;
@somme-chiffres
var s = 0;
while (n > 0) {
  s += n % 10;
  n ~/= 10;
}
return s;
@inverser-nb
var r = 0;
while (n > 0) {
  r = r * 10 + n % 10;
  n ~/= 10;
}
return r;
@puissance
var r = 1;
for (var i = 0; i < exp; i++) r *= base;
return r;
@ppcm
return a ~/ a.gcd(b) * b;
@diviseurs
var c = 0;
for (var d = 1; d <= n; d++) if (n % d == 0) c++;
return c;
@fahrenheit
return c * 9 / 5 + 32;
@parfait
var somme = 0;
for (var d = 1; d < n; d++) if (n % d == 0) somme += d;
return n > 1 && somme == n;
@bin-dec
var v = 0;
for (final c in s.split('')) v = v * 2 + int.parse(c);
return v;
@triangle
if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return 'invalide';
if (a == b && b == c) return 'équilatéral';
if (a == b || b == c || a == c) return 'isocèle';
return 'scalène';
@capitaliser
return s
    .split(' ')
    .map((m) => m.isEmpty ? m : m[0].toUpperCase() + m.substring(1).toLowerCase())
    .join(' ');
@mots
return s.split(RegExp(r'\s+')).where((m) => m.isNotEmpty).length;
@anagramme
String f(String x) => (x.replaceAll(' ', '').toLowerCase().split('')..sort()).join();
return f(a) == f(b);
@mot-long
var best = '';
for (final m in s.split(' ')) if (m.length > best.length) best = m;
return best;
@doublons-str
return s.split('').toSet().join(); // un Set Dart garde l'ordre d'insertion
@snake
return s.replaceAllMapped(RegExp('[A-Z]'), (m) => '_' + m[0]!.toLowerCase());
@unique
final compte = <String, int>{};
for (final c in s.split('')) compte[c] = (compte[c] ?? 0) + 1;
for (var i = 0; i < s.length; i++) if (compte[s[i]] == 1) return i;
return -1;
@rotation-str
return a.length == b.length && (a + a).contains(b);
@sous-chaine
if (motif.isEmpty) return 0;
var n = 0;
for (var i = s.indexOf(motif); i != -1; i = s.indexOf(motif, i + 1)) n++;
return n;
@indice-min
var best = 0;
for (var i = 1; i < nums.length; i++) if (nums[i] < nums[best]) best = i;
return best;
@occurrences
return nums.where((v) => v == x).length;
@inverser-tab
return nums.reversed.toList();
@intersection
return a.toSet().intersection(b.toSet()).toList()..sort();
@manquant
final n = nums.length;
return n * (n + 1) ~/ 2 - nums.fold(0, (s, x) => s + x);
@paires
var n = 0;
for (var i = 0; i < nums.length; i++)
  for (var j = i + 1; j < nums.length; j++)
    if (nums[i] + nums[j] == cible) n++;
return n;
@diagonale
var s = 0;
for (var i = 0; i < m.length; i++) s += m[i][i];
return s;
@fusion
final res = <int>[];
var i = 0, j = 0;
while (i < a.length && j < b.length) res.add(a[i] <= b[j] ? a[i++] : b[j++]);
return [...res, ...a.skip(i), ...b.skip(j)];
@rotation
if (nums.isEmpty) return [];
final coupe = nums.length - k % nums.length;
return [...nums.skip(coupe), ...nums.take(coupe)];
@second
final tries = nums.toSet().toList()..sort();
return tries.length < 2 ? -1 : tries[tries.length - 2];
@majoritaire
var cand = 0, n = 0;
for (final x in nums) {
  if (n == 0) cand = x;
  n += x == cand ? 1 : -1;
}
return cand;
@transposer
return [
  for (var j = 0; j < m[0].length; j++) [for (final ligne in m) ligne[j]]
];
@produit
final res = List.filled(nums.length, 1);
var g = 1, d = 1;
for (var i = 0; i < nums.length; i++) {
  res[i] = g;
  g *= nums[i];
}
for (var i = nums.length - 1; i >= 0; i--) {
  res[i] *= d;
  d *= nums[i];
}
return res;
@spirale
final res = <int>[];
var haut = 0, bas = m.length - 1, g = 0, d = m[0].length - 1;
while (haut <= bas && g <= d) {
  for (var j = g; j <= d; j++) res.add(m[haut][j]);
  haut++;
  for (var i = haut; i <= bas; i++) res.add(m[i][d]);
  d--;
  if (haut <= bas) {
    for (var j = d; j >= g; j--) res.add(m[bas][j]);
    bas--;
  }
  if (g <= d) {
    for (var i = bas; i >= haut; i--) res.add(m[i][g]);
    g++;
  }
}
return res;
@kieme
return ([...nums]..sort())[k - 1];
@tri-selection
final a = [...nums];
for (var i = 0; i < a.length; i++) {
  var m = i;
  for (var j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
  final t = a[i];
  a[i] = a[m];
  a[m] = t;
}
return a;
@tri-insertion
final a = [...nums];
for (var i = 1; i < a.length; i++) {
  final x = a[i];
  var j = i - 1;
  while (j >= 0 && a[j] > x) {
    a[j + 1] = a[j];
    j--;
  }
  a[j + 1] = x;
}
return a;
@borne-inf
var g = 0, d = nums.length;
while (g < d) {
  final m = (g + d) ~/ 2;
  if (nums[m] < x) {
    g = m + 1;
  } else {
    d = m;
  }
}
return g;
@hanoi
final res = <String>[];
void h(int k, String depuis, String vers, String via) {
  if (k == 0) return;
  h(k - 1, depuis, via, vers);
  res.add('$depuis->$vers');
  h(k - 1, via, vers, depuis);
}
h(n, 'A', 'C', 'B');
return res;
@tri-fusion
if (nums.length <= 1) return [...nums];
final m = nums.length ~/ 2;
final g = triFusion(nums.sublist(0, m)), d = triFusion(nums.sublist(m));
final res = <int>[];
var i = 0, j = 0;
while (i < g.length && j < d.length) res.add(g[i] <= d[j] ? g[i++] : d[j++]);
return [...res, ...g.skip(i), ...d.skip(j)];
@tri-rapide
if (nums.length <= 1) return [...nums];
final pivot = nums[nums.length ~/ 2];
return [
  ...triRapide(nums.where((x) => x < pivot).toList()),
  ...nums.where((x) => x == pivot),
  ...triRapide(nums.where((x) => x > pivot).toList()),
];
@permutations
final res = <String>{};
void gen(String pref, String reste) {
  if (reste.isEmpty) res.add(pref);
  for (var i = 0; i < reste.length; i++) {
    gen(pref + reste[i], reste.substring(0, i) + reste.substring(i + 1));
  }
}
gen('', s);
return res.toList()..sort();
@sous-ensembles
var res = <List<int>>[[]];
for (final x in nums) res = [...res, for (final sub in res) [...sub, x]];
return res;
@iles
final g = [for (final r in grille) [...r]];
void couler(int i, int j) {
  if (i < 0 || j < 0 || i >= g.length || j >= g[0].length || g[i][j] != 1) return;
  g[i][j] = 0;
  couler(i + 1, j);
  couler(i - 1, j);
  couler(i, j + 1);
  couler(i, j - 1);
}
var n = 0;
for (var i = 0; i < g.length; i++) {
  for (var j = 0; j < g[0].length; j++) {
    if (g[i][j] == 1) {
      n++;
      couler(i, j);
    }
  }
}
return n;
@bfs-grille
final h = grille.length, w = grille[0].length;
if (grille[0][0] == 1 || grille[h - 1][w - 1] == 1) return -1;
final dist = {(0, 0): 0}; // un enregistrement (i, j) sert de clé
final file = [(0, 0)];
for (var k = 0; k < file.length; k++) {
  final (i, j) = file[k];
  if (i == h - 1 && j == w - 1) return dist[(i, j)]!;
  for (final (a, b) in [(i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)]) {
    if (a < 0 || b < 0 || a >= h || b >= w || grille[a][b] == 1 || dist.containsKey((a, b))) continue;
    dist[(a, b)] = dist[(i, j)]! + 1;
    file.add((a, b));
  }
}
return -1;
@premier-doublon
final vus = <int>{};
for (final x in nums) if (!vus.add(x)) return x;
return -1;
@parentheses
const paires = {')': '(', ']': '[', '}': '{'};
final pile = <String>[];
for (final c in s.split('')) {
  if ('([{'.contains(c)) {
    pile.add(c);
  } else if (paires.containsKey(c)) {
    if (pile.isEmpty || pile.removeLast() != paires[c]) return false;
  }
}
return pile.isEmpty;
@josephus
final cercle = [for (var i = 1; i <= n; i++) i];
var i = 0;
while (cercle.length > 1) {
  i = (i + k - 1) % cercle.length;
  cercle.removeAt(i);
}
return cercle.first;
@groupes-anagrammes
return {for (final m in mots) (m.split('')..sort()).join()}.length;
@top-k
final f = <int, int>{};
for (final x in nums) f[x] = (f[x] ?? 0) + 1;
final cles = f.keys.toList()
  ..sort((a, b) => f[a] != f[b] ? f[b]! - f[a]! : a - b);
return cles.take(k).toList();
@bfs
final adj = [for (var i = 0; i < n; i++) <int>[]];
for (final a in aretes) {
  adj[a[0]].add(a[1]);
  adj[a[1]].add(a[0]);
}
final vus = {depart};
final file = [depart];
for (var k = 0; k < file.length; k++) {
  for (final y in adj[file[k]]..sort()) if (vus.add(y)) file.add(y);
}
return file;
@hauteur
var best = 0;
for (var i = 0; i < parents.length; i++) {
  var d = 1;
  for (var j = i; parents[j] != -1; j = parents[j]) d++;
  if (d > best) best = d;
}
return best;
@chemin
final pile = <String>[];
for (final p in chemin.split('/')) {
  if (p == '..') {
    if (pile.isNotEmpty) pile.removeLast();
  } else if (p != '' && p != '.') {
    pile.add(p);
  }
}
return '/' + pile.join('/');
@next-greater
final res = List.filled(nums.length, -1);
final pile = <int>[];
for (var i = 0; i < nums.length; i++) {
  while (pile.isNotEmpty && nums[pile.last] < nums[i]) res[pile.removeLast()] = nums[i];
  pile.add(i);
}
return res;
@composantes
final parent = [for (var i = 0; i < n; i++) i];
int racine(int x) => parent[x] == x ? x : racine(parent[x]);
var comp = n;
for (final a in aretes) {
  final ra = racine(a[0]), rb = racine(a[1]);
  if (ra != rb) {
    parent[ra] = rb;
    comp--;
  }
}
return comp;
@chemins
final dp = List.filled(colonnes, 1);
for (var i = 1; i < lignes; i++) {
  for (var j = 1; j < colonnes; j++) dp[j] += dp[j - 1];
}
return dp.last;
@voleur
var avant = 0, cur = 0;
for (final x in nums) (avant, cur) = (cur, avant + x > cur ? avant + x : cur);
return cur;
@sac
final dp = List.filled(capacite + 1, 0);
for (var i = 0; i < poids.length; i++) {
  for (var c = capacite; c >= poids[i]; c--) {
    final avec = dp[c - poids[i]] + valeurs[i];
    if (avec > dp[c]) dp[c] = avec;
  }
}
return dp[capacite];
@lis
var best = 0;
final dp = List.filled(nums.length, 1);
for (var i = 0; i < nums.length; i++) {
  for (var j = 0; j < i; j++) if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
  if (dp[i] > best) best = dp[i];
}
return best;
@levenshtein
var ligne = [for (var j = 0; j <= b.length; j++) j];
for (var i = 1; i <= a.length; i++) {
  final suivante = [i];
  for (var j = 1; j <= b.length; j++) {
    final cout = a[i - 1] == b[j - 1] ? 0 : 1;
    final choix = [ligne[j] + 1, suivante[j - 1] + 1, ligne[j - 1] + cout]..sort();
    suivante.add(choix.first);
  }
  ligne = suivante;
}
return ligne.last;
`);
