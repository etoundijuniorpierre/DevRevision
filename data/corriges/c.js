/* Corrigés C des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la fonction.
 * Conventions : une chaîne renvoyée est allouée avec malloc ; un tableau reçu « nums » vient avec « nums_size » ; un tableau renvoyé écrit sa taille dans *return_size. */
RD.corriges('c', String.raw`
@f-duree
char* res = malloc(16);
snprintf(res, 16, "%02d:%02d:%02d", s / 3600, s % 3600 / 60, s % 60);
return res;
@f-puissance-rapide
if (n == 0) return 1;
long long moitie = puissance_rapide(x, n / 2);
return n % 2 == 0 ? moitie * moitie : moitie * moitie * x;
@f-somme-rec
if (nums_size == 0) return 0;
return nums[0] + somme_rec(nums + 1, nums_size - 1);
@table
int* res = malloc(10 * sizeof(int));
for (int i = 0; i < 10; i++) res[i] = n * (i + 1);
*return_size = 10;
return res;
@fizzbuzz
char** res = malloc((n + 1) * sizeof(char*));
for (int i = 1; i <= n; i++) {
    res[i - 1] = malloc(12);
    if (i % 15 == 0) strcpy(res[i - 1], "FizzBuzz");
    else if (i % 3 == 0) strcpy(res[i - 1], "Fizz");
    else if (i % 5 == 0) strcpy(res[i - 1], "Buzz");
    else sprintf(res[i - 1], "%d", i);
}
*return_size = n;
return res;
@mention
if (note >= 16) return strdup("Très bien");
if (note >= 14) return strdup("Bien");
if (note >= 12) return strdup("Assez bien");
if (note >= 10) return strdup("Passable");
return strdup("Ajourné");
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
int x = a, y = b;
while (y != 0) {
    int t = x % y;
    x = y;
    y = t;
}
return a / x * b;
@diviseurs
int c = 0;
for (int d = 1; d <= n; d++) if (n % d == 0) c++;
return c;
@fahrenheit
return c * 9 / 5 + 32;
@parfait
int somme = 0;
for (int d = 1; d < n; d++) if (n % d == 0) somme += d;
return n > 1 && somme == n;
@binaire
char tampon[33];
int i = 32;
tampon[i] = '\0';
do {
    tampon[--i] = '0' + n % 2;
    n /= 2;
} while (n > 0);
return strdup(tampon + i);
@bin-dec
int v = 0;
for (; *s; s++) v = v * 2 + (*s - '0');
return v;
@triangle
if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return strdup("invalide");
if (a == b && b == c) return strdup("équilatéral");
if (a == b || b == c || a == c) return strdup("isocèle");
return strdup("scalène");
@m-ponderee
double total = 0, poids = 0;
for (int i = 0; i < notes_size; i++) {
    total += notes[i] * coefs[i];
    poids += coefs[i];
}
return total / poids;
@m-racine-num
while (n >= 10) {
    int s = 0;
    for (; n > 0; n /= 10) s += n % 10;
    n = s;
}
return n;
@m-facteurs
int* res = malloc(32 * sizeof(int));
int k = 0;
for (int d = 2; d * d <= n; d++)
    while (n % d == 0) {
        res[k++] = d;
        n /= d;
    }
if (n > 1) res[k++] = n;
*return_size = k;
return res;
@m-amis
int sa = 0, sb = 0;
for (int d = 1; d < a; d++) if (a % d == 0) sa += d;
for (int d = 1; d < b; d++) if (b % d == 0) sb += d;
return a != b && sa == b && sb == a;
@m-racine
int bas = 0, haut = n;
while (bas < haut) {
    int milieu = bas + (haut - bas + 1) / 2;
    if ((long long)milieu * milieu <= n) bas = milieu;
    else haut = milieu - 1;
}
return bas;
@m-base
char tampon[33];
int i = 32;
tampon[i] = '\0';
do {
    tampon[--i] = "0123456789ABCDEF"[n % b];
    n /= b;
} while (n > 0);
return strdup(tampon + i);
@m-romain
const int valeurs[] = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
const char* symboles[] = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
char* res = calloc(n / 1000 + 16, 1);
for (int i = 0; i < 13; i++)
    while (n >= valeurs[i]) {
        strcat(res, symboles[i]);
        n -= valeurs[i];
    }
return res;
@m-depuis-romain
const char* lettres = "IVXLCDM";
const int valeurs[] = {1, 5, 10, 50, 100, 500, 1000};
int total = 0;
for (; *s; s++) {
    int x = valeurs[strchr(lettres, s[0]) - lettres];
    int suivant = s[1] ? valeurs[strchr(lettres, s[1]) - lettres] : 0;
    total += x < suivant ? -x : x;
}
return total;
@m-pascal
int* ligne = malloc((n + 1) * sizeof(int));
ligne[0] = 1;
for (int i = 1; i <= n; i++) {
    ligne[i] = 1;
    for (int j = i - 1; j > 0; j--) ligne[j] += ligne[j - 1]; // de droite à gauche : une seule ligne suffit
}
*return_size = n + 1;
return ligne;
@m-pgcd-liste
int g = 0;
for (int i = 0; i < nums_size; i++) {
    int x = nums[i];
    while (x != 0) {
        int t = g % x;
        g = x;
        x = t;
    }
}
return g;
@m-luhn
int total = 0, rang = 0;
for (int i = (int)strlen(s) - 1; i >= 0; i--) {
    if (s[i] == ' ') continue;
    if (!isdigit((unsigned char)s[i])) return false;
    int d = s[i] - '0';
    if (rang % 2 == 1) d *= 2;
    total += d > 9 ? d - 9 : d;
    rang++;
}
return rang >= 2 && total % 10 == 0;
@inverser
int n = strlen(s);
char* res = malloc(n + 1);
for (int i = 0; i < n; i++) res[i] = s[n - 1 - i];
res[n] = '\0';
return res;
@voyelles
int n = 0;
for (; *s; s++) if (strchr("aeiouy", tolower((unsigned char)*s))) n++;
return n;
@capitaliser
char* res = strdup(s);
bool debut = true;
for (char* p = res; *p; p++) {
    *p = debut ? toupper((unsigned char)*p) : tolower((unsigned char)*p);
    debut = *p == ' ';
}
return res;
@mots
int n = 0;
bool dans_mot = false;
for (; *s; s++) {
    bool espace = isspace((unsigned char)*s);
    if (!espace && !dans_mot) n++;
    dans_mot = !espace;
}
return n;
@anagramme
int compte[256] = {0};
for (; *a; a++) if (*a != ' ') compte[tolower((unsigned char)*a)]++;
for (; *b; b++) if (*b != ' ') compte[tolower((unsigned char)*b)]--;
for (int i = 0; i < 256; i++) if (compte[i] != 0) return false;
return true;
@mot-long
const char* best = s;
int taille = 0;
while (*s) {
    int n = strcspn(s, " "); // longueur jusqu'au prochain espace
    if (n > taille) {
        taille = n;
        best = s;
    }
    s += n;
    if (*s) s++;
}
char* res = calloc(taille + 1, 1);
memcpy(res, best, taille);
return res;
@doublons-str
bool vus[256] = {false};
char* res = malloc(strlen(s) + 1);
int k = 0;
for (; *s; s++) {
    unsigned char c = *s;
    if (!vus[c]) {
        vus[c] = true;
        res[k++] = c;
    }
}
res[k] = '\0';
return res;
@snake
char* res = malloc(2 * strlen(s) + 1);
int k = 0;
for (; *s; s++) {
    if (isupper((unsigned char)*s)) res[k++] = '_';
    res[k++] = tolower((unsigned char)*s);
}
res[k] = '\0';
return res;
@s-majuscules
int n = 0;
for (; *s; s++) if (isupper((unsigned char)*s)) n++;
return n;
@s-initiales
char* res = malloc(strlen(nom) + 1);
int k = 0;
char avant = ' ';
for (; *nom; nom++) {
    if (avant == ' ' && *nom != ' ') res[k++] = toupper((unsigned char)*nom);
    avant = *nom;
}
res[k] = '\0';
return res;
@s-sans-voyelles
char* res = malloc(strlen(s) + 1);
int k = 0;
for (; *s; s++) if (!strchr("aeiouy", tolower((unsigned char)*s))) res[k++] = *s;
res[k] = '\0';
return res;
@s-inverser-mots
int n = strlen(s), fin = n, k = 0;
char* res = malloc(n + 1);
for (int i = n - 1; i >= -1; i--) {
    if (i >= 0 && s[i] != ' ') continue;
    memcpy(res + k, s + i + 1, fin - i - 1); // le mot entre i + 1 et fin
    k += fin - i - 1;
    if (i >= 0) res[k++] = ' ';
    fin = i;
}
res[k] = '\0';
return res;
@s-compter-mot
int n = 0, taille = strlen(mot);
while (*texte) {
    int longueur = strcspn(texte, " ");
    if (longueur == taille && taille > 0) {
        int i = 0;
        while (i < taille && tolower((unsigned char)texte[i]) == tolower((unsigned char)mot[i])) i++;
        if (i == taille) n++;
    }
    texte += longueur;
    if (*texte) texte++;
}
return n;
@s-tronquer
if ((int)strlen(s) <= n) return strdup(s);
char* res = malloc(n + 1);
memcpy(res, s, n - 3);
strcpy(res + n - 3, "...");
return res;
@s-somme-chiffres-texte
int total = 0;
for (; *s; s++) if (*s >= '0' && *s <= '9') total += *s - '0';
return total;
@s-alterner-casse
char* res = strdup(s);
for (char* p = res; *p; p++) {
    unsigned char c = *p;
    *p = isupper(c) ? tolower(c) : toupper(c);
}
return res;
@palindrome
int i = 0, j = (int)strlen(s) - 1;
while (i < j) {
    if (!isalnum((unsigned char)s[i])) i++;
    else if (!isalnum((unsigned char)s[j])) j--;
    else if (tolower((unsigned char)s[i++]) != tolower((unsigned char)s[j--])) return false;
}
return true;
@compresser
char* res = malloc(2 * strlen(s) + 12);
int k = 0;
while (*s) {
    int n = 0;
    while (s[n] == s[0]) n++;
    k += sprintf(res + k, "%c%d", s[0], n);
    s += n;
}
res[k] = '\0';
return res;
@unique
int compte[256] = {0};
for (int i = 0; s[i]; i++) compte[(unsigned char)s[i]]++;
for (int i = 0; s[i]; i++) if (compte[(unsigned char)s[i]] == 1) return i;
return -1;
@cesar
char* res = strdup(s);
for (char* p = res; *p; p++) {
    char debut = *p >= 'a' && *p <= 'z' ? 'a' : *p >= 'A' && *p <= 'Z' ? 'A' : 0;
    if (debut) *p = debut + ((*p - debut + k) % 26 + 26) % 26;
}
return res;
@rotation-str
int n = strlen(a);
if (n != (int)strlen(b)) return false;
char* double_a = malloc(2 * n + 1);
strcpy(double_a, a);
strcat(double_a, a);
bool trouve = strstr(double_a, b) != NULL;
free(double_a);
return trouve;
@sous-chaine
if (!*motif) return 0;
int n = 0;
for (const char* p = strstr(s, motif); p; p = strstr(p + 1, motif)) n++;
return n;
@s-pangramme
bool vues[26] = {false};
int n = 0;
for (; *s; s++) {
    int i = tolower((unsigned char)*s) - 'a';
    if (i >= 0 && i < 26 && !vues[i]) {
        vues[i] = true;
        n++;
    }
}
return n == 26;
@s-email
const char* arobase = strchr(s, '@');
if (!arobase || arobase == s || strchr(arobase + 1, '@') || strchr(s, ' ')) return false;
const char* domaine = arobase + 1;
int n = strlen(domaine);
for (int i = 1; i < n - 1; i++) if (domaine[i] == '.') return true;
return false;
@s-decompresser
int total = 0;
for (const char* p = s; *p; p += strspn(p, "0123456789")) total += atoi(++p);
char* res = malloc(total + 1);
int k = 0;
while (*s) {
    char lettre = *s++;
    int nb = atoi(s);
    memset(res + k, lettre, nb);
    k += nb;
    s += strspn(s, "0123456789"); // saute les chiffres déjà lus
}
res[k] = '\0';
return res;
@s-isogramme
bool vues[256] = {false};
for (; *s; s++) {
    if (*s == ' ' || *s == '-') continue;
    int c = tolower((unsigned char)*s);
    if (vues[c]) return false;
    vues[c] = true;
}
return true;
@s-prefixe
int n = strlen(mots[0]);
for (int i = 1; i < mots_size; i++)
    while (strncmp(mots[i], mots[0], n) != 0) n--;
char* res = calloc(n + 1, 1);
memcpy(res, mots[0], n);
return res;
@s-slug
char* res = malloc(strlen(titre) + 1);
int k = 0;
for (; *titre; titre++) {
    char c = tolower((unsigned char)*titre);
    if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) res[k++] = c;
    else if (k > 0 && res[k - 1] != '-') res[k++] = '-';
}
if (k > 0 && res[k - 1] == '-') k--;
res[k] = '\0';
return res;
@moyenne
if (nums_size == 0) return 0;
double somme = 0;
for (int i = 0; i < nums_size; i++) somme += nums[i];
return somme / nums_size;
@indice-min
int best = 0;
for (int i = 1; i < nums_size; i++) if (nums[i] < nums[best]) best = i;
return best;
@occurrences
int n = 0;
for (int i = 0; i < nums_size; i++) if (nums[i] == x) n++;
return n;
@inverser-tab
int* res = malloc((nums_size + 1) * sizeof(int));
for (int i = 0; i < nums_size; i++) res[i] = nums[nums_size - 1 - i];
*return_size = nums_size;
return res;
@est-trie
for (int i = 0; i + 1 < nums_size; i++) if (nums[i] > nums[i + 1]) return false;
return true;
@doublons
int* res = malloc((nums_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < nums_size; i++) {
    bool vu = false;
    for (int j = 0; j < k && !vu; j++) vu = res[j] == nums[i];
    if (!vu) res[k++] = nums[i];
}
*return_size = k;
return res;
@zeros
int* res = calloc(nums_size + 1, sizeof(int)); // calloc remplit de zéros
int k = 0;
for (int i = 0; i < nums_size; i++) if (nums[i] != 0) res[k++] = nums[i];
*return_size = nums_size;
return res;
@intersection
int* res = malloc((a_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < a_size; i++) {
    bool dans_b = false;
    for (int j = 0; j < b_size; j++) if (b[j] == a[i]) dans_b = true;
    if (!dans_b) continue;
    int p = 0;
    while (p < k && res[p] < a[i]) p++;
    if (p < k && res[p] == a[i]) continue;                      // déjà présent
    memmove(res + p + 1, res + p, (k - p) * sizeof(int));       // insère à sa place, le tableau reste trié
    res[p] = a[i];
    k++;
}
*return_size = k;
return res;
@manquant
int total = nums_size * (nums_size + 1) / 2;
for (int i = 0; i < nums_size; i++) total -= nums[i];
return total;
@paires
int n = 0;
for (int i = 0; i < nums_size; i++)
    for (int j = i + 1; j < nums_size; j++)
        if (nums[i] + nums[j] == cible) n++;
return n;
@diagonale
int s = 0;
for (int i = 0; i < m_size; i++) s += m[i][i];
return s;
@t-pairs
int* res = malloc((nums_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < nums_size; i++) if (nums[i] % 2 == 0) res[k++] = nums[i];
*return_size = k;
return res;
@t-cumul
int* res = malloc((nums_size + 1) * sizeof(int));
int total = 0;
for (int i = 0; i < nums_size; i++) res[i] = total += nums[i];
*return_size = nums_size;
return res;
@t-ecart
int mini = nums[0], maxi = nums[0];
for (int i = 1; i < nums_size; i++) {
    if (nums[i] < mini) mini = nums[i];
    if (nums[i] > maxi) maxi = nums[i];
}
return maxi - mini;
@t-superieurs
int n = 0;
for (int i = 0; i < nums_size; i++) if (nums[i] > x) n++;
return n;
@t-sommes-lignes
int* res = calloc(m_size + 1, sizeof(int));
for (int i = 0; i < m_size; i++)
    for (int j = 0; j < m_col_size[i]; j++) res[i] += m[i][j];
*return_size = m_size;
return res;
@t-max-matrice
int meilleur = m[0][0];
for (int i = 0; i < m_size; i++)
    for (int j = 0; j < m_col_size[i]; j++)
        if (m[i][j] > meilleur) meilleur = m[i][j];
return meilleur;
@fusion
int* res = malloc((a_size + b_size + 1) * sizeof(int));
int i = 0, j = 0, k = 0;
while (i < a_size || j < b_size) {
    if (j == b_size || (i < a_size && a[i] <= b[j])) res[k++] = a[i++];
    else res[k++] = b[j++];
}
*return_size = k;
return res;
@two-sum
int* res = malloc(2 * sizeof(int));
*return_size = 0;
for (int j = 1; j < nums_size; j++)
    for (int i = 0; i < j; i++)
        if (nums[i] + nums[j] == cible) {
            res[0] = i;
            res[1] = j;
            *return_size = 2;
            return res;
        }
return res;
@rotation
int* res = malloc((nums_size + 1) * sizeof(int));
for (int i = 0; i < nums_size; i++) res[(i + k) % nums_size] = nums[i];
*return_size = nums_size;
return res;
@second
bool a_premier = false, a_second = false;
int premier = 0, second = 0;
for (int i = 0; i < nums_size; i++) {
    int x = nums[i];
    if (!a_premier || x > premier) {
        second = premier;
        a_second = a_premier;
        premier = x;
        a_premier = true;
    } else if (x != premier && (!a_second || x > second)) {
        second = x;
        a_second = true;
    }
}
return a_second ? second : -1;
@majoritaire
int cand = 0, n = 0;
for (int i = 0; i < nums_size; i++) {
    if (n == 0) cand = nums[i];
    n += nums[i] == cand ? 1 : -1;
}
return cand;
@transposer
int colonnes = m_size > 0 ? m_col_size[0] : 0;
int** res = malloc((colonnes + 1) * sizeof(int*));
*return_col_sizes = malloc((colonnes + 1) * sizeof(int));
for (int j = 0; j < colonnes; j++) {
    res[j] = malloc(m_size * sizeof(int));
    for (int i = 0; i < m_size; i++) res[j][i] = m[i][j];
    (*return_col_sizes)[j] = m_size;
}
*return_size = colonnes;
return res;
@t-plus-proche
int meilleur = nums[0];
for (int i = 1; i < nums_size; i++) {
    int d = abs(nums[i] - x), dm = abs(meilleur - x);
    if (d < dm || (d == dm && nums[i] < meilleur)) meilleur = nums[i];
}
return meilleur;
@t-serie
int meilleure = 0, courante = 0;
for (int i = 0; i < nums_size; i++) {
    courante = i > 0 && nums[i] == nums[i - 1] ? courante + 1 : 1;
    if (courante > meilleure) meilleure = courante;
}
return meilleure;
@t-rotation-gauche
int* res = malloc((nums_size + 1) * sizeof(int));
for (int i = 0; i < nums_size; i++) res[i] = nums[(i + k) % nums_size];
*return_size = nums_size;
return res;
@t-entrelacer
int* res = malloc((a_size + b_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < a_size || i < b_size; i++) {
    if (i < a_size) res[k++] = a[i];
    if (i < b_size) res[k++] = b[i];
}
*return_size = k;
return res;
@t-pic
for (int i = 0; i < nums_size; i++) {
    bool gauche = i == 0 || nums[i] > nums[i - 1];
    bool droite = i == nums_size - 1 || nums[i] > nums[i + 1];
    if (gauche && droite) return i;
}
return -1;
@t-glissante
double* res = malloc((nums_size + 1) * sizeof(double));
int somme = 0, n = 0;
for (int i = 0; i < nums_size; i++) {
    somme += nums[i];
    if (i >= k) somme -= nums[i - k];
    if (i >= k - 1) res[n++] = (double)somme / k;
}
*return_size = n;
return res;
@kadane
int best = nums[0], cur = nums[0];
for (int i = 1; i < nums_size; i++) {
    cur = cur > 0 ? cur + nums[i] : nums[i];
    if (cur > best) best = cur;
}
return best;
@produit
int* res = malloc((nums_size + 1) * sizeof(int));
int g = 1, d = 1;
for (int i = 0; i < nums_size; i++) {
    res[i] = g;
    g *= nums[i];
}
for (int i = nums_size - 1; i >= 0; i--) {
    res[i] *= d;
    d *= nums[i];
}
*return_size = nums_size;
return res;
@spirale
int haut = 0, bas = m_size - 1, g = 0, d = m_col_size[0] - 1, k = 0;
int* res = malloc(m_size * m_col_size[0] * sizeof(int));
while (haut <= bas && g <= d) {
    for (int j = g; j <= d; j++) res[k++] = m[haut][j];
    haut++;
    for (int i = haut; i <= bas; i++) res[k++] = m[i][d];
    d--;
    if (haut <= bas) {
        for (int j = d; j >= g; j--) res[k++] = m[bas][j];
        bas--;
    }
    if (g <= d) {
        for (int i = bas; i >= haut; i--) res[k++] = m[i][g];
        g++;
    }
}
*return_size = k;
return res;
@d-tous-differents
for (int i = 0; i < nums_size; i++)
    for (int j = 0; j < i; j++)
        if (nums[i] == nums[j]) return false;
return true;
@d-scrabble
//                    a  b  c  d  e  f  g  h  i  j  k   l  m  n  o  p  q  r  s  t  u  v  w   x   y   z
const int points[] = {1, 3, 3, 2, 1, 4, 2, 4, 1, 8, 10, 1, 2, 1, 1, 3, 8, 1, 1, 1, 1, 4, 10, 10, 10, 10};
int total = 0;
for (; *mot; mot++) {
    int i = tolower((unsigned char)*mot) - 'a';
    if (i >= 0 && i < 26) total += points[i];
}
return total;
@d-mode
int best = nums[0], maxi = 0;
for (int i = 0; i < nums_size; i++) {
    int n = 0;
    for (int j = 0; j < nums_size; j++) if (nums[j] == nums[i]) n++;
    if (n > maxi || (n == maxi && nums[i] < best)) {
        maxi = n;
        best = nums[i];
    }
}
return best;
@d-mot-repete
char* copie = strdup(s);
for (char* p = copie; *p; p++) *p = tolower((unsigned char)*p);
const char** vus = malloc((strlen(s) + 1) * sizeof(char*));
int n = 0;
for (char* mot = strtok(copie, " "); mot; mot = strtok(NULL, " ")) {
    for (int i = 0; i < n; i++)
        if (strcmp(vus[i], mot) == 0) {
            char* res = strdup(mot);
            free(vus);
            free(copie);
            return res;
        }
    vus[n++] = mot;
}
free(vus);
free(copie);
return strdup("");
@d-communs3
int* res = malloc((a_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < a_size; i++) {
    bool dans_b = false, dans_c = false;
    for (int j = 0; j < b_size; j++) if (b[j] == a[i]) dans_b = true;
    for (int j = 0; j < c_size; j++) if (c[j] == a[i]) dans_c = true;
    if (!dans_b || !dans_c) continue;
    int p = 0;
    while (p < k && res[p] < a[i]) p++;
    if (p < k && res[p] == a[i]) continue;
    memmove(res + p + 1, res + p, (k - p) * sizeof(int));
    res[p] = a[i];
    k++;
}
*return_size = k;
return res;
@d-diff-sym
int* res = malloc((a_size + b_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < a_size + b_size; i++) {
    bool de_a = i < a_size;
    int x = de_a ? a[i] : b[i - a_size];
    const int* autre = de_a ? b : a;
    int taille = de_a ? b_size : a_size;
    bool commun = false;
    for (int j = 0; j < taille; j++) if (autre[j] == x) commun = true;
    if (commun) continue;
    int p = 0;
    while (p < k && res[p] < x) p++;
    if (p < k && res[p] == x) continue;
    memmove(res + p + 1, res + p, (k - p) * sizeof(int));
    res[p] = x;
    k++;
}
*return_size = k;
return res;
@sim-ascenseur
int position = 0, total = 0;
for (int i = 0; i < etages_size; i++) {
    total += abs(etages[i] - position);
    position = etages[i];
}
return total;
@sim-robot
int* res = calloc(2, sizeof(int));
for (; *cmds; cmds++) {
    switch (*cmds) {
        case 'U': res[1]++; break;
        case 'D': res[1]--; break;
        case 'R': res[0]++; break;
        case 'L': res[0]--; break;
    }
}
*return_size = 2;
return res;
@sim-panier
double total = 0;
for (int i = 0; i < prix_size; i++) total += prix[i] * qte[i];
return total > 100 ? total * 0.9 : total;
@sim-stats
int* res = malloc(3 * sizeof(int));
res[0] = res[1] = notes[0];
res[2] = 0;
for (int i = 0; i < notes_size; i++) {
    if (notes[i] < res[0]) res[0] = notes[i];
    if (notes[i] > res[1]) res[1] = notes[i];
    if (notes[i] >= 10) res[2]++;
}
*return_size = 3;
return res;
@sim-points
int total = 0;
for (int i = 0; i < resultats_size; i++) {
    if (resultats[i][0] == 'V') total += 3;
    else if (resultats[i][0] == 'N') total += 1;
}
return total;
@sim-monnaie
const int coupures[] = {50, 20, 10, 5, 2, 1};
int reste = paye - prix, k = 0;
int* res = malloc((reste + 1) * sizeof(int));
for (int i = 0; i < 6; i++)
    for (; reste >= coupures[i]; reste -= coupures[i]) res[k++] = coupures[i];
*return_size = k;
return res;
@sim-stock
int stock = initial;
for (int i = 0; i < mouvements_size; i++) if (stock + mouvements[i] >= 0) stock += mouvements[i];
return stock;
@sim-parking
if (minutes <= 30) return 0;
int prix = 2 * ((minutes - 30 + 59) / 60);
return prix > 20 ? 20 : prix;
@sim-banque
int solde = 0;
for (int i = 0; i < operations_size; i++) {
    char sorte[32];
    int montant;
    if (sscanf(operations[i], "%31s %d", sorte, &montant) != 2) continue;
    if (strcmp(sorte, "depot") == 0) solde += montant;
    else if (montant <= solde) solde -= montant;
}
return solde;
@sim-guichets
int* libre = calloc(guichets, sizeof(int));
int dernier = 0;
for (int i = 0; i < durees_size; i++) {
    int m = 0;
    for (int g = 1; g < guichets; g++) if (libre[g] < libre[m]) m = g;
    libre[m] += durees[i];
    if (libre[m] > dernier) dernier = libre[m];
}
free(libre);
return dernier;
@bits-actif
return ((n >> k) & 1) == 1;
@bits-uns
int c = 0;
for (; n > 0; n >>= 1) c += n & 1;
return c;
@bits-basculer
return n ^ (1 << k);
@kieme
for (int i = 0; i < nums_size; i++) {
    int plus_petits = 0, egaux = 0;
    for (int j = 0; j < nums_size; j++) {
        if (nums[j] < nums[i]) plus_petits++;
        else if (nums[j] == nums[i]) egaux++;
    }
    if (plus_petits < k && k <= plus_petits + egaux) return nums[i];
}
return -1;
@dicho
int g = 0, d = nums_size - 1;
while (g <= d) {
    int m = g + (d - g) / 2;
    if (nums[m] == x) return m;
    if (nums[m] < x) g = m + 1;
    else d = m - 1;
}
return -1;
@tri-bulles
int* a = malloc((nums_size + 1) * sizeof(int));
memcpy(a, nums, nums_size * sizeof(int));
for (int i = 0; i < nums_size; i++)
    for (int j = 0; j < nums_size - 1 - i; j++)
        if (a[j] > a[j + 1]) {
            int t = a[j];
            a[j] = a[j + 1];
            a[j + 1] = t;
        }
*return_size = nums_size;
return a;
@tri-selection
int* a = malloc((nums_size + 1) * sizeof(int));
memcpy(a, nums, nums_size * sizeof(int));
for (int i = 0; i < nums_size; i++) {
    int m = i;
    for (int j = i + 1; j < nums_size; j++) if (a[j] < a[m]) m = j;
    int t = a[i];
    a[i] = a[m];
    a[m] = t;
}
*return_size = nums_size;
return a;
@tri-insertion
int* a = malloc((nums_size + 1) * sizeof(int));
for (int i = 0; i < nums_size; i++) {
    int j = i - 1;
    while (j >= 0 && a[j] > nums[i]) {
        a[j + 1] = a[j];
        j--;
    }
    a[j + 1] = nums[i];
}
*return_size = nums_size;
return a;
@borne-inf
int g = 0, d = nums_size;
while (g < d) {
    int m = g + (d - g) / 2;
    if (nums[m] < x) g = m + 1;
    else d = m;
}
return g;
@hanoi
// Version sans récursion : le coup numéro i se déduit des bits de i.
int total = (1 << n) - 1;
char** res = malloc((total + 1) * sizeof(char*));
const char* noms = n % 2 == 1 ? "ABC" : "ACB";
for (int i = 1; i <= total; i++) {
    res[i - 1] = malloc(5);
    sprintf(res[i - 1], "%c->%c", noms[(i & (i - 1)) % 3], noms[((i | (i - 1)) + 1) % 3]);
}
*return_size = total;
return res;
@tri-fusion
int* res = malloc((nums_size + 1) * sizeof(int));
*return_size = nums_size;
if (nums_size <= 1) {
    if (nums_size == 1) res[0] = nums[0];
    return res;
}
int m = nums_size / 2, ng, nd;
int* g = tri_fusion(nums, m, &ng);
int* d = tri_fusion(nums + m, nums_size - m, &nd);
int i = 0, j = 0, k = 0;
while (i < ng || j < nd) {
    if (j == nd || (i < ng && g[i] <= d[j])) res[k++] = g[i++];
    else res[k++] = d[j++];
}
free(g);
free(d);
return res;
@tri-rapide
int* res = malloc((nums_size + 1) * sizeof(int));
*return_size = nums_size;
if (nums_size == 0) return res;
int pivot = nums[nums_size / 2], np = 0, ng = 0, k = 0, taille;
int* petits = malloc(nums_size * sizeof(int));
int* grands = malloc(nums_size * sizeof(int));
for (int i = 0; i < nums_size; i++) {
    if (nums[i] < pivot) petits[np++] = nums[i];
    else if (nums[i] > pivot) grands[ng++] = nums[i];
}
int* gauche = tri_rapide(petits, np, &taille);
int* droite = tri_rapide(grands, ng, &taille);
memcpy(res, gauche, np * sizeof(int));
for (k = np; k < nums_size - ng; k++) res[k] = pivot;
memcpy(res + k, droite, ng * sizeof(int));
free(petits);
free(grands);
free(gauche);
free(droite);
return res;
@permutations
int n = strlen(s), total = 1, k = 0;
for (int i = 2; i <= n; i++) total *= i;
char** res = malloc((total + 1) * sizeof(char*));
char* a = strdup(s);
for (int i = 1; i < n; i++) // tri par insertion : on part de la plus petite permutation
    for (int j = i; j > 0 && a[j - 1] > a[j]; j--) {
        char t = a[j];
        a[j] = a[j - 1];
        a[j - 1] = t;
    }
while (true) {
    res[k++] = strdup(a);
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;     // dernière montée
    if (i < 0) break;
    int j = n - 1;
    while (a[j] <= a[i]) j--;                   // dernier caractère plus grand
    char t = a[i];
    a[i] = a[j];
    a[j] = t;
    for (int g = i + 1, d = n - 1; g < d; g++, d--) { // on renverse la fin
        t = a[g];
        a[g] = a[d];
        a[d] = t;
    }
}
free(a);
*return_size = k;
return res;
@sous-ensembles
int total = 1 << nums_size;
int** res = malloc(total * sizeof(int*));
*return_col_sizes = malloc(total * sizeof(int));
for (int masque = 0; masque < total; masque++) { // le bit i du masque dit si nums[i] est pris
    res[masque] = malloc((nums_size + 1) * sizeof(int));
    int k = 0;
    for (int i = 0; i < nums_size; i++) if (masque >> i & 1) res[masque][k++] = nums[i];
    (*return_col_sizes)[masque] = k;
}
*return_size = total;
return res;
@iles
int h = grille_size, w = grille_col_size[0], n = 0;
bool* vu = calloc(h * w, sizeof(bool));
int* pile = malloc((4 * h * w + 1) * sizeof(int)); // chaque case est numérotée i * w + j
for (int depart = 0; depart < h * w; depart++) {
    if (vu[depart] || grille[depart / w][depart % w] != 1) continue;
    n++;
    int k = 0;
    pile[k++] = depart;
    vu[depart] = true;
    while (k > 0) {
        int c = pile[--k];
        const int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
        for (int d = 0; d < 4; d++) {
            int i = c / w + di[d], j = c % w + dj[d];
            if (i < 0 || j < 0 || i >= h || j >= w || vu[i * w + j] || grille[i][j] != 1) continue;
            vu[i * w + j] = true;
            pile[k++] = i * w + j;
        }
    }
}
free(vu);
free(pile);
return n;
@bfs-grille
int h = grille_size, w = grille_col_size[0];
if (grille[0][0] == 1 || grille[h - 1][w - 1] == 1) return -1;
int* dist = malloc(h * w * sizeof(int));
int* file = malloc(h * w * sizeof(int));
for (int c = 0; c < h * w; c++) dist[c] = -1;
int debut = 0, fin = 0;
file[fin++] = 0;
dist[0] = 0;
while (debut < fin) {
    int c = file[debut++];
    const int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
    for (int d = 0; d < 4; d++) {
        int i = c / w + di[d], j = c % w + dj[d];
        if (i < 0 || j < 0 || i >= h || j >= w || grille[i][j] == 1 || dist[i * w + j] != -1) continue;
        dist[i * w + j] = dist[c] + 1;
        file[fin++] = i * w + j;
    }
}
int res = dist[h * w - 1];
free(dist);
free(file);
return res;
@premier-doublon
for (int i = 1; i < nums_size; i++)
    for (int j = 0; j < i; j++)
        if (nums[i] == nums[j]) return nums[i];
return -1;
@parentheses
char* pile = malloc(strlen(s) + 1);
int k = 0;
bool valide = true;
for (; *s && valide; s++) {
    if (*s == '(') pile[k++] = ')';             // on empile la fermante attendue
    else if (*s == '[') pile[k++] = ']';
    else if (*s == '{') pile[k++] = '}';
    else if (strchr(")]}", *s)) valide = k > 0 && pile[--k] == *s;
}
free(pile);
return valide && k == 0;
@rpn
int* pile = malloc((tokens_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < tokens_size; i++) {
    const char* t = tokens[i];
    if (strlen(t) > 1 || isdigit((unsigned char)t[0])) {
        pile[k++] = atoi(t);
        continue;
    }
    int b = pile[--k], a = pile[--k];
    pile[k++] = t[0] == '+' ? a + b : t[0] == '-' ? a - b : t[0] == '*' ? a * b : a / b;
}
int res = pile[0];
free(pile);
return res;
@josephus
int survivant = 0; // position du survivant dans un cercle d'une personne
for (int taille = 2; taille <= n; taille++) survivant = (survivant + k) % taille;
return survivant + 1;
@groupes-anagrammes
int groupes = 0;
for (int i = 0; i < mots_size; i++) {
    bool nouveau = true;
    for (int j = 0; j < i && nouveau; j++) {
        int compte[256] = {0};
        for (const char* p = mots[i]; *p; p++) compte[(unsigned char)*p]++;
        for (const char* p = mots[j]; *p; p++) compte[(unsigned char)*p]--;
        bool pareil = true;
        for (int c = 0; c < 256; c++) if (compte[c] != 0) pareil = false;
        if (pareil) nouveau = false;
    }
    if (nouveau) groupes++;
}
return groupes;
@top-k
int* cles = malloc((nums_size + 1) * sizeof(int));
int* freq = calloc(nums_size + 1, sizeof(int));
int n = 0;
for (int i = 0; i < nums_size; i++) {
    int p = 0;
    while (p < n && cles[p] != nums[i]) p++;
    if (p == n) cles[n++] = nums[i];
    freq[p]++;
}
for (int i = 0; i < n; i++) // tri : fréquence décroissante, puis valeur croissante
    for (int j = i + 1; j < n; j++)
        if (freq[j] > freq[i] || (freq[j] == freq[i] && cles[j] < cles[i])) {
            int t = cles[i]; cles[i] = cles[j]; cles[j] = t;
            t = freq[i]; freq[i] = freq[j]; freq[j] = t;
        }
free(freq);
*return_size = k < n ? k : n;
return cles;
@bfs
bool* lien = calloc(n * n, sizeof(bool)); // lien[a * n + b] : a et b sont voisins
for (int i = 0; i < aretes_size; i++) {
    int a = aretes[i][0], b = aretes[i][1];
    lien[a * n + b] = lien[b * n + a] = true;
}
bool* vus = calloc(n, sizeof(bool));
int* ordre = malloc((n + 1) * sizeof(int));
int fin = 0;
ordre[fin++] = depart;
vus[depart] = true;
for (int debut = 0; debut < fin; debut++)
    for (int y = 0; y < n; y++)
        if (lien[ordre[debut] * n + y] && !vus[y]) {
            vus[y] = true;
            ordre[fin++] = y;
        }
free(lien);
free(vus);
*return_size = fin;
return ordre;
@hauteur
int best = 0;
for (int i = 0; i < parents_size; i++) {
    int d = 1;
    for (int j = i; parents[j] != -1; j = parents[j]) d++;
    if (d > best) best = d;
}
return best;
@chemin
char* res = calloc(strlen(chemin) + 2, 1);
char* copie = strdup(chemin);
for (char* p = strtok(copie, "/"); p; p = strtok(NULL, "/")) {
    if (strcmp(p, "..") == 0) {
        char* dernier = strrchr(res, '/');
        if (dernier) *dernier = '\0';           // retire le dernier dossier
    } else if (strcmp(p, ".") != 0) {
        strcat(res, "/");
        strcat(res, p);
    }
}
free(copie);
if (!*res) strcpy(res, "/");
return res;
@next-greater
int* res = malloc((nums_size + 1) * sizeof(int));
int* pile = malloc((nums_size + 1) * sizeof(int));
int k = 0;
for (int i = 0; i < nums_size; i++) {
    res[i] = -1;
    while (k > 0 && nums[pile[k - 1]] < nums[i]) res[pile[--k]] = nums[i];
    pile[k++] = i;
}
free(pile);
*return_size = nums_size;
return res;
@composantes
int* parent = malloc((n + 1) * sizeof(int));
for (int i = 0; i < n; i++) parent[i] = i;
int comp = n;
for (int i = 0; i < aretes_size; i++) {
    int ra = aretes[i][0], rb = aretes[i][1];
    while (parent[ra] != ra) ra = parent[ra];
    while (parent[rb] != rb) rb = parent[rb];
    if (ra != rb) {
        parent[ra] = rb;
        comp--;
    }
}
free(parent);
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
long long* dp = malloc(colonnes * sizeof(long long));
for (int j = 0; j < colonnes; j++) dp[j] = 1;
for (int i = 1; i < lignes; i++)
    for (int j = 1; j < colonnes; j++) dp[j] += dp[j - 1];
long long res = dp[colonnes - 1];
free(dp);
return res;
@voleur
int avant = 0, cur = 0;
for (int i = 0; i < nums_size; i++) {
    int t = avant + nums[i] > cur ? avant + nums[i] : cur;
    avant = cur;
    cur = t;
}
return cur;
@monnaie
int infini = montant + 1;
int* dp = malloc((montant + 1) * sizeof(int));
dp[0] = 0;
for (int m = 1; m <= montant; m++) {
    dp[m] = infini;
    for (int i = 0; i < pieces_size; i++)
        if (pieces[i] <= m && dp[m - pieces[i]] + 1 < dp[m]) dp[m] = dp[m - pieces[i]] + 1;
}
int res = dp[montant] == infini ? -1 : dp[montant];
free(dp);
return res;
@lcs
int na = strlen(a), nb = strlen(b);
int* dp = calloc((na + 1) * (nb + 1), sizeof(int)); // tableau à deux dimensions rangé ligne après ligne
#define DP(i, j) dp[(i) * (nb + 1) + (j)]
for (int i = 1; i <= na; i++)
    for (int j = 1; j <= nb; j++) {
        if (a[i - 1] == b[j - 1]) DP(i, j) = DP(i - 1, j - 1) + 1;
        else DP(i, j) = DP(i - 1, j) > DP(i, j - 1) ? DP(i - 1, j) : DP(i, j - 1);
    }
int res = DP(na, nb);
#undef DP
free(dp);
return res;
@sac
int* dp = calloc(capacite + 1, sizeof(int));
for (int i = 0; i < poids_size; i++)
    for (int c = capacite; c >= poids[i]; c--) {
        int avec = dp[c - poids[i]] + valeurs[i];
        if (avec > dp[c]) dp[c] = avec;
    }
int res = dp[capacite];
free(dp);
return res;
@lis
int* dp = malloc((nums_size + 1) * sizeof(int));
int best = 0;
for (int i = 0; i < nums_size; i++) {
    dp[i] = 1;
    for (int j = 0; j < i; j++) if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
    if (dp[i] > best) best = dp[i];
}
free(dp);
return best;
@levenshtein
int na = strlen(a), nb = strlen(b);
int* ligne = malloc((nb + 1) * sizeof(int)); // une seule ligne du tableau suffit
for (int j = 0; j <= nb; j++) ligne[j] = j;
for (int i = 1; i <= na; i++) {
    int diagonale = ligne[0];
    ligne[0] = i;
    for (int j = 1; j <= nb; j++) {
        int mini = diagonale + (a[i - 1] == b[j - 1] ? 0 : 1);
        if (ligne[j] + 1 < mini) mini = ligne[j] + 1;
        if (ligne[j - 1] + 1 < mini) mini = ligne[j - 1] + 1;
        diagonale = ligne[j];
        ligne[j] = mini;
    }
}
int res = ligne[nb];
free(ligne);
return res;
`);
