/* Corrigés C++ des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la fonction. */
RD.corriges('cpp', String.raw`
@f-duree
char res[16];
snprintf(res, sizeof res, "%02d:%02d:%02d", s / 3600, s % 3600 / 60, s % 60);
return res;
@f-puissance-rapide
if (n == 0) return 1;
long long moitie = puissance_rapide(x, n / 2);
return n % 2 == 0 ? moitie * moitie : moitie * moitie * x;
@f-somme-rec
if (nums.empty()) return 0;
int premier = nums[0];
return premier + somme_rec(vector<int>(nums.begin() + 1, nums.end()));
@table
vector<int> res;
for (int i = 1; i <= 10; i++) res.push_back(n * i);
return res;
@fizzbuzz
vector<string> res;
for (int i = 1; i <= n; i++) {
    if (i % 15 == 0) res.push_back("FizzBuzz");
    else if (i % 3 == 0) res.push_back("Fizz");
    else if (i % 5 == 0) res.push_back("Buzz");
    else res.push_back(to_string(i));
}
return res;
@mention
if (note >= 16) return "Très bien";
if (note >= 14) return "Bien";
if (note >= 12) return "Assez bien";
if (note >= 10) return "Passable";
return "Ajourné";
@nb-chiffres
int c = 1;
while (n >= 10) {
    n /= 10;
    c++;
}
return c;
@somme-chiffres
int s = 0;
for (; n > 0; n /= 10) s += n % 10;
return s;
@inverser-nb
int r = 0;
for (; n > 0; n /= 10) r = r * 10 + n % 10;
return r;
@puissance
long long r = 1;
for (int i = 0; i < exp; i++) r *= base;
return r;
@ppcm
return a / gcd(a, b) * b;
@diviseurs
int c = 0;
for (int d = 1; d <= n; d++) if (n % d == 0) c++;
return c;
@fahrenheit
return c * 9 / 5 + 32;
@parfait
if (n < 2) return false;
int somme = 0;
for (int d = 1; d < n; d++) if (n % d == 0) somme += d;
return somme == n;
@binaire
if (n == 0) return "0";
string bits;
for (; n > 0; n /= 2) bits = to_string(n % 2) + bits;
return bits;
@bin-dec
int v = 0;
for (char c : s) v = v * 2 + (c - '0');
return v;
@triangle
if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return "invalide";
if (a == b && b == c) return "équilatéral";
if (a == b || b == c || a == c) return "isocèle";
return "scalène";
@m-ponderee
double total = inner_product(notes.begin(), notes.end(), coefs.begin(), 0.0);
return total / accumulate(coefs.begin(), coefs.end(), 0.0);
@m-racine-num
while (n >= 10) {
    int s = 0;
    for (; n > 0; n /= 10) s += n % 10;
    n = s;
}
return n;
@m-facteurs
vector<int> res;
for (int d = 2; d * d <= n; d++)
    while (n % d == 0) {
        res.push_back(d);
        n /= d;
    }
if (n > 1) res.push_back(n);
return res;
@m-amis
auto sd = [](int n) {
    int s = 0;
    for (int d = 1; d < n; d++) if (n % d == 0) s += d;
    return s;
};
return a != b && sd(a) == b && sd(b) == a;
@m-racine
int bas = 0, haut = n;
while (bas < haut) {
    int milieu = bas + (haut - bas + 1) / 2;
    if ((long long)milieu * milieu <= n) bas = milieu;
    else haut = milieu - 1;
}
return bas;
@m-base
const string chiffres = "0123456789ABCDEF";
if (n == 0) return "0";
string res;
for (; n > 0; n /= b) res = chiffres[n % b] + res;
return res;
@m-romain
const vector<pair<int, string>> table = {{1000, "M"}, {900, "CM"}, {500, "D"}, {400, "CD"}, {100, "C"}, {90, "XC"},
    {50, "L"}, {40, "XL"}, {10, "X"}, {9, "IX"}, {5, "V"}, {4, "IV"}, {1, "I"}};
string res;
for (const auto& [valeur, symbole] : table)
    while (n >= valeur) {
        res += symbole;
        n -= valeur;
    }
return res;
@m-depuis-romain
map<char, int> v = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}, {'D', 500}, {'M', 1000}};
int total = 0;
for (size_t i = 0; i < s.size(); i++) {
    int x = v[s[i]], suivant = i + 1 < s.size() ? v[s[i + 1]] : 0;
    total += x < suivant ? -x : x;
}
return total;
@m-pascal
vector<int> ligne = {1};
for (int k = 0; k < n; k++) {
    vector<int> suivante = {1};
    for (size_t i = 0; i + 1 < ligne.size(); i++) suivante.push_back(ligne[i] + ligne[i + 1]);
    suivante.push_back(1);
    ligne = suivante;
}
return ligne;
@m-pgcd-liste
int g = 0;
for (int x : nums) g = gcd(g, x);
return g;
@m-luhn
s.erase(remove(s.begin(), s.end(), ' '), s.end());
if (s.size() < 2 || !all_of(s.begin(), s.end(), ::isdigit)) return false;
reverse(s.begin(), s.end());
int total = 0;
for (size_t i = 0; i < s.size(); i++) {
    int d = s[i] - '0';
    if (i % 2 == 1) d *= 2;
    total += d > 9 ? d - 9 : d;
}
return total % 10 == 0;
@inverser
reverse(s.begin(), s.end());
return s;
@voyelles
return count_if(s.begin(), s.end(), [](unsigned char c) { return string("aeiouy").find(tolower(c)) != string::npos; });
@capitaliser
bool debut = true;
for (char& c : s) {
    c = debut ? toupper(c) : tolower(c);
    debut = c == ' ';
}
return s;
@mots
istringstream flux(s);
string mot;
int n = 0;
while (flux >> mot) n++;
return n;
@anagramme
auto f = [](string x) {
    x.erase(remove(x.begin(), x.end(), ' '), x.end());
    transform(x.begin(), x.end(), x.begin(), ::tolower);
    sort(x.begin(), x.end());
    return x;
};
return f(a) == f(b);
@mot-long
istringstream flux(s);
string mot, best;
while (flux >> mot) if (mot.size() > best.size()) best = mot;
return best;
@doublons-str
set<char> vus;
string res;
for (char c : s) if (vus.insert(c).second) res += c;
return res;
@snake
string res;
for (char c : s) {
    if (isupper(c)) res += '_';
    res += tolower(c);
}
return res;
@s-majuscules
return count_if(s.begin(), s.end(), [](unsigned char c) { return isupper(c); });
@s-initiales
istringstream flux(nom);
string mot, res;
while (flux >> mot) res += toupper(mot[0]);
return res;
@s-sans-voyelles
string res;
for (char c : s) if (string("aeiouy").find(tolower(c)) == string::npos) res += c;
return res;
@s-inverser-mots
vector<string> mots = {""};
for (char c : s) {
    if (c == ' ') mots.push_back("");
    else mots.back() += c;
}
string res = mots.back();
for (int i = (int)mots.size() - 2; i >= 0; i--) res += " " + mots[i];
return res;
@s-compter-mot
auto minuscules = [](string x) {
    transform(x.begin(), x.end(), x.begin(), ::tolower);
    return x;
};
istringstream flux(minuscules(texte));
string m;
int n = 0;
while (flux >> m) if (m == minuscules(mot)) n++;
return n;
@s-tronquer
return (int)s.size() <= n ? s : s.substr(0, n - 3) + "...";
@s-somme-chiffres-texte
int total = 0;
for (char c : s) if (c >= '0' && c <= '9') total += c - '0';
return total;
@s-alterner-casse
for (char& c : s) c = isupper(c) ? tolower(c) : toupper(c);
return s;
@palindrome
string t;
for (unsigned char c : s) if (isalnum(c)) t += tolower(c);
return equal(t.begin(), t.end(), t.rbegin());
@compresser
string res;
for (size_t i = 0; i < s.size();) {
    size_t j = i;
    while (j < s.size() && s[j] == s[i]) j++;
    res += s[i] + to_string(j - i);
    i = j;
}
return res;
@unique
map<char, int> compte;
for (char c : s) compte[c]++;
for (size_t i = 0; i < s.size(); i++) if (compte[s[i]] == 1) return i;
return -1;
@frequences
map<string, int> f;
for (unsigned char c : s) if (isalpha(c)) f[string(1, tolower(c))]++;
return f;
@cesar
for (char& c : s) {
    if (c >= 'a' && c <= 'z') c = 'a' + ((c - 'a' + k) % 26 + 26) % 26;
    else if (c >= 'A' && c <= 'Z') c = 'A' + ((c - 'A' + k) % 26 + 26) % 26;
}
return s;
@rotation-str
return a.size() == b.size() && (a + a).find(b) != string::npos;
@sous-chaine
if (motif.empty()) return 0;
int n = 0;
for (size_t p = s.find(motif); p != string::npos; p = s.find(motif, p + 1)) n++;
return n;
@s-pangramme
set<char> lettres;
for (unsigned char c : s) if (isalpha(c)) lettres.insert(tolower(c));
return lettres.size() == 26;
@s-email
if (count(s.begin(), s.end(), '@') != 1 || s.find(' ') != string::npos) return false;
size_t arobase = s.find('@');
string domaine = s.substr(arobase + 1);
if (arobase == 0 || domaine.size() < 3) return false;
return domaine.substr(1, domaine.size() - 2).find('.') != string::npos;
@s-decompresser
string res;
for (size_t i = 0; i < s.size();) {
    char lettre = s[i++];
    int nb = 0;
    while (i < s.size() && isdigit(s[i])) nb = nb * 10 + (s[i++] - '0');
    res += string(nb, lettre);
}
return res;
@s-isogramme
set<char> vues;
for (char c : s) {
    if (c == ' ' || c == '-') continue;
    if (!vues.insert(tolower(c)).second) return false;
}
return true;
@s-prefixe
string prefixe = mots[0];
for (const string& m : mots)
    while (m.compare(0, prefixe.size(), prefixe) != 0) prefixe.pop_back();
return prefixe;
@s-slug
string res;
for (unsigned char c : titre) {
    if (c < 128 && isalnum(c)) res += tolower(c);
    else if (!res.empty() && res.back() != '-') res += '-';
}
if (!res.empty() && res.back() == '-') res.pop_back();
return res;
@moyenne
if (nums.empty()) return 0;
return accumulate(nums.begin(), nums.end(), 0.0) / nums.size();
@indice-min
return min_element(nums.begin(), nums.end()) - nums.begin();
@occurrences
return count(nums.begin(), nums.end(), x);
@inverser-tab
reverse(nums.begin(), nums.end());
return nums;
@est-trie
return is_sorted(nums.begin(), nums.end());
@doublons
set<int> vus;
vector<int> res;
for (int x : nums) if (vus.insert(x).second) res.push_back(x);
return res;
@zeros
stable_partition(nums.begin(), nums.end(), [](int x) { return x != 0; });
return nums;
@intersection
set<int> ea(a.begin(), a.end()), eb(b.begin(), b.end());
vector<int> res;
set_intersection(ea.begin(), ea.end(), eb.begin(), eb.end(), back_inserter(res));
return res;
@manquant
int n = nums.size();
return n * (n + 1) / 2 - accumulate(nums.begin(), nums.end(), 0);
@paires
int n = 0;
for (size_t i = 0; i < nums.size(); i++)
    for (size_t j = i + 1; j < nums.size(); j++)
        if (nums[i] + nums[j] == cible) n++;
return n;
@diagonale
int s = 0;
for (size_t i = 0; i < m.size(); i++) s += m[i][i];
return s;
@t-pairs
vector<int> res;
for (int x : nums) if (x % 2 == 0) res.push_back(x);
return res;
@t-cumul
partial_sum(nums.begin(), nums.end(), nums.begin());
return nums;
@t-ecart
auto [mini, maxi] = minmax_element(nums.begin(), nums.end());
return *maxi - *mini;
@t-superieurs
return count_if(nums.begin(), nums.end(), [x](int v) { return v > x; });
@t-sommes-lignes
vector<int> res;
for (const auto& ligne : m) res.push_back(accumulate(ligne.begin(), ligne.end(), 0));
return res;
@t-max-matrice
int meilleur = m[0][0];
for (const auto& ligne : m) for (int v : ligne) meilleur = max(meilleur, v);
return meilleur;
@fusion
vector<int> res;
size_t i = 0, j = 0;
while (i < a.size() && j < b.size()) res.push_back(a[i] <= b[j] ? a[i++] : b[j++]);
res.insert(res.end(), a.begin() + i, a.end());
res.insert(res.end(), b.begin() + j, b.end());
return res;
@two-sum
unordered_map<int, int> vus;
for (int i = 0; i < (int)nums.size(); i++) {
    auto it = vus.find(cible - nums[i]);
    if (it != vus.end()) return {it->second, i};
    vus[nums[i]] = i;
}
return {};
@rotation
if (nums.empty()) return nums;
k %= nums.size();
rotate(nums.begin(), nums.end() - k, nums.end());
return nums;
@second
set<int, greater<int>> tries(nums.begin(), nums.end());
return tries.size() < 2 ? -1 : *next(tries.begin());
@majoritaire
int cand = 0, n = 0;
for (int x : nums) {
    if (n == 0) cand = x;
    n += x == cand ? 1 : -1;
}
return cand;
@transposer
vector<vector<int>> res(m[0].size(), vector<int>(m.size()));
for (size_t i = 0; i < m.size(); i++)
    for (size_t j = 0; j < m[0].size(); j++) res[j][i] = m[i][j];
return res;
@t-plus-proche
return *min_element(nums.begin(), nums.end(), [x](int a, int b) {
    int da = abs(a - x), db = abs(b - x);
    return da != db ? da < db : a < b;
});
@t-serie
int meilleure = 0, courante = 0;
for (size_t i = 0; i < nums.size(); i++) {
    courante = i > 0 && nums[i] == nums[i - 1] ? courante + 1 : 1;
    meilleure = max(meilleure, courante);
}
return meilleure;
@t-rotation-gauche
if (nums.empty()) return nums;
rotate(nums.begin(), nums.begin() + k % nums.size(), nums.end());
return nums;
@t-entrelacer
vector<int> res;
for (size_t i = 0; i < max(a.size(), b.size()); i++) {
    if (i < a.size()) res.push_back(a[i]);
    if (i < b.size()) res.push_back(b[i]);
}
return res;
@t-pic
int n = nums.size();
for (int i = 0; i < n; i++) {
    bool gauche = i == 0 || nums[i] > nums[i - 1];
    bool droite = i == n - 1 || nums[i] > nums[i + 1];
    if (gauche && droite) return i;
}
return -1;
@t-glissante
vector<double> res;
int somme = 0;
for (int i = 0; i < (int)nums.size(); i++) {
    somme += nums[i];
    if (i >= k) somme -= nums[i - k];
    if (i >= k - 1) res.push_back((double)somme / k);
}
return res;
@kadane
int best = nums[0], cur = nums[0];
for (size_t i = 1; i < nums.size(); i++) {
    cur = max(nums[i], cur + nums[i]);
    best = max(best, cur);
}
return best;
@produit
int n = nums.size(), g = 1, d = 1;
vector<int> res(n);
for (int i = 0; i < n; i++) {
    res[i] = g;
    g *= nums[i];
}
for (int i = n - 1; i >= 0; i--) {
    res[i] *= d;
    d *= nums[i];
}
return res;
@spirale
vector<int> res;
int haut = 0, bas = (int)m.size() - 1, g = 0, d = (int)m[0].size() - 1;
while (haut <= bas && g <= d) {
    for (int j = g; j <= d; j++) res.push_back(m[haut][j]);
    haut++;
    for (int i = haut; i <= bas; i++) res.push_back(m[i][d]);
    d--;
    if (haut <= bas) {
        for (int j = d; j >= g; j--) res.push_back(m[bas][j]);
        bas--;
    }
    if (g <= d) {
        for (int i = bas; i >= haut; i--) res.push_back(m[i][g]);
        g++;
    }
}
return res;
@d-mots
transform(s.begin(), s.end(), s.begin(), ::tolower);
istringstream flux(s);
map<string, int> compte;
string mot;
while (flux >> mot) compte[mot]++;
return compte;
@d-tous-differents
return set<int>(nums.begin(), nums.end()).size() == nums.size();
@d-scrabble
const map<int, string> groupes = {{1, "aeilnorstu"}, {2, "dgm"}, {3, "bcp"}, {4, "fhv"}, {8, "jq"}, {10, "kwxyz"}};
int total = 0;
for (char c : mot)
    for (const auto& [points, lettres] : groupes)
        if (lettres.find(tolower(c)) != string::npos) total += points;
return total;
@d-mode
map<int, int> compte; // trié par clé : à égalité, la plus petite valeur arrive en premier
for (int x : nums) compte[x]++;
int best = nums[0], n = 0;
for (const auto& [x, c] : compte)
    if (c > n) {
        n = c;
        best = x;
    }
return best;
@d-mot-repete
transform(s.begin(), s.end(), s.begin(), ::tolower);
istringstream flux(s);
set<string> vus;
string mot;
while (flux >> mot) if (!vus.insert(mot).second) return mot;
return "";
@d-communs3
set<int> eb(b.begin(), b.end()), ec(c.begin(), c.end()), res;
for (int x : a) if (eb.count(x) && ec.count(x)) res.insert(x);
return vector<int>(res.begin(), res.end());
@d-diff-sym
set<int> ea(a.begin(), a.end()), eb(b.begin(), b.end());
vector<int> res;
set_symmetric_difference(ea.begin(), ea.end(), eb.begin(), eb.end(), back_inserter(res));
return res;
@sim-ascenseur
int position = 0, total = 0;
for (int e : etages) {
    total += abs(e - position);
    position = e;
}
return total;
@sim-robot
int x = 0, y = 0;
for (char c : cmds) {
    switch (c) {
        case 'U': y++; break;
        case 'D': y--; break;
        case 'R': x++; break;
        case 'L': x--; break;
    }
}
return {x, y};
@sim-panier
double total = inner_product(prix.begin(), prix.end(), qte.begin(), 0.0);
return total > 100 ? total * 0.9 : total;
@sim-stats
auto [mini, maxi] = minmax_element(notes.begin(), notes.end());
int admis = count_if(notes.begin(), notes.end(), [](int n) { return n >= 10; });
return {*mini, *maxi, admis};
@sim-points
int total = 0;
for (const string& r : resultats) total += r == "V" ? 3 : r == "N" ? 1 : 0;
return total;
@sim-monnaie
int reste = paye - prix;
vector<int> res;
for (int c : {50, 20, 10, 5, 2, 1})
    for (; reste >= c; reste -= c) res.push_back(c);
return res;
@sim-stock
int stock = initial;
for (int m : mouvements) if (stock + m >= 0) stock += m;
return stock;
@sim-parking
if (minutes <= 30) return 0;
int heures = (minutes - 30 + 59) / 60;
return min(20, 2 * heures);
@sim-banque
int solde = 0;
for (const string& op : operations) {
    istringstream flux(op);
    string sorte;
    int montant;
    flux >> sorte >> montant;
    if (sorte == "depot") solde += montant;
    else if (montant <= solde) solde -= montant;
}
return solde;
@sim-guichets
vector<int> libre(guichets, 0);
for (int d : durees) *min_element(libre.begin(), libre.end()) += d;
return *max_element(libre.begin(), libre.end());
@bits-actif
return ((n >> k) & 1) == 1;
@bits-uns
int c = 0;
for (; n > 0; n >>= 1) c += n & 1;
return c;
@bits-basculer
return n ^ (1 << k);
@kieme
nth_element(nums.begin(), nums.begin() + k - 1, nums.end());
return nums[k - 1];
@dicho
int g = 0, d = (int)nums.size() - 1;
while (g <= d) {
    int m = g + (d - g) / 2;
    if (nums[m] == x) return m;
    if (nums[m] < x) g = m + 1;
    else d = m - 1;
}
return -1;
@tri-bulles
int n = nums.size();
for (int i = 0; i < n; i++)
    for (int j = 0; j < n - 1 - i; j++)
        if (nums[j] > nums[j + 1]) swap(nums[j], nums[j + 1]);
return nums;
@tri-selection
for (auto it = nums.begin(); it != nums.end(); ++it) iter_swap(it, min_element(it, nums.end()));
return nums;
@tri-insertion
for (int i = 1; i < (int)nums.size(); i++) {
    int x = nums[i], j = i - 1;
    while (j >= 0 && nums[j] > x) {
        nums[j + 1] = nums[j];
        j--;
    }
    nums[j + 1] = x;
}
return nums;
@borne-inf
int g = 0, d = nums.size();
while (g < d) {
    int m = g + (d - g) / 2;
    if (nums[m] < x) g = m + 1;
    else d = m;
}
return g;
@hanoi
vector<string> res;
auto h = [&](auto&& moi, int k, char depuis, char vers, char via) -> void {
    if (k == 0) return;
    moi(moi, k - 1, depuis, via, vers);
    res.push_back(string(1, depuis) + "->" + vers);
    moi(moi, k - 1, via, vers, depuis);
};
h(h, n, 'A', 'C', 'B');
return res;
@tri-fusion
if (nums.size() <= 1) return nums;
auto milieu = nums.begin() + nums.size() / 2;
vector<int> g = tri_fusion({nums.begin(), milieu}), d = tri_fusion({milieu, nums.end()}), res;
size_t i = 0, j = 0;
while (i < g.size() && j < d.size()) res.push_back(g[i] <= d[j] ? g[i++] : d[j++]);
res.insert(res.end(), g.begin() + i, g.end());
res.insert(res.end(), d.begin() + j, d.end());
return res;
@tri-rapide
if (nums.size() <= 1) return nums;
int pivot = nums[nums.size() / 2];
vector<int> petits, egaux, grands;
for (int x : nums) (x < pivot ? petits : x > pivot ? grands : egaux).push_back(x);
vector<int> res = tri_rapide(petits);
res.insert(res.end(), egaux.begin(), egaux.end());
grands = tri_rapide(grands);
res.insert(res.end(), grands.begin(), grands.end());
return res;
@permutations
sort(s.begin(), s.end());
vector<string> res;
do res.push_back(s);
while (next_permutation(s.begin(), s.end())); // passe à la permutation suivante, sans doublon
return res;
@sous-ensembles
vector<vector<int>> res = {{}};
for (int x : nums) {
    size_t n = res.size();
    for (size_t i = 0; i < n; i++) {
        vector<int> sub = res[i];
        sub.push_back(x);
        res.push_back(sub);
    }
}
return res;
@iles
int h = grille.size(), w = grille[0].size(), n = 0;
auto couler = [&](auto&& moi, int i, int j) -> void {
    if (i < 0 || j < 0 || i >= h || j >= w || grille[i][j] != 1) return;
    grille[i][j] = 0;
    moi(moi, i + 1, j);
    moi(moi, i - 1, j);
    moi(moi, i, j + 1);
    moi(moi, i, j - 1);
};
for (int i = 0; i < h; i++)
    for (int j = 0; j < w; j++)
        if (grille[i][j] == 1) {
            n++;
            couler(couler, i, j);
        }
return n;
@bfs-grille
int h = grille.size(), w = grille[0].size();
if (grille[0][0] == 1 || grille[h - 1][w - 1] == 1) return -1;
map<pair<int, int>, int> dist = {{{0, 0}, 0}};
queue<pair<int, int>> file;
file.push({0, 0});
while (!file.empty()) {
    auto [i, j] = file.front();
    file.pop();
    int d = dist[{i, j}];
    if (i == h - 1 && j == w - 1) return d;
    for (auto [di, dj] : vector<pair<int, int>>{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) {
        int a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= h || b >= w || grille[a][b] == 1 || dist.count({a, b})) continue;
        dist[{a, b}] = d + 1;
        file.push({a, b});
    }
}
return -1;
@premier-doublon
set<int> vus;
for (int x : nums) if (!vus.insert(x).second) return x;
return -1;
@parentheses
map<char, char> paires = {{')', '('}, {']', '['}, {'}', '{'}};
stack<char> pile;
for (char c : s) {
    if (c == '(' || c == '[' || c == '{') pile.push(c);
    else if (paires.count(c)) {
        if (pile.empty() || pile.top() != paires[c]) return false;
        pile.pop();
    }
}
return pile.empty();
@rpn
stack<int> pile;
for (const string& t : tokens) {
    if (t != "+" && t != "-" && t != "*" && t != "/") {
        pile.push(stoi(t));
        continue;
    }
    int b = pile.top();
    pile.pop();
    int a = pile.top();
    pile.pop();
    pile.push(t == "+" ? a + b : t == "-" ? a - b : t == "*" ? a * b : a / b);
}
return pile.top();
@josephus
queue<int> file;
for (int i = 1; i <= n; i++) file.push(i);
while (file.size() > 1) {
    for (int i = 0; i < k - 1; i++) {
        file.push(file.front());
        file.pop();
    }
    file.pop();
}
return file.front();
@groupes-anagrammes
set<string> groupes;
for (string m : mots) {
    sort(m.begin(), m.end());
    groupes.insert(m);
}
return groupes.size();
@top-k
map<int, int> f;
for (int x : nums) f[x]++;
vector<int> cles;
for (const auto& [x, n] : f) cles.push_back(x);
sort(cles.begin(), cles.end(), [&](int a, int b) { return f[a] != f[b] ? f[a] > f[b] : a < b; });
if ((int)cles.size() > k) cles.resize(k);
return cles;
@bfs
vector<set<int>> adj(n); // un ensemble trié : les voisins sortent dans l'ordre
for (const auto& a : aretes) {
    adj[a[0]].insert(a[1]);
    adj[a[1]].insert(a[0]);
}
vector<bool> vus(n, false);
vus[depart] = true;
vector<int> ordre = {depart};
for (size_t i = 0; i < ordre.size(); i++)
    for (int y : adj[ordre[i]])
        if (!vus[y]) {
            vus[y] = true;
            ordre.push_back(y);
        }
return ordre;
@hauteur
int best = 0;
for (int i = 0; i < (int)parents.size(); i++) {
    int d = 1;
    for (int j = i; parents[j] != -1; j = parents[j]) d++;
    best = max(best, d);
}
return best;
@chemin
vector<string> pile;
istringstream flux(chemin);
string p;
while (getline(flux, p, '/')) {
    if (p == "..") {
        if (!pile.empty()) pile.pop_back();
    } else if (!p.empty() && p != ".") pile.push_back(p);
}
string res;
for (const string& d : pile) res += "/" + d;
return res.empty() ? "/" : res;
@next-greater
vector<int> res(nums.size(), -1);
stack<int> pile;
for (int i = 0; i < (int)nums.size(); i++) {
    while (!pile.empty() && nums[pile.top()] < nums[i]) {
        res[pile.top()] = nums[i];
        pile.pop();
    }
    pile.push(i);
}
return res;
@composantes
vector<int> parent(n);
iota(parent.begin(), parent.end(), 0);
auto racine = [&](int x) {
    while (parent[x] != x) x = parent[x];
    return x;
};
int comp = n;
for (const auto& a : aretes) {
    int ra = racine(a[0]), rb = racine(a[1]);
    if (ra == rb) continue;
    parent[ra] = rb;
    comp--;
}
return comp;
@escaliers
long long a = 1, b = 1;
for (int i = 0; i < n; i++) {
    long long t = a + b;
    a = b;
    b = t;
}
return a;
@chemins
vector<long long> dp(colonnes, 1);
for (int i = 1; i < lignes; i++)
    for (int j = 1; j < colonnes; j++) dp[j] += dp[j - 1];
return dp.back();
@voleur
int avant = 0, cur = 0;
for (int x : nums) {
    int t = max(cur, avant + x);
    avant = cur;
    cur = t;
}
return cur;
@monnaie
const int infini = montant + 1;
vector<int> dp(montant + 1, infini);
dp[0] = 0;
for (int m = 1; m <= montant; m++)
    for (int p : pieces)
        if (p <= m) dp[m] = min(dp[m], dp[m - p] + 1);
return dp[montant] == infini ? -1 : dp[montant];
@lcs
vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
for (size_t i = 1; i <= a.size(); i++)
    for (size_t j = 1; j <= b.size(); j++)
        dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
return dp[a.size()][b.size()];
@sac
vector<int> dp(capacite + 1, 0);
for (size_t i = 0; i < poids.size(); i++)
    for (int c = capacite; c >= poids[i]; c--) dp[c] = max(dp[c], dp[c - poids[i]] + valeurs[i]);
return dp[capacite];
@lis
vector<int> fins; // fins[k] : plus petite fin possible d'une suite croissante de k + 1 éléments
for (int x : nums) {
    auto it = lower_bound(fins.begin(), fins.end(), x);
    if (it == fins.end()) fins.push_back(x);
    else *it = x;
}
return fins.size();
@levenshtein
vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
for (size_t i = 0; i <= a.size(); i++) dp[i][0] = i;
for (size_t j = 0; j <= b.size(); j++) dp[0][j] = j;
for (size_t i = 1; i <= a.size(); i++)
    for (size_t j = 1; j <= b.size(); j++) {
        int cout = a[i - 1] == b[j - 1] ? 0 : 1;
        dp[i][j] = min({dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cout});
    }
return dp[a.size()][b.size()];
`);
