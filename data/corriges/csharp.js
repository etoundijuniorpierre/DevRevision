/* Corrigés C# des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la méthode. */
RD.corriges('cs', String.raw`
@f-duree
return $"{s / 3600:00}:{s % 3600 / 60:00}:{s % 60:00}";
@f-puissance-rapide
if (n == 0) return 1;
long moitie = PuissanceRapide(x, n / 2);
return n % 2 == 0 ? moitie * moitie : moitie * moitie * x;
@f-somme-rec
int Depuis(int i) => i == nums.Length ? 0 : nums[i] + Depuis(i + 1);
return Depuis(0);
@table
return Enumerable.Range(1, 10).Select(i => n * i).ToArray();
@fizzbuzz
return Enumerable.Range(1, n).Select(i =>
    i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : i.ToString()).ToArray();
@mention
if (note >= 16) return "Très bien";
if (note >= 14) return "Bien";
if (note >= 12) return "Assez bien";
if (note >= 10) return "Passable";
return "Ajourné";
@nb-chiffres
if (n == 0) return 1;
int c = 0;
while (n > 0)
{
    n /= 10;
    c++;
}
return c;
@somme-chiffres
int s = 0;
while (n > 0)
{
    s += n % 10;
    n /= 10;
}
return s;
@inverser-nb
int r = 0;
while (n > 0)
{
    r = r * 10 + n % 10;
    n /= 10;
}
return r;
@puissance
long r = 1;
for (int i = 0; i < exp; i++) r *= @base;
return r;
@ppcm
int x = a, y = b;
while (y != 0) (x, y) = (y, x % y);
return a / x * b;
@diviseurs
return Enumerable.Range(1, n).Count(d => n % d == 0);
@fahrenheit
return c * 9 / 5 + 32;
@parfait
if (n < 2) return false;
return Enumerable.Range(1, n - 1).Where(d => n % d == 0).Sum() == n;
@binaire
if (n == 0) return "0";
string bits = "";
while (n > 0)
{
    bits = n % 2 + bits;
    n /= 2;
}
return bits;
@bin-dec
return s.Aggregate(0, (v, c) => v * 2 + (c - '0'));
@triangle
if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return "invalide";
if (a == b && b == c) return "équilatéral";
if (a == b || b == c || a == c) return "isocèle";
return "scalène";
@m-ponderee
return notes.Zip(coefs, (n, c) => n * c).Sum() / coefs.Sum();
@m-racine-num
while (n >= 10) n = n.ToString().Sum(c => c - '0');
return n;
@m-facteurs
var res = new List<int>();
for (int d = 2; d * d <= n; d++)
{
    while (n % d == 0)
    {
        res.Add(d);
        n /= d;
    }
}
if (n > 1) res.Add(n);
return res.ToArray();
@m-amis
int Sd(int n) => Enumerable.Range(1, n - 1).Where(d => n % d == 0).Sum();
return a != b && Sd(a) == b && Sd(b) == a;
@m-racine
int bas = 0, haut = n;
while (bas < haut)
{
    int milieu = bas + (haut - bas + 1) / 2;
    if ((long)milieu * milieu <= n) bas = milieu;
    else haut = milieu - 1;
}
return bas;
@m-base
const string chiffres = "0123456789ABCDEF";
if (n == 0) return "0";
string res = "";
while (n > 0)
{
    res = chiffres[n % b] + res;
    n /= b;
}
return res;
@m-romain
var table = new (int valeur, string symbole)[] {
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
    (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I") };
var res = new StringBuilder();
foreach (var (valeur, symbole) in table)
{
    while (n >= valeur)
    {
        res.Append(symbole);
        n -= valeur;
    }
}
return res.ToString();
@m-depuis-romain
var v = new Dictionary<char, int> { ['I'] = 1, ['V'] = 5, ['X'] = 10, ['L'] = 50, ['C'] = 100, ['D'] = 500, ['M'] = 1000 };
int total = 0;
for (int i = 0; i < s.Length; i++)
{
    int x = v[s[i]], suivant = i + 1 < s.Length ? v[s[i + 1]] : 0;
    total += x < suivant ? -x : x;
}
return total;
@m-pascal
var ligne = new List<int> { 1 };
for (int k = 0; k < n; k++)
{
    var suivante = new List<int> { 1 };
    for (int i = 0; i + 1 < ligne.Count; i++) suivante.Add(ligne[i] + ligne[i + 1]);
    suivante.Add(1);
    ligne = suivante;
}
return ligne.ToArray();
@m-pgcd-liste
int Pgcd(int a, int b) => b == 0 ? a : Pgcd(b, a % b);
return nums.Aggregate(0, Pgcd);
@m-luhn
s = s.Replace(" ", "");
if (s.Length < 2 || !s.All(char.IsAsciiDigit)) return false;
int total = 0;
for (int i = 0; i < s.Length; i++)
{
    int d = s[s.Length - 1 - i] - '0';
    if (i % 2 == 1) d *= 2;
    total += d > 9 ? d - 9 : d;
}
return total % 10 == 0;
@inverser
return new string(s.Reverse().ToArray());
@voyelles
return s.ToLower().Count(c => "aeiouy".Contains(c));
@capitaliser
return string.Join(" ", s.Split(' ').Select(m => m == "" ? "" : char.ToUpper(m[0]) + m[1..].ToLower()));
@mots
return s.Split((char[])null, StringSplitOptions.RemoveEmptyEntries).Length;
@anagramme
string F(string x) => string.Concat(x.Replace(" ", "").ToLower().OrderBy(c => c));
return F(a) == F(b);
@mot-long
string best = "";
foreach (var m in s.Split(' ')) if (m.Length > best.Length) best = m;
return best;
@doublons-str
return string.Concat(s.Distinct());
@snake
return string.Concat(s.Select(c => char.IsUpper(c) ? "_" + char.ToLower(c) : c.ToString()));
@s-majuscules
return s.Count(char.IsUpper);
@s-initiales
return string.Concat(nom.Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(m => char.ToUpper(m[0])));
@s-sans-voyelles
return string.Concat(s.Where(c => !"aeiouy".Contains(char.ToLower(c))));
@s-inverser-mots
return string.Join(" ", s.Split(' ').Reverse());
@s-compter-mot
return texte.Split(' ').Count(m => m.Equals(mot, StringComparison.OrdinalIgnoreCase));
@s-tronquer
return s.Length <= n ? s : s[..(n - 3)] + "...";
@s-somme-chiffres-texte
return s.Where(char.IsAsciiDigit).Sum(c => c - '0');
@s-alterner-casse
return string.Concat(s.Select(c => char.IsUpper(c) ? char.ToLower(c) : char.ToUpper(c)));
@palindrome
var t = s.Where(char.IsLetterOrDigit).Select(char.ToLower).ToArray();
return t.SequenceEqual(t.Reverse());
@compresser
var res = new StringBuilder();
for (int i = 0; i < s.Length;)
{
    int j = i;
    while (j < s.Length && s[j] == s[i]) j++;
    res.Append(s[i]).Append(j - i);
    i = j;
}
return res.ToString();
@unique
var compte = s.GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());
for (int i = 0; i < s.Length; i++) if (compte[s[i]] == 1) return i;
return -1;
@frequences
return s.ToLower().Where(char.IsAsciiLetterLower).GroupBy(c => c.ToString()).ToDictionary(g => g.Key, g => g.Count());
@cesar
char Decaler(char c, char debut) => (char)(((c - debut + k) % 26 + 26) % 26 + debut);
return string.Concat(s.Select(c =>
    char.IsAsciiLetterLower(c) ? Decaler(c, 'a') : char.IsAsciiLetterUpper(c) ? Decaler(c, 'A') : c));
@rotation-str
return a.Length == b.Length && (a + a).Contains(b);
@sous-chaine
if (motif == "") return 0;
int n = 0;
for (int i = 0; i + motif.Length <= s.Length; i++)
    if (s.Substring(i, motif.Length) == motif) n++;
return n;
@s-pangramme
return s.ToLower().Where(char.IsAsciiLetterLower).Distinct().Count() == 26;
@s-email
if (s.Count(c => c == '@') != 1 || s.Contains(' ')) return false;
var parties = s.Split('@');
string local = parties[0], domaine = parties[1];
return local != "" && domaine.Length > 2 && domaine[1..^1].Contains('.');
@s-decompresser
var res = new StringBuilder();
for (int i = 0; i < s.Length;)
{
    char lettre = s[i++];
    int nb = 0;
    while (i < s.Length && char.IsDigit(s[i])) nb = nb * 10 + (s[i++] - '0');
    res.Append(lettre, nb);
}
return res.ToString();
@s-isogramme
var vues = new HashSet<char>();
return s.ToLower().Where(c => c != ' ' && c != '-').All(vues.Add);
@s-prefixe
string prefixe = mots[0];
foreach (var m in mots)
    while (!m.StartsWith(prefixe, StringComparison.Ordinal)) prefixe = prefixe[..^1];
return prefixe;
@s-slug
var res = new StringBuilder();
foreach (char c in titre.ToLower())
{
    if (char.IsAsciiLetterOrDigit(c)) res.Append(c);
    else if (res.Length > 0 && res[^1] != '-') res.Append('-');
}
return res.ToString().Trim('-');
@moyenne
return nums.Length == 0 ? 0 : nums.Average();
@indice-min
int best = 0;
for (int i = 1; i < nums.Length; i++) if (nums[i] < nums[best]) best = i;
return best;
@occurrences
return nums.Count(v => v == x);
@inverser-tab
return nums.Reverse().ToArray();
@est-trie
for (int i = 0; i + 1 < nums.Length; i++) if (nums[i] > nums[i + 1]) return false;
return true;
@doublons
return nums.Distinct().ToArray();
@zeros
return nums.Where(x => x != 0).Concat(nums.Where(x => x == 0)).ToArray();
@intersection
return a.Intersect(b).OrderBy(x => x).ToArray();
@manquant
return nums.Length * (nums.Length + 1) / 2 - nums.Sum();
@paires
int n = 0;
for (int i = 0; i < nums.Length; i++)
    for (int j = i + 1; j < nums.Length; j++)
        if (nums[i] + nums[j] == cible) n++;
return n;
@diagonale
return m.Select((ligne, i) => ligne[i]).Sum();
@t-pairs
return nums.Where(x => x % 2 == 0).ToArray();
@t-cumul
int total = 0;
return nums.Select(x => total += x).ToArray();
@t-ecart
return nums.Max() - nums.Min();
@t-superieurs
return nums.Count(v => v > x);
@t-sommes-lignes
return m.Select(ligne => ligne.Sum()).ToArray();
@t-max-matrice
return m.Max(ligne => ligne.Max());
@fusion
var res = new List<int>();
int i = 0, j = 0;
while (i < a.Length && j < b.Length) res.Add(a[i] <= b[j] ? a[i++] : b[j++]);
return res.Concat(a.Skip(i)).Concat(b.Skip(j)).ToArray();
@two-sum
var vus = new Dictionary<int, int>();
for (int i = 0; i < nums.Length; i++)
{
    if (vus.TryGetValue(cible - nums[i], out int j)) return new[] { j, i };
    vus[nums[i]] = i;
}
return Array.Empty<int>();
@rotation
int n = nums.Length;
if (n == 0) return nums;
k %= n;
return nums.Skip(n - k).Concat(nums.Take(n - k)).ToArray();
@second
var tries = nums.Distinct().OrderByDescending(x => x).ToArray();
return tries.Length > 1 ? tries[1] : -1;
@majoritaire
int cand = nums[0], n = 0;
foreach (int x in nums)
{
    if (n == 0) cand = x;
    n += x == cand ? 1 : -1;
}
return cand;
@transposer
if (m.Length == 0) return m;
return Enumerable.Range(0, m[0].Length).Select(j => m.Select(ligne => ligne[j]).ToArray()).ToArray();
@t-plus-proche
return nums.OrderBy(v => Math.Abs(v - x)).ThenBy(v => v).First();
@t-serie
int meilleure = 0, courante = 0;
for (int i = 0; i < nums.Length; i++)
{
    courante = i > 0 && nums[i] == nums[i - 1] ? courante + 1 : 1;
    meilleure = Math.Max(meilleure, courante);
}
return meilleure;
@t-rotation-gauche
return nums.Select((_, i) => nums[(i + k) % nums.Length]).ToArray();
@t-entrelacer
var res = new List<int>();
for (int i = 0; i < Math.Max(a.Length, b.Length); i++)
{
    if (i < a.Length) res.Add(a[i]);
    if (i < b.Length) res.Add(b[i]);
}
return res.ToArray();
@t-pic
for (int i = 0; i < nums.Length; i++)
{
    bool gauche = i == 0 || nums[i] > nums[i - 1];
    bool droite = i == nums.Length - 1 || nums[i] > nums[i + 1];
    if (gauche && droite) return i;
}
return -1;
@t-glissante
if (k > nums.Length) return Array.Empty<double>();
int somme = nums.Take(k).Sum();
var res = new List<double> { (double)somme / k };
for (int i = k; i < nums.Length; i++)
{
    somme += nums[i] - nums[i - k];
    res.Add((double)somme / k);
}
return res.ToArray();
@kadane
int best = nums[0], cur = nums[0];
foreach (int x in nums.Skip(1))
{
    cur = Math.Max(x, cur + x);
    best = Math.Max(best, cur);
}
return best;
@produit
var res = new int[nums.Length];
int g = 1, d = 1;
for (int i = 0; i < nums.Length; i++)
{
    res[i] = g;
    g *= nums[i];
}
for (int i = nums.Length - 1; i >= 0; i--)
{
    res[i] *= d;
    d *= nums[i];
}
return res;
@spirale
var res = new List<int>();
int haut = 0, bas = m.Length - 1, g = 0, d = m[0].Length - 1;
while (haut <= bas && g <= d)
{
    for (int j = g; j <= d; j++) res.Add(m[haut][j]);
    haut++;
    for (int i = haut; i <= bas; i++) res.Add(m[i][d]);
    d--;
    if (haut <= bas)
    {
        for (int j = d; j >= g; j--) res.Add(m[bas][j]);
        bas--;
    }
    if (g <= d)
    {
        for (int i = bas; i >= haut; i--) res.Add(m[i][g]);
        g++;
    }
}
return res.ToArray();
@d-mots
return s.ToLower().Split(' ', StringSplitOptions.RemoveEmptyEntries).GroupBy(m => m).ToDictionary(g => g.Key, g => g.Count());
@d-tous-differents
return nums.Distinct().Count() == nums.Length;
@d-scrabble
var groupes = new Dictionary<int, string> { [1] = "aeilnorstu", [2] = "dgm", [3] = "bcp", [4] = "fhv", [8] = "jq", [10] = "kwxyz" };
return mot.ToLower().Sum(c => groupes.FirstOrDefault(g => g.Value.Contains(c)).Key);
@d-mode
return nums.GroupBy(x => x).OrderByDescending(g => g.Count()).ThenBy(g => g.Key).First().Key;
@d-mot-repete
var vus = new HashSet<string>();
foreach (var mot in s.ToLower().Split(' ', StringSplitOptions.RemoveEmptyEntries))
    if (!vus.Add(mot)) return mot;
return "";
@d-communs3
return a.Intersect(b).Intersect(c).OrderBy(x => x).ToArray();
@d-diff-sym
return a.Except(b).Concat(b.Except(a)).OrderBy(x => x).ToArray();
@sim-ascenseur
int position = 0, total = 0;
foreach (int e in etages)
{
    total += Math.Abs(e - position);
    position = e;
}
return total;
@sim-robot
int x = 0, y = 0;
foreach (char c in cmds)
{
    switch (c)
    {
        case 'U': y++; break;
        case 'D': y--; break;
        case 'R': x++; break;
        case 'L': x--; break;
    }
}
return new[] { x, y };
@sim-panier
double total = prix.Zip(qte, (p, q) => p * q).Sum();
return total > 100 ? total * 0.9 : total;
@sim-stats
return new[] { notes.Min(), notes.Max(), notes.Count(n => n >= 10) };
@sim-points
return resultats.Sum(r => r switch { "V" => 3, "N" => 1, _ => 0 });
@sim-monnaie
int reste = paye - prix;
var res = new List<int>();
foreach (int c in new[] { 50, 20, 10, 5, 2, 1 })
{
    while (reste >= c)
    {
        res.Add(c);
        reste -= c;
    }
}
return res.ToArray();
@sim-stock
return mouvements.Aggregate(initial, (stock, m) => stock + m >= 0 ? stock + m : stock);
@sim-parking
if (minutes <= 30) return 0;
int heures = (minutes - 30 + 59) / 60;
return Math.Min(20, 2 * heures);
@sim-banque
int solde = 0;
foreach (var op in operations)
{
    var parties = op.Split(' ');
    int montant = int.Parse(parties[1]);
    if (parties[0] == "depot") solde += montant;
    else if (montant <= solde) solde -= montant;
}
return solde;
@sim-guichets
var libre = new int[guichets];
foreach (int d in durees) libre[Array.IndexOf(libre, libre.Min())] += d;
return libre.Max();
@bits-actif
return ((n >> k) & 1) == 1;
@bits-uns
int c = 0;
while (n > 0)
{
    c += n & 1;
    n >>= 1;
}
return c;
@bits-basculer
return n ^ (1 << k);
@kieme
return nums.OrderBy(x => x).ElementAt(k - 1);
@dicho
int g = 0, d = nums.Length - 1;
while (g <= d)
{
    int m = (g + d) / 2;
    if (nums[m] == x) return m;
    if (nums[m] < x) g = m + 1;
    else d = m - 1;
}
return -1;
@tri-bulles
var a = (int[])nums.Clone();
for (int i = 0; i < a.Length; i++)
    for (int j = 0; j < a.Length - 1 - i; j++)
        if (a[j] > a[j + 1]) (a[j], a[j + 1]) = (a[j + 1], a[j]);
return a;
@tri-selection
var a = (int[])nums.Clone();
for (int i = 0; i < a.Length; i++)
{
    int m = i;
    for (int j = i + 1; j < a.Length; j++) if (a[j] < a[m]) m = j;
    (a[i], a[m]) = (a[m], a[i]);
}
return a;
@tri-insertion
var a = (int[])nums.Clone();
for (int i = 1; i < a.Length; i++)
{
    int x = a[i], j = i - 1;
    while (j >= 0 && a[j] > x)
    {
        a[j + 1] = a[j];
        j--;
    }
    a[j + 1] = x;
}
return a;
@borne-inf
int g = 0, d = nums.Length;
while (g < d)
{
    int m = (g + d) / 2;
    if (nums[m] < x) g = m + 1;
    else d = m;
}
return g;
@hanoi
var res = new List<string>();
void H(int k, string depuis, string vers, string via)
{
    if (k == 0) return;
    H(k - 1, depuis, via, vers);
    res.Add(depuis + "->" + vers);
    H(k - 1, via, vers, depuis);
}
H(n, "A", "C", "B");
return res.ToArray();
@tri-fusion
if (nums.Length <= 1) return nums;
int[] g = TriFusion(nums[..(nums.Length / 2)]), d = TriFusion(nums[(nums.Length / 2)..]);
var res = new List<int>();
int i = 0, j = 0;
while (i < g.Length && j < d.Length) res.Add(g[i] <= d[j] ? g[i++] : d[j++]);
return res.Concat(g[i..]).Concat(d[j..]).ToArray();
@tri-rapide
if (nums.Length <= 1) return nums;
int pivot = nums[nums.Length / 2];
return TriRapide(nums.Where(x => x < pivot).ToArray())
    .Concat(nums.Where(x => x == pivot))
    .Concat(TriRapide(nums.Where(x => x > pivot).ToArray())).ToArray();
@permutations
var res = new SortedSet<string>(StringComparer.Ordinal);
void Gen(string pref, string reste)
{
    if (reste == "") res.Add(pref);
    for (int i = 0; i < reste.Length; i++) Gen(pref + reste[i], reste.Remove(i, 1));
}
Gen("", s);
return res.ToArray();
@sous-ensembles
var res = new List<int[]> { Array.Empty<int>() };
foreach (int x in nums) res.AddRange(res.Select(sub => sub.Append(x).ToArray()).ToList());
return res.ToArray();
@iles
var g = grille.Select(r => r.ToArray()).ToArray();
void Couler(int i, int j)
{
    if (i < 0 || j < 0 || i >= g.Length || j >= g[0].Length || g[i][j] != 1) return;
    g[i][j] = 0;
    Couler(i + 1, j); Couler(i - 1, j); Couler(i, j + 1); Couler(i, j - 1);
}
int n = 0;
for (int i = 0; i < g.Length; i++)
    for (int j = 0; j < g[0].Length; j++)
        if (g[i][j] == 1)
        {
            n++;
            Couler(i, j);
        }
return n;
@bfs-grille
int h = grille.Length, w = grille[0].Length;
if (grille[0][0] == 1 || grille[h - 1][w - 1] == 1) return -1;
var dist = new Dictionary<(int, int), int> { [(0, 0)] = 0 };
var file = new Queue<(int i, int j)>();
file.Enqueue((0, 0));
while (file.Count > 0)
{
    var (i, j) = file.Dequeue();
    if ((i, j) == (h - 1, w - 1)) return dist[(i, j)];
    foreach (var (di, dj) in new[] { (1, 0), (-1, 0), (0, 1), (0, -1) })
    {
        var q = (a: i + di, b: j + dj);
        if (q.a < 0 || q.b < 0 || q.a >= h || q.b >= w || grille[q.a][q.b] == 1 || dist.ContainsKey(q)) continue;
        dist[q] = dist[(i, j)] + 1;
        file.Enqueue(q);
    }
}
return -1;
@premier-doublon
var vus = new HashSet<int>();
foreach (int x in nums) if (!vus.Add(x)) return x;
return -1;
@parentheses
var paires = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };
var pile = new Stack<char>();
foreach (char c in s)
{
    if ("([{".Contains(c)) pile.Push(c);
    else if (paires.TryGetValue(c, out char ouvrante) && (!pile.TryPop(out char p) || p != ouvrante)) return false;
}
return pile.Count == 0;
@rpn
var pile = new Stack<int>();
foreach (var t in tokens)
{
    if (int.TryParse(t, out int nombre))
    {
        pile.Push(nombre);
        continue;
    }
    int b = pile.Pop(), a = pile.Pop();
    pile.Push(t switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b });
}
return pile.Peek();
@josephus
var file = new Queue<int>(Enumerable.Range(1, n));
while (file.Count > 1)
{
    for (int i = 0; i < k - 1; i++) file.Enqueue(file.Dequeue());
    file.Dequeue();
}
return file.Peek();
@groupes-anagrammes
return mots.Select(m => string.Concat(m.OrderBy(c => c))).Distinct().Count();
@top-k
return nums.GroupBy(x => x).OrderByDescending(g => g.Count()).ThenBy(g => g.Key).Take(k).Select(g => g.Key).ToArray();
@bfs
var adj = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
foreach (var a in aretes)
{
    adj[a[0]].Add(a[1]);
    adj[a[1]].Add(a[0]);
}
var vus = new HashSet<int> { depart };
var file = new Queue<int>(vus);
var ordre = new List<int>();
while (file.Count > 0)
{
    int x = file.Dequeue();
    ordre.Add(x);
    foreach (int y in adj[x].OrderBy(v => v)) if (vus.Add(y)) file.Enqueue(y);
}
return ordre.ToArray();
@hauteur
int Profondeur(int i) => parents[i] == -1 ? 1 : 1 + Profondeur(parents[i]);
return Enumerable.Range(0, parents.Length).Select(Profondeur).DefaultIfEmpty(0).Max();
@chemin
var pile = new List<string>();
foreach (var p in chemin.Split('/'))
{
    if (p == "..")
    {
        if (pile.Count > 0) pile.RemoveAt(pile.Count - 1);
    }
    else if (p != "" && p != ".") pile.Add(p);
}
return "/" + string.Join("/", pile);
@next-greater
var res = Enumerable.Repeat(-1, nums.Length).ToArray();
var pile = new Stack<int>();
for (int i = 0; i < nums.Length; i++)
{
    while (pile.Count > 0 && nums[pile.Peek()] < nums[i]) res[pile.Pop()] = nums[i];
    pile.Push(i);
}
return res;
@composantes
var parent = Enumerable.Range(0, n).ToArray();
int Racine(int x) => parent[x] == x ? x : Racine(parent[x]);
int comp = n;
foreach (var a in aretes)
{
    int ra = Racine(a[0]), rb = Racine(a[1]);
    if (ra == rb) continue;
    parent[ra] = rb;
    comp--;
}
return comp;
@escaliers
long a = 1, b = 1;
for (int i = 0; i < n; i++) (a, b) = (b, a + b);
return a;
@chemins
var dp = Enumerable.Repeat(1L, colonnes).ToArray();
for (int i = 1; i < lignes; i++)
    for (int j = 1; j < colonnes; j++) dp[j] += dp[j - 1];
return dp[^1];
@voleur
int avant = 0, cur = 0;
foreach (int x in nums) (avant, cur) = (cur, Math.Max(cur, avant + x));
return cur;
@monnaie
int infini = montant + 1;
var dp = Enumerable.Repeat(infini, montant + 1).ToArray();
dp[0] = 0;
for (int m = 1; m <= montant; m++)
    foreach (int p in pieces)
        if (p <= m) dp[m] = Math.Min(dp[m], dp[m - p] + 1);
return dp[montant] == infini ? -1 : dp[montant];
@lcs
var dp = new int[a.Length + 1, b.Length + 1];
for (int i = 1; i <= a.Length; i++)
    for (int j = 1; j <= b.Length; j++)
        dp[i, j] = a[i - 1] == b[j - 1] ? dp[i - 1, j - 1] + 1 : Math.Max(dp[i - 1, j], dp[i, j - 1]);
return dp[a.Length, b.Length];
@sac
var dp = new int[capacite + 1];
for (int i = 0; i < poids.Length; i++)
    for (int c = capacite; c >= poids[i]; c--)
        dp[c] = Math.Max(dp[c], dp[c - poids[i]] + valeurs[i]);
return dp[capacite];
@lis
var dp = Enumerable.Repeat(1, nums.Length).ToArray();
for (int i = 0; i < nums.Length; i++)
    for (int j = 0; j < i; j++)
        if (nums[j] < nums[i]) dp[i] = Math.Max(dp[i], dp[j] + 1);
return dp.DefaultIfEmpty(0).Max();
@levenshtein
var dp = new int[a.Length + 1, b.Length + 1];
for (int i = 0; i <= a.Length; i++) dp[i, 0] = i;
for (int j = 0; j <= b.Length; j++) dp[0, j] = j;
for (int i = 1; i <= a.Length; i++)
    for (int j = 1; j <= b.Length; j++)
    {
        int cout = a[i - 1] == b[j - 1] ? 0 : 1;
        dp[i, j] = Math.Min(Math.Min(dp[i - 1, j], dp[i, j - 1]) + 1, dp[i - 1, j - 1] + cout);
    }
return dp[a.Length, b.Length];
`);
