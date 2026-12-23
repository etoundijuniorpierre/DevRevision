/* C, mémoire en C, C++ et Rust : programmes complets, pièges d'exécution, réflexes de sûreté. */
(function () {
  const R = String.raw;
  const { q, t, out } = RD.dsl;
  const io = (lang) => (id, lvl, title, desc, tests, sol, explain) => ({ id, kind: 'io', lang, lvl, title, desc, t: tests, sol: sol.replace(/^\n/, ''), explain });
  const o = (lang) => (id, lvl, title, code, ans, explain) => out(id, lvl, title, lang, code, ans, explain);

  // ===================================================================== C
  const c = io('c'), co = o('c');
  RD.extend('c-lang', [
    c('inverser', 1, 'Lire une ligne proprement', 'Lisez une ligne (100 caractères au plus) avec `fgets`, retirez le retour à la ligne, puis affichez-la à l\'envers.',
      [['bonjour\n', 'ruojnob'], ['a b\n', 'b a']], R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[102];
    if (!fgets(s, sizeof s, stdin)) return 1;
    s[strcspn(s, "\r\n")] = '\0';
    for (size_t i = strlen(s); i > 0; i--) putchar(s[i - 1]);
    putchar('\n');
    return 0;
}`, '`fgets` connaît la taille du tableau : il ne déborde pas, contrairement à `gets` (retiré du langage) et à `scanf("%s")`. `strcspn` trouve la fin de ligne, qu\'elle existe ou non. La boucle compte de `n` à 1, car un `size_t` ne peut pas descendre sous 0.'),
    c('struct-tri', 2, 'Trier des structures avec qsort', 'Première ligne : n (100 au plus). Puis n lignes `nom note` (nom de 19 lettres au plus). Affichez les noms par note décroissante ; à égalité, par ordre alphabétique.',
      [['3\nzoe 12\nawa 15\nbob 12\n', 'awa\nbob\nzoe'], ['1\nx 1\n', 'x']], R`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char nom[20]; int note; } Eleve;

static int comparer(const void *pa, const void *pb) {
    const Eleve *a = pa, *b = pb;
    if (a->note != b->note) return (a->note < b->note) - (a->note > b->note);
    return strcmp(a->nom, b->nom);
}

int main(void) {
    int n;
    Eleve l[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%19s %d", l[i].nom, &l[i].note) != 2) return 1;
    qsort(l, n, sizeof l[0], comparer);
    for (int i = 0; i < n; i++) puts(l[i].nom);
    return 0;
}`, '`qsort` ne connaît que des octets : la fonction reçoit des `const void *`. N\'écrivez pas `b->note - a->note` : la soustraction peut dépasser la capacité d\'un `int`. `%19s` laisse la place du `\\0`.'),
    c('pointeur-fonction', 2, 'Une calculatrice à pointeurs de fonctions', 'Chaque ligne vaut `a op b` avec `+`, `-` ou `*`. Placez les opérations dans un tableau de structures `{ char op; int (*f)(int, int); }`. Affichez chaque résultat, ou `?`.',
      [['2 + 3\n4 * 5\n1 % 2\n', '5\n20\n?'], ['1 - 9\n', '-8']], R`
#include <stdio.h>

static int plus(int a, int b) { return a + b; }
static int moins(int a, int b) { return a - b; }
static int fois(int a, int b) { return a * b; }

static const struct { char op; int (*f)(int, int); } TABLE[] = {
    {'+', plus}, {'-', moins}, {'*', fois},
};

int main(void) {
    int a, b;
    char op;
    while (scanf("%d %c %d", &a, &op, &b) == 3) {
        int trouve = 0;
        for (size_t i = 0; i < sizeof TABLE / sizeof TABLE[0]; i++)
            if (TABLE[i].op == op) { printf("%d\n", TABLE[i].f(a, b)); trouve = 1; }
        if (!trouve) puts("?");
    }
    return 0;
}`, '`int (*f)(int, int)` : f est un **pointeur** vers une fonction. Sans les parenthèses, ce serait une fonction qui renvoie un `int *`. Ajouter une opération, c\'est ajouter une ligne à la table.'),
    c('strtol', 2, 'Convertir sans se faire piéger', 'Pour chaque mot lu, affichez `ok N` si c\'est **entièrement** un entier, sinon `invalide`. Utilisez `strtol`, pas `atoi`.',
      [['42 -7 12abc abc\n', 'ok 42\nok -7\ninvalide\ninvalide'], ['0\n', 'ok 0']], R`
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char mot[64];
    while (scanf("%63s", mot) == 1) {
        char *fin;
        errno = 0;
        long v = strtol(mot, &fin, 10);
        if (fin == mot || *fin != '\0' || errno == ERANGE) puts("invalide");
        else printf("ok %ld\n", v);
    }
    return 0;
}`, '`atoi("abc")` renvoie 0, comme `atoi("0")` : impossible de voir l\'erreur. `strtol` donne l\'endroit où la lecture s\'est arrêtée.'),
    c('csv', 2, 'Découper une ligne avec strtok', 'Chaque ligne vaut `nom;ville;age`. Affichez `nom (age)` pour les personnes majeures.',
      [['Awa;Dakar;30\nLeo;Paris;12\nNoe;Lyon;18\n', 'Awa (30)\nNoe (18)'], ['X;Y;3\n', '']], R`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char l[256];
    while (fgets(l, sizeof l, stdin)) {
        char *nom = strtok(l, ";\r\n");
        char *ville = strtok(NULL, ";\r\n");
        char *age = strtok(NULL, ";\r\n");
        if (nom && ville && age && atoi(age) >= 18) printf("%s (%s)\n", nom, age);
    }
    return 0;
}`, '`strtok` **modifie** la chaîne (il y écrit des `\\0`) et garde un état caché : jamais sur une constante, jamais dans deux boucles imbriquées (`strtok_r` existe pour cela). Il saute aussi les champs vides.'),
    c('bits', 3, 'Des réglages rangés dans un entier', 'Commandes : `on i`, `off i`, `bascule i` (i de 0 à 7) sur un octet qui vaut 0 au départ. Affichez l\'octet en hexadécimal sur deux chiffres (`0x0A`) après chaque commande.',
      [['on 1\non 3\noff 1\nbascule 0\n', '0x02\n0x0A\n0x08\n0x09'], ['bascule 7\n', '0x80']], R`
#include <stdint.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    char cmd[16];
    int i;
    uint8_t r = 0;
    while (scanf("%15s %d", cmd, &i) == 2) {
        uint8_t masque = (uint8_t)(1u << i);
        if (strcmp(cmd, "on") == 0) r |= masque;
        else if (strcmp(cmd, "off") == 0) r &= (uint8_t)~masque;
        else r ^= masque;
        printf("0x%02X\n", r);
    }
    return 0;
}`, '`|=` allume, `&= ~` éteint, `^=` inverse. C\'est exactement ainsi que l\'on commande une broche d\'un microcontrôleur.'),
    c('file-circulaire', 3, 'Une file circulaire', 'Une file de **4** places. Commandes : `+ n` (ajoute, ou affiche `pleine`), `-` (retire et affiche, ou `vide`).',
      [['+ 1\n+ 2\n-\n+ 3\n+ 4\n+ 5\n+ 6\n-\n', '1\npleine\n2'], ['-\n', 'vide']], R`
#include <stdio.h>

#define TAILLE 4

typedef struct { int cases[TAILLE]; int tete, n; } File;

static int ajouter(File *f, int v) {
    if (f->n == TAILLE) return 0;
    f->cases[(f->tete + f->n) % TAILLE] = v;
    f->n++;
    return 1;
}

static int retirer(File *f, int *v) {
    if (f->n == 0) return 0;
    *v = f->cases[f->tete];
    f->tete = (f->tete + 1) % TAILLE;
    f->n--;
    return 1;
}

int main(void) {
    File f = {0};
    char op;
    int v;
    while (scanf(" %c", &op) == 1) {
        if (op == '+') {
            if (scanf("%d", &v) != 1) return 1;
            if (!ajouter(&f, v)) puts("pleine");
        } else if (retirer(&f, &v)) printf("%d\n", v);
        else puts("vide");
    }
    return 0;
}`, 'Aucun `malloc`, aucun décalage : la mémoire est fixe et chaque opération est O(1). C\'est la structure des pilotes, du son et des ports série. L\'espace dans `" %c"` saute les fins de ligne.'),
    c('variante', 3, 'Une valeur de type variable', 'Une valeur est soit un entier (`i 5`), soit un texte (`t mot`). Rangez-la dans une structure avec une `enum` et une `union`. Affichez `entier 5` ou `texte mot`.',
      [['i 5\nt chat\n', 'entier 5\ntexte chat'], ['t x\n', 'texte x']], R`
#include <stdio.h>

typedef struct {
    enum { ENTIER, TEXTE } type;
    union { int i; char t[32]; } u;
} Valeur;

static void afficher(const Valeur *v) {
    switch (v->type) {
        case ENTIER: printf("entier %d\n", v->u.i); break;
        case TEXTE: printf("texte %s\n", v->u.t); break;
    }
}

int main(void) {
    char k;
    while (scanf(" %c", &k) == 1) {
        Valeur v;
        if (k == 'i') { v.type = ENTIER; if (scanf("%d", &v.u.i) != 1) return 1; }
        else { v.type = TEXTE; if (scanf("%31s", v.u.t) != 1) return 1; }
        afficher(&v);
    }
    return 0;
}`, 'Les membres d\'une `union` partagent la **même** mémoire : seul le dernier écrit est valable. L\'étiquette `type` indique lequel lire. Rust et Kotlin font vérifier cela par le compilateur.'),
    c('matrice', 2, 'Transposer une matrice', 'Lisez `lignes colonnes` (10 au plus), puis la matrice. Affichez sa transposée, les nombres séparés par une espace.',
      [['2 3\n1 2 3\n4 5 6\n', '1 4\n2 5\n3 6'], ['1 1\n7\n', '7']], R`
#include <stdio.h>

int main(void) {
    int l, c, m[10][10];
    if (scanf("%d %d", &l, &c) != 2) return 1;
    for (int i = 0; i < l; i++)
        for (int j = 0; j < c; j++)
            if (scanf("%d", &m[i][j]) != 1) return 1;
    for (int j = 0; j < c; j++)
        for (int i = 0; i < l; i++)
            printf("%d%c", m[i][j], i == l - 1 ? '\n' : ' ');
    return 0;
}`, 'En mémoire, les lignes se suivent. Lire ligne par ligne est bien plus rapide que colonne par colonne sur une grande matrice.'),
    c('variadique', 3, 'Un nombre variable d\'arguments', 'Écrivez `int somme(int n, ...)`. Lisez trois entiers et affichez `somme(2, a, b)` puis `somme(3, a, b, c)`.',
      [['1 2 3\n', '3\n6'], ['-1 1 5\n', '0\n5']], R`
#include <stdarg.h>
#include <stdio.h>

static int somme(int n, ...) {
    va_list args;
    int s = 0;
    va_start(args, n);
    while (n-- > 0) s += va_arg(args, int);
    va_end(args);
    return s;
}

int main(void) {
    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) return 1;
    printf("%d\n%d\n", somme(2, a, b), somme(3, a, b, c));
    return 0;
}`, 'La fonction ne connaît ni le nombre ni le type des arguments : il faut les lui dire. C\'est pourquoi un mauvais format dans `printf` est un bug grave.'),
    co('sizeof', 2, 'sizeof et strlen', R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "chat";
    char t[10] = "chat";
    printf("%zu %zu %zu\n", sizeof s, sizeof t, strlen(t));
    return 0;
}`, '5 10 4', '`sizeof` compte la place réservée, y compris le `\\0`. `strlen` compte les caractères avant lui.'),
    co('static', 2, 'Une variable locale static', R`
#include <stdio.h>

static int suivant(void) {
    static int n = 10;
    int m = 0;
    m++;
    return n++ + m;
}

int main(void) {
    printf("%d ", suivant());
    printf("%d ", suivant());
    printf("%d\n", suivant());
    return 0;
}`, '11 12 13', '`n` est créée une seule fois et garde sa valeur d\'un appel à l\'autre ; `m` repart de 0.'),
    co('etoile-plus', 3, '*p++ et (*p)++', R`
#include <stdio.h>

int main(void) {
    int t[] = {10, 20, 30};
    int *p = t;
    int a = *p++;
    int b = (*p)++;
    printf("%d %d %d %d\n", a, b, *p, t[1]);
    return 0;
}`, '10 20 21 21', '`*p++` lit la case puis avance le **pointeur**. `(*p)++` augmente la **valeur** pointée.'),
    co('macro-piege', 3, 'Une macro sans parenthèses', R`
#include <stdio.h>
#define CARRE(x) x * x
#define CARRE2(x) ((x) * (x))

int main(void) {
    printf("%d %d %d\n", CARRE(2 + 1), CARRE2(2 + 1), 100 / CARRE2(5));
    return 0;
}`, '5 9 4', 'Une macro remplace du **texte** : `2 + 1 * 2 + 1` vaut 5. Préférez une fonction `static inline`.'),
    co('signes', 3, 'Comparer signé et non signé', R`
#include <stdio.h>

int main(void) {
    int a = -1;
    unsigned int b = 1;
    printf("%s\n", a < b ? "a < b" : "a >= b");
    printf("%d\n", sizeof(int) > -1);
    return 0;
}`, 'a >= b\n0', 'Dans une opération mixte, `-1` devient un nombre non signé : 4 294 967 295. L\'option `-Wextra` prévient.'),
    co('court-circuit', 2, 'Ce qui n\'est jamais évalué', R`
#include <stdio.h>

static int f(int x) { printf("f%d ", x); return x; }

int main(void) {
    if (f(0) && f(1)) printf("oui ");
    if (f(2) || f(3)) printf("ok");
    printf("\n");
    return 0;
}`, 'f0 f2 ok', '`&&` et `||` s\'arrêtent dès que le résultat est connu. D\'où `if (p != NULL && p->x > 0)`, qui est sûr.'),
    q('avertissements', 1, 'Compiler sérieusement', 'Quelle commande aide le plus à trouver les erreurs d\'un petit programme ?', ['`gcc -Wall -Wextra -g -fsanitize=address prog.c`', '`gcc -O3 -s -w -fno-builtin -march=native prog.c`', '`gcc -E prog.c`', '`gcc -c -O2 prog.c`'], '`-Wall -Wextra` signale les pièges, `-g` donne les numéros de ligne, et l\'assainisseur arrête le programme au premier accès interdit (Linux et macOS surtout). `-w` cache tout : à fuir.'),
    q('segfault', 2, 'Segmentation fault', 'Un programme C s\'arrête avec « Segmentation fault ». Premier réflexe ?', ['Recompiler avec `-g` puis lancer `gdb ./prog` et taper `bt`', 'Augmenter la mémoire vive ou la taille de la pile du système', 'Ajouter des `printf` au hasard dans le programme', 'Réinstaller le compilateur'], '`bt` montre la ligne exacte et les appels. Causes fréquentes : pointeur nul, indice trop grand, mémoire déjà libérée, récursion infinie.'),
    q('static-fonction', 2, 'static devant une fonction', 'Que change `static` devant une fonction en C ?', ['Elle n\'est visible que dans son fichier', 'Elle garde ses variables entre deux appels, comme un objet', 'Elle s\'exécute avant `main`', 'Elle ne peut pas être appelée deux fois'], 'C\'est l\'équivalent d\'une fonction privée. Cela évite aussi les conflits de noms à l\'édition de liens.'),
    t('multiple-definition', 2, 'multiple definition', 'Une variable `int compteur = 0;` est écrite dans `outils.h`, inclus par deux fichiers. L\'édition de liens échoue. Quel mot-clé mettre dans l\'en-tête pour seulement **déclarer** la variable ?', ['extern'], '`extern int compteur;` dans l\'en-tête, et une seule définition dans un fichier `.c`.'),
    c('arguments-moyenne', 1, 'Moyenne avec conversion', 'Lisez des entiers jusqu\'à la fin de l\'entrée. Affichez leur moyenne avec deux décimales, ou `aucun`.',
      [['1 2 4\n', '2.33'], ['', 'aucun'], ['10\n', '10.00']], R`
#include <stdio.h>

int main(void) {
    int x, n = 0;
    long s = 0;
    while (scanf("%d", &x) == 1) { s += x; n++; }
    if (n == 0) puts("aucun");
    else printf("%.2f\n", (double)s / n);
    return 0;
}`, 'Sans `(double)`, `s / n` serait une division entière. Comparer `scanf(…) == 1` arrête aussi la boucle sur une saisie invalide, alors que `!= EOF` bouclerait sans fin.'),
    c('mots-longueur', 2, 'Un histogramme', 'Lisez un texte. Affichez, pour chaque longueur de mot présente (1 à 20), `longueur : ` suivi d\'autant de `*` que de mots.',
      [['le chat et le chien\n', '2 : ***\n4 : *\n5 : *'], ['a\n', '1 : *']], R`
#include <stdio.h>
#include <string.h>

int main(void) {
    char mot[64];
    int n[21] = {0};
    while (scanf("%63s", mot) == 1) {
        size_t l = strlen(mot);
        if (l <= 20) n[l]++;
    }
    for (int l = 1; l <= 20; l++) {
        if (!n[l]) continue;
        printf("%d : ", l);
        for (int k = 0; k < n[l]; k++) putchar('*');
        putchar('\n');
    }
    return 0;
}`, '`int n[21] = {0};` met toutes les cases à zéro. Sans cela, une variable locale contient n\'importe quoi. Le test `l <= 20` empêche d\'écrire hors du tableau.'),
    co('do-while', 1, 'do … while et break', R`
#include <stdio.h>

int main(void) {
    int i = 10;
    do { printf("%d ", i); i++; } while (i < 5);
    for (i = 0; i < 6; i++) {
        if (i == 1) continue;
        if (i == 4) break;
        printf("%d ", i);
    }
    printf("| %d\n", i);
    return 0;
}`, '10 0 2 3 | 4', '`do … while` s\'exécute au moins une fois. `continue` passe au tour suivant, `break` sort : `i` garde sa valeur, 4.'),
    co('caracteres', 1, 'Un char est un nombre', R`
#include <stdio.h>

int main(void) {
    char c = 'a';
    printf("%c %d %c %d\n", c + 1, c, 'A' + ('z' - 'a'), '7' - '0');
    return 0;
}`, 'b 97 Z 7', '`c - \'0\'` transforme un chiffre lu en nombre. `\'7\'` vaut 55, pas 7.'),
  ]);

  // ===================================================================== mémoire en C
  const m = c, mo = co;
  RD.extend('memoire-c', [
    m('tableau-extensible', 3, 'Un tableau qui grandit', 'Lisez un nombre inconnu d\'entiers dans un tableau qui double avec `realloc`. Affichez-les à l\'envers, puis `capacité N` (capacité de départ : 2).',
      [['1 2 3 4 5\n', '5 4 3 2 1\ncapacité 8'], ['7\n', '7\ncapacité 2']], R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    size_t n = 0, cap = 2;
    int x, *t = malloc(cap * sizeof *t);
    if (!t) return 1;
    while (scanf("%d", &x) == 1) {
        if (n == cap) {
            int *plus = realloc(t, 2 * cap * sizeof *t);
            if (!plus) { free(t); return 1; }
            t = plus;
            cap *= 2;
        }
        t[n++] = x;
    }
    for (size_t i = n; i > 0; i--) printf("%d%c", t[i - 1], i == 1 ? '\n' : ' ');
    printf("capacité %zu\n", cap);
    free(t);
    return 0;
}`, 'Ne jamais écrire `t = realloc(t, …)` : en cas d\'échec, `t` devient `NULL` et l\'ancien bloc est perdu. `sizeof *t` reste juste si le type change.'),
    m('liste-chainee', 3, 'Une liste chaînée, libérée proprement', 'Lisez des entiers. Ajoutez chacun **en tête** d\'une liste chaînée. Retirez ensuite toutes les valeurs négatives. Affichez la liste, puis `libérés N` (nombre de maillons libérés en tout).',
      [['1 -2 3\n', '3 1\nlibérés 3'], ['-1 -1\n', '\nlibérés 2']], R`
#include <stdio.h>
#include <stdlib.h>

typedef struct Maillon { int v; struct Maillon *suivant; } Maillon;

int main(void) {
    Maillon *tete = NULL;
    int x, libres = 0;
    while (scanf("%d", &x) == 1) {
        Maillon *n = malloc(sizeof *n);
        if (!n) return 1;
        n->v = x;
        n->suivant = tete;
        tete = n;
    }
    for (Maillon **p = &tete; *p; ) {
        if ((*p)->v < 0) {
            Maillon *mort = *p;
            *p = mort->suivant;
            free(mort);
            libres++;
        } else p = &(*p)->suivant;
    }
    for (Maillon *n = tete; n; n = n->suivant) printf("%s%d", n == tete ? "" : " ", n->v);
    printf("\n");
    while (tete) {
        Maillon *s = tete->suivant;
        free(tete);
        libres++;
        tete = s;
    }
    printf("libérés %d\n", libres);
    return 0;
}`, 'Le pointeur de pointeur `p` désigne « le lien à modifier » : la tête n\'est plus un cas à part. On garde `suivant` **avant** `free` : lire un maillon libéré est interdit.'),
    m('dupliquer', 2, 'Copier une chaîne sur le tas', 'Écrivez `char *copie_majuscule(const char *s)` qui alloue une nouvelle chaîne. Lisez un mot ; affichez la copie, puis l\'original.',
      [['chat\n', 'CHAT\nchat'], ['x\n', 'X\nx']], R`
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char *copie_majuscule(const char *s) {
    size_t n = strlen(s) + 1;
    char *r = malloc(n);
    if (!r) return NULL;
    for (size_t i = 0; i < n; i++) r[i] = (char)toupper((unsigned char)s[i]);
    return r;
}

int main(void) {
    char mot[64];
    if (scanf("%63s", mot) != 1) return 1;
    char *m = copie_majuscule(mot);
    if (!m) return 1;
    printf("%s\n%s\n", m, mot);
    free(m);
    return 0;
}`, '`strlen(s) + 1` : le `+ 1` est pour le `\\0`, l\'oubli le plus courant. L\'appelant doit libérer : écrivez-le dans le commentaire de la fonction.'),
    m('matrice-tas', 3, 'Une matrice d\'un seul bloc', 'Lisez `l c`. Allouez une matrice l × c en **un seul** `calloc`, remplissez `m[i][j] = i * c + j`, puis affichez la somme de la dernière colonne.',
      [['3 4\n', '21'], ['1 1\n', '0'], ['2 2\n', '4']], R`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int l, c, s = 0;
    if (scanf("%d %d", &l, &c) != 2) return 1;
    int *m = calloc((size_t)l * c, sizeof *m);
    if (!m) return 1;
    for (int i = 0; i < l; i++)
        for (int j = 0; j < c; j++) m[i * c + j] = i * c + j;
    for (int i = 0; i < l; i++) s += m[i * c + c - 1];
    printf("%d\n", s);
    free(m);
    return 0;
}`, 'Un bloc : une allocation, une libération, des cases voisines (rapide). `calloc` met à zéro et vérifie que la multiplication ne déborde pas.'),
    m('arene', 3, 'Une arène : allouer sans malloc', 'Réservez un tableau de 32 octets. Écrivez `void *prendre(size_t n)` qui rend un morceau aligné sur 8 octets, ou `NULL`. Pour chaque taille lue, affichez le décalage du morceau, ou `plein`.',
      [['5 8 10 4\n', '0\n8\n16\nplein'], ['32 1\n', '0\nplein']], R`
#include <stdio.h>

static _Alignas(8) unsigned char arene[32];
static size_t utilise = 0;

static void *prendre(size_t n) {
    size_t arrondi = (n + 7) & ~(size_t)7;
    if (arrondi > sizeof arene - utilise) return NULL;
    void *p = arene + utilise;
    utilise += arrondi;
    return p;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) {
        unsigned char *p = prendre((size_t)n);
        if (p) printf("%d\n", (int)(p - arene));
        else puts("plein");
    }
    return 0;
}`, 'On libère tout d\'un coup en remettant `utilise` à 0. Très utilisé dans les jeux et l\'embarqué. `(n + 7) & ~7` arrondit au multiple de 8 supérieur.'),
    mo('trous-structure', 3, 'Les trous dans une structure', R`
#include <stdio.h>

struct A { char a; double x; char b; };
struct B { double x; char a; char b; };

int main(void) {
    printf("%zu %zu\n", sizeof(struct A), sizeof(struct B));
    return 0;
}`, '24 16', 'Un `double` doit commencer à une adresse multiple de 8 : le compilateur ajoute des octets vides. Rangez les champs du plus grand au plus petit.'),
    mo('difference-pointeurs', 2, 'Soustraire deux pointeurs', R`
#include <stdio.h>

int main(void) {
    int t[10];
    int *a = &t[2], *b = &t[7];
    printf("%d %d\n", (int)(b - a), (int)((char *)b - (char *)a));
    return 0;
}`, '5 20', 'La différence se compte en **éléments**, pas en octets. Un `int` occupe ici 4 octets.'),
    mo('chaine-partagee', 2, 'Copier une structure', R`
#include <stdio.h>
#include <string.h>

struct S { char *p; char t[8]; };

int main(void) {
    char texte[8] = "un";
    struct S a = {texte, "un"};
    struct S b = a;
    strcpy(a.p, "xx");
    strcpy(a.t, "yy");
    printf("%s %s\n", b.p, b.t);
    return 0;
}`, 'xx un', 'Le tableau `t` est copié avec la structure ; le pointeur `p` est copié aussi, mais il désigne **la même** mémoire. C\'est la copie superficielle.'),
    mo('boutisme', 3, 'L\'ordre des octets', R`
#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t n = 0x11223344;
    unsigned char *o = (unsigned char *)&n;
    printf("%x %x\n", o[0], o[3]);
    return 0;
}`, '44 11', 'Un PC range l\'octet de poids faible en premier (petit-boutiste). Le réseau fait l\'inverse : d\'où `htonl` et `ntohl`.'),
    q('retour-local', 2, 'Renvoyer l\'adresse d\'une variable locale', '`char *f(void) { char s[10] = "ok"; return s; }` : quel est le problème ?', ['`s` disparaît à la fin de la fonction, l\'adresse n\'est plus valable', 'Un tableau de caractères ne peut pas contenir le texte « ok »', 'Il faut écrire `return *s;`', 'La fonction doit être `static`'], 'Cela semble parfois marcher, puis casse au premier autre appel. Solutions : allouer avec `malloc`, ou recevoir le tableau en paramètre.'),
    q('double-free', 2, 'Libérer deux fois', 'Quelle habitude évite la plupart des doubles libérations ?', ['Écrire `p = NULL;` juste après `free(p);`', 'Appeler `free` au début de chaque fonction, par précaution', 'Vérifier `sizeof p` avant `free`', 'Utiliser `calloc` à la place de `malloc`'], '`free(NULL)` ne fait rien : la seconde libération devient sans danger. Mais une autre copie du pointeur reste dangereuse.'),
    q('fuite-boucle', 2, 'La mémoire monte', 'Un service en C consomme 10 Mo de plus par heure. Quel outil désigne la ligne qui alloue sans libérer ?', ['`valgrind --leak-check=full ./prog`', '`strace -c ./prog`', '`objdump -d ./prog | less`', '`nm --undefined-only ./prog`'], 'Compilez avec `-g` pour obtenir les numéros de ligne. `-fsanitize=address` donne aussi les fuites à la fin du programme, et ralentit moins.'),
    q('debordement-attaque', 3, 'Pourquoi un débordement est grave', 'Un `strcpy(tampon, saisie)` trop long écrase la mémoire voisine. Que peut en tirer un attaquant ?', ['Remplacer l\'adresse de retour et détourner le programme', 'Seulement faire afficher un texte plus long que prévu', 'Lire le code source du programme', 'Rien : le système bloque toujours l\'écriture'], 'Protections : vérifier les tailles (`snprintf`), et compiler avec `-fstack-protector-strong`, `-D_FORTIFY_SOURCE=2` et l\'adressage aléatoire (PIE).'),
    t('fread-taille', 2, 'Combien d\'octets ?', 'Combien d\'octets faut-il demander à `malloc` pour copier la chaîne `"code"` ?', ['5'], '4 lettres et le `\\0` final.'),
  ]);

  // ===================================================================== C++
  const cpp = io('cpp'), cppo = o('cpp');
  RD.extend('cpp-lang', [
    cpp('tri-lambda', 1, 'Trier avec une lambda', 'Chaque ligne vaut `nom note`. Affichez les noms par note décroissante ; à égalité, par ordre alphabétique.',
      [['zoe 12\nawa 15\nbob 12\n', 'awa\nbob\nzoe'], ['x 1\n', 'x']], R`
#include <algorithm>
#include <iostream>
#include <string>
#include <tuple>
#include <vector>

struct Eleve { std::string nom; int note; };

int main() {
    std::vector<Eleve> l;
    for (Eleve e; std::cin >> e.nom >> e.note; ) l.push_back(e);
    std::sort(l.begin(), l.end(), [](const Eleve& a, const Eleve& b) {
        return std::tie(b.note, a.nom) < std::tie(a.note, b.nom);
    });
    for (const auto& e : l) std::cout << e.nom << '\n';
}`, 'La comparaison doit être **stricte** : renvoyer `true` pour deux éléments égaux est un comportement indéfini, qui peut planter. `std::tie` compare plusieurs champs d\'un coup.'),
    cpp('pile-modele', 2, 'Un modèle de pile', 'Écrivez `template <typename T> class Pile` (empiler, depiler, vide). Lisez une expression en notation polonaise inverse (entiers, `+`, `*`) et affichez son résultat, ou `erreur`.',
      [['3 4 + 2 *\n', '14'], ['1 +\n', 'erreur'], ['7\n', '7']], R`
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

template <typename T>
class Pile {
    std::vector<T> v;
public:
    void empiler(T x) { v.push_back(std::move(x)); }
    T depiler() {
        if (v.empty()) throw std::out_of_range("pile vide");
        T x = std::move(v.back());
        v.pop_back();
        return x;
    }
    bool vide() const { return v.empty(); }
};

int main() {
    Pile<int> p;
    std::string m;
    try {
        while (std::cin >> m) {
            if (m == "+" || m == "*") {
                int b = p.depiler(), a = p.depiler();
                p.empiler(m == "+" ? a + b : a * b);
            } else p.empiler(std::stoi(m));
        }
        std::cout << p.depiler() << '\n';
    } catch (const std::exception&) { std::cout << "erreur\n"; }
}`, 'Un modèle est écrit dans l\'en-tête : le compilateur en fabrique une version par type. On attrape une exception par **référence constante**.'),
    cpp('operateur-flux', 2, 'Afficher son propre type', 'Créez `struct Fraction { int n, d; }` avec `operator+`, une simplification et `operator<<` (`3/4`, ou `2` si le dénominateur vaut 1). Lisez `a b c d` et affichez a/b + c/d.',
      [['1 4 1 2\n', '3/4'], ['1 2 3 2\n', '2']], R`
#include <iostream>
#include <numeric>

struct Fraction {
    int n, d;
    Fraction(int n_, int d_) : n(n_), d(d_) { int g = std::gcd(n, d); n /= g; d /= g; }
};

Fraction operator+(const Fraction& a, const Fraction& b) { return {a.n * b.d + b.n * a.d, a.d * b.d}; }

std::ostream& operator<<(std::ostream& f, const Fraction& x) {
    f << x.n;
    if (x.d != 1) f << '/' << x.d;
    return f;
}

int main() {
    int a, b, c, d;
    std::cin >> a >> b >> c >> d;
    std::cout << Fraction(a, b) + Fraction(c, d) << '\n';
}`, '`operator<<` renvoie le flux pour permettre d\'enchaîner les affichages. C\'est une fonction libre, car l\'objet de gauche est le flux.'),
    cpp('raii', 2, 'Un objet qui range derrière lui', 'Écrivez une classe `Trace` qui affiche `+nom` à la construction et `-nom` à la destruction. Lisez deux noms : créez le premier, puis le second dans un bloc `{ }`, affichez `milieu` après le bloc.',
      [['a b\n', '+a\n+b\n-b\nmilieu\n-a']], R`
#include <iostream>
#include <string>

class Trace {
    std::string nom;
public:
    explicit Trace(std::string n) : nom(std::move(n)) { std::cout << '+' << nom << '\n'; }
    ~Trace() { std::cout << '-' << nom << '\n'; }
    Trace(const Trace&) = delete;
    Trace& operator=(const Trace&) = delete;
};

int main() {
    std::string a, b;
    std::cin >> a >> b;
    Trace x(a);
    { Trace y(b); }
    std::cout << "milieu\n";
}`, 'Le destructeur s\'exécute à la fin du bloc, même après un `return` ou une exception. Fichiers, verrous et mémoire suivent tous ce principe : `ifstream`, `lock_guard`, `unique_ptr`.'),
    cpp('polymorphe', 2, 'Des formes avec unique_ptr', 'Chaque ligne vaut `rectangle L H` ou `carre C`. Rangez-les dans un `std::vector<std::unique_ptr<Forme>>`. Affichez la somme des aires.',
      [['rectangle 2 3\ncarre 4\n', '22'], ['carre 1\n', '1']], R`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Forme {
    virtual ~Forme() = default;
    virtual int aire() const = 0;
};
struct Rectangle : Forme {
    int l, h;
    Rectangle(int l_, int h_) : l(l_), h(h_) {}
    int aire() const override { return l * h; }
};
struct Carre : Forme {
    int c;
    explicit Carre(int c_) : c(c_) {}
    int aire() const override { return c * c; }
};

int main() {
    std::vector<std::unique_ptr<Forme>> formes;
    std::string nom;
    while (std::cin >> nom) {
        int a, b;
        if (nom == "rectangle" && std::cin >> a >> b) formes.push_back(std::make_unique<Rectangle>(a, b));
        else if (std::cin >> a) formes.push_back(std::make_unique<Carre>(a));
    }
    int s = 0;
    for (const auto& f : formes) s += f->aire();
    std::cout << s << '\n';
}`, 'Le destructeur de la base doit être `virtual`, sinon celui de la classe dérivée n\'est pas appelé. `override` fait vérifier la signature par le compilateur.'),
    cpp('optional', 2, 'Renvoyer peut-être une valeur', 'Écrivez `std::optional<int> chercher(const std::vector<int>&, int seuil)` : le premier élément supérieur au seuil. Première valeur lue : le seuil. Affichez la réponse, ou `aucun`.',
      [['5 1 7 9\n', '7'], ['10 1 2\n', 'aucun']], R`
#include <algorithm>
#include <iostream>
#include <iterator>
#include <optional>
#include <vector>

std::optional<int> chercher(const std::vector<int>& l, int seuil) {
    auto it = std::find_if(l.begin(), l.end(), [seuil](int x) { return x > seuil; });
    if (it == l.end()) return std::nullopt;
    return *it;
}

int main() {
    int seuil;
    std::cin >> seuil;
    std::vector<int> l{std::istream_iterator<int>(std::cin), {}};
    if (auto r = chercher(l, seuil)) std::cout << *r << '\n';
    else std::cout << "aucun\n";
}`, 'Plus clair que renvoyer `-1` : la signature annonce que la réponse peut manquer. Lire `*r` sans tester est un comportement indéfini.'),
    cpp('variant', 3, 'Une valeur parmi plusieurs types', 'Chaque mot est un entier ou un texte. Rangez-les dans un `std::vector<std::variant<int, std::string>>`. Avec `std::visit`, affichez la somme des entiers, puis la longueur totale des textes.',
      [['4 chat 6 un\n', '10 6'], ['a\n', '0 1']], R`
#include <iostream>
#include <string>
#include <type_traits>
#include <variant>
#include <vector>

int main() {
    std::vector<std::variant<int, std::string>> l;
    for (std::string m; std::cin >> m; ) {
        if (m.find_first_not_of("0123456789") == std::string::npos) l.emplace_back(std::stoi(m));
        else l.emplace_back(m);
    }
    int somme = 0;
    std::size_t lettres = 0;
    for (const auto& v : l)
        std::visit([&](const auto& x) {
            if constexpr (std::is_same_v<std::decay_t<decltype(x)>, int>) somme += x;
            else lettres += x.size();
        }, v);
    std::cout << somme << ' ' << lettres << '\n';
}`, 'Une `union` qui sait ce qu\'elle contient, et qui appelle le bon destructeur. `if constexpr` choisit la branche à la compilation.'),
    cpp('ensembles', 2, 'Les algorithmes de la bibliothèque', 'Deux lignes de mots. Affichez les mots communs, triés, sans doublon, séparés par une espace, ou `(aucun)`.',
      [['b a c a\nc a d\n', 'a c'], ['x\ny\n', '(aucun)']], R`
#include <algorithm>
#include <iostream>
#include <iterator>
#include <set>
#include <sstream>
#include <string>
#include <vector>

std::set<std::string> lire() {
    std::string l;
    std::getline(std::cin, l);
    std::istringstream f(l);
    return {std::istream_iterator<std::string>(f), {}};
}

int main() {
    auto a = lire(), b = lire();
    std::vector<std::string> r;
    std::set_intersection(a.begin(), a.end(), b.begin(), b.end(), std::back_inserter(r));
    if (r.empty()) std::cout << "(aucun)";
    for (std::size_t i = 0; i < r.size(); i++) std::cout << (i ? " " : "") << r[i];
    std::cout << '\n';
}`, '`set_intersection` demande deux suites **triées** : un `std::set` l\'est toujours. `back_inserter` agrandit le résultat au fur et à mesure.'),
    cpp('priorite', 2, 'Le plus petit d\'abord', 'Lisez n durées de tâches. À chaque étape, réunissez les deux plus courtes en une seule (le coût est leur somme). Affichez le coût total. Utilisez `std::priority_queue`.',
      [['4 3 2 6\n', '29'], ['5\n', '0'], ['1 1 1 1\n', '8']], R`
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    std::priority_queue<int, std::vector<int>, std::greater<int>> t;
    for (int x; std::cin >> x; ) t.push(x);
    long total = 0;
    while (t.size() > 1) {
        int a = t.top(); t.pop();
        int b = t.top(); t.pop();
        total += a + b;
        t.push(a + b);
    }
    std::cout << total << '\n';
}`, 'Par défaut, `priority_queue` donne le plus **grand**. `std::greater<int>` inverse l\'ordre. C\'est l\'algorithme de Huffman, utilisé pour compresser.'),
    cpp('exceptions', 2, 'Convertir et signaler', 'Pour chaque mot, affichez l\'entier doublé, `pas un nombre` (`std::invalid_argument`) ou `trop grand` (`std::out_of_range`).',
      [['21 abc 99999999999999\n', '42\npas un nombre\ntrop grand'], ['0\n', '0']], R`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    for (std::string m; std::cin >> m; ) {
        try { std::cout << std::stoi(m) * 2 << '\n'; }
        catch (const std::invalid_argument&) { std::cout << "pas un nombre\n"; }
        catch (const std::out_of_range&) { std::cout << "trop grand\n"; }
    }
}`, 'Les `catch` sont testés dans l\'ordre : le plus précis d\'abord. `std::stoi("12abc")` renvoie 12 sans se plaindre ; `std::from_chars` permet de vérifier la fin.'),
    cpp('deplacement', 3, 'Voir une copie et un déplacement', 'Écrivez une classe `Bloc` dont le constructeur de copie affiche `copie` et celui de déplacement `déplacement`. Lisez `c` ou `d` : créez `b` à partir de `a`, par copie ou par déplacement, puis affichez la taille du vecteur contenu dans `a` (3 au départ).',
      [['c\n', 'copie\n3'], ['d\n', 'déplacement\n0']], R`
#include <iostream>
#include <utility>
#include <vector>

struct Bloc {
    std::vector<int> v{1, 2, 3};
    Bloc() = default;
    Bloc(const Bloc& o) : v(o.v) { std::cout << "copie\n"; }
    Bloc(Bloc&& o) noexcept : v(std::move(o.v)) { std::cout << "déplacement\n"; }
};

int main() {
    char c;
    std::cin >> c;
    Bloc a;
    if (c == 'c') { Bloc b = a; } else { Bloc b = std::move(a); }
    std::cout << a.v.size() << '\n';
}`, 'Déplacer, c\'est prendre le pointeur au lieu de recopier les données. `std::move` ne déplace rien : il **autorise** le déplacement. `noexcept` permet à `vector` d\'en profiter quand il grandit.'),
    cpp('accumuler', 1, 'Résumer avec accumulate', 'Lisez des entiers. Affichez leur somme, leur produit et leur maximum, séparés par des espaces.',
      [['2 3 4\n', '9 24 4'], ['-1 5\n', '4 -5 5']], R`
#include <algorithm>
#include <functional>
#include <iostream>
#include <iterator>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> l{std::istream_iterator<int>(std::cin), {}};
    std::cout << std::accumulate(l.begin(), l.end(), 0) << ' '
              << std::accumulate(l.begin(), l.end(), 1L, std::multiplies<long>()) << ' '
              << *std::max_element(l.begin(), l.end()) << '\n';
}`, 'Le type du résultat est celui de la **valeur de départ** : avec `0`, une somme de `double` serait tronquée. `max_element` renvoie un itérateur, à déréférencer.'),
    cppo('range-ref', 1, 'auto ou auto&', R`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> l{1, 2, 3};
    for (auto x : l) x *= 10;
    std::cout << l[0] << ' ';
    for (auto& x : l) x *= 10;
    std::cout << l[0] << '\n';
}`, '1 10', '`auto` copie, `auto&` donne accès à l\'élément. Pour lire sans copier : `const auto&`.'),
    cppo('map-crochets', 2, 'Lire crée la clé', R`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> m;
    if (m["absent"] == 0) std::cout << m.size() << ' ';
    std::cout << m.count("autre") << ' ' << m.size() << '\n';
}`, '1 0 1', '`m[cle]` insère la clé avec une valeur par défaut. Pour seulement regarder : `find`, `count` ou `contains` (C++20).'),
    cppo('decoupage', 3, 'L\'objet coupé en deux', R`
#include <iostream>

struct A { virtual const char* nom() const { return "A"; } virtual ~A() = default; };
struct B : A { const char* nom() const override { return "B"; } };

void parValeur(A x) { std::cout << x.nom(); }
void parReference(const A& x) { std::cout << x.nom(); }

int main() {
    B b;
    parValeur(b);
    parReference(b);
    std::cout << '\n';
}`, 'AB', 'Passer un `B` par valeur à une fonction qui attend un `A` ne copie que la partie `A` (« slicing »). Le polymorphisme demande une référence ou un pointeur.'),
    cppo('ordre-destruction', 2, 'L\'ordre de destruction', R`
#include <iostream>

struct T { char c; ~T() { std::cout << c; } };

int main() {
    T a{'a'}, b{'b'};
    { T d{'d'}; }
    T e{'e'};
    std::cout << '-';
}`, 'd-eba', 'Les objets disparaissent dans l\'ordre **inverse** de leur création, à la fin de leur bloc.'),
    cppo('capture-lambda', 2, 'Capturer par valeur ou par référence', R`
#include <iostream>

int main() {
    int n = 1;
    auto valeur = [n] { return n; };
    auto reference = [&n] { return n; };
    n = 5;
    std::cout << valeur() << reference() << '\n';
}`, '15', '`[n]` garde une copie prise à la création. `[&n]` suit la variable : dangereux si la lambda vit plus longtemps qu\'elle.'),
    cppo('shared', 2, 'Compter les propriétaires', R`
#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(7);
    std::weak_ptr<int> w = a;
    auto b = a;
    std::cout << a.use_count();
    b.reset();
    std::cout << a.use_count();
    a.reset();
    std::cout << w.expired() << '\n';
}`, '211', 'L\'objet est détruit quand le dernier `shared_ptr` disparaît. `weak_ptr` observe sans compter.'),
    cppo('initialisation', 3, 'Accolades ou parenthèses', R`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a(3, 7), b{3, 7};
    std::cout << a.size() << b.size() << a[0] << b[0] << '\n';
}`, '3273', '`(3, 7)` : trois éléments valant 7. `{3, 7}` : les deux éléments 3 et 7.'),
    q('regle-zero', 3, 'La règle de zéro', 'Votre classe contient un `std::vector` et un `std::string`. Quelles opérations de copie, de déplacement et de destruction écrire ?', ['Aucune : celles du compilateur conviennent', 'Le destructeur seulement, pour vider le `vector`', 'Les cinq, sinon la mémoire du `vector` fuit à chaque copie', 'Le constructeur de copie et `operator=`'], 'Si vous écrivez l\'une des cinq (parce que vous gérez une ressource à la main), écrivez-les toutes. Le mieux est de confier la ressource à un type existant.'),
    q('cycle', 3, 'Deux shared_ptr qui se tiennent', 'Un parent possède ses enfants par `shared_ptr`, et chaque enfant possède son parent par `shared_ptr`. Conséquence ?', ['Ils ne sont jamais détruits : il faut un `weak_ptr` vers le parent', 'Le programme refuse de compiler à cause de la boucle de types', 'Le parent est détruit deux fois à la fin', 'Rien : le ramasse-miettes s\'en occupe'], 'Le compteur ne retombe jamais à zéro. Le lien « vers le haut » ne doit pas posséder.'),
    q('invalidation', 3, 'Un itérateur invalide', 'Pendant une boucle `for (auto& x : v)`, on appelle `v.push_back(x)`. Que peut-il se passer ?', ['Le tableau déménage et la boucle lit une mémoire libérée', 'L\'ajout est ignoré tant que la boucle n\'est pas finie', 'La boucle s\'arrête juste avant le nouvel élément', 'Le compilateur ajoute un verrou'], 'Pour retirer en parcourant : `std::erase_if(v, …)` (C++20), ou `it = v.erase(it)`.'),
    q('passage', 1, 'Passer un gros objet', 'Une fonction lit un `std::vector<int>` d\'un million d\'éléments sans le modifier. Quel paramètre choisir ?', ['`const std::vector<int>& v`', '`std::vector<int> v`', '`std::vector<int>* const v`', '`std::vector<int>&& v`'], 'Pas de copie, et une garantie de ne rien modifier. `std::span<const int>` accepte en plus les tableaux simples.'),
    cpp('constexpr', 3, 'Calculer à la compilation', 'Écrivez `constexpr long fact(int n)` et vérifiez-la avec `static_assert(fact(5) == 120)`. Lisez n et affichez `fact(n)`.',
      [['6\n', '720'], ['0\n', '1']], R`
#include <iostream>

constexpr long long fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }

static_assert(fact(5) == 120);

int main() {
    int n;
    std::cin >> n;
    std::cout << fact(n) << '\n';
}`, 'Une fonction `constexpr` sert aux deux : à la compilation si les arguments sont connus, à l\'exécution sinon. `static_assert` est un test qui ne coûte rien au programme.'),
    cpp('fichier-texte', 2, 'Lire ligne par ligne, puis mot par mot', 'Chaque ligne contient un nom suivi de notes entières. Affichez `nom moyenne` avec une décimale ; `nom -` s\'il n\'y a pas de note.',
      [['awa 10 15\nleo\n', 'awa 12.5\nleo -'], ['x 1 2 2\n', 'x 1.7']], R`
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::cout << std::fixed << std::setprecision(1);
    for (std::string l; std::getline(std::cin, l); ) {
        std::istringstream f(l);
        std::string nom;
        if (!(f >> nom)) continue;
        double s = 0;
        int n = 0;
        for (int x; f >> x; n++) s += x;
        std::cout << nom << ' ';
        if (n) std::cout << s / n << '\n';
        else std::cout << "-\n";
    }
}`, '`getline` puis `istringstream` : chaque ligne reste indépendante. Mélanger `cin >> x` et `getline` laisse un retour à la ligne en attente ; utilisez alors `std::cin >> std::ws`.'),
  ]);

  // ===================================================================== Rust
  const rs = io('rust'), rso = o('rust');
  RD.extend('rust-lang', [
    rs('compter', 1, 'Compter avec entry', 'Lisez des mots. Affichez `mot nombre` du plus fréquent au moins fréquent ; à égalité, par ordre alphabétique.',
      [['b a b c\n', 'b 2\na 1\nc 1'], ['x\n', 'x 1']], R`
use std::collections::HashMap;
use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut n: HashMap<&str, usize> = HashMap::new();
    for m in s.split_whitespace() {
        *n.entry(m).or_insert(0) += 1;
    }
    let mut l: Vec<_> = n.into_iter().collect();
    l.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    for (m, k) in l {
        println!("{m} {k}");
    }
}`, '`entry(…).or_insert(0)` cherche une seule fois et renvoie une référence modifiable, d\'où l\'étoile. Les clés sont des `&str` : elles pointent dans `s`, sans copie.'),
    rs('enum-commandes', 2, 'Des commandes en enum', 'Chaque ligne vaut `depot N`, `retrait N` ou `solde`. Représentez-les par une `enum` et traitez-les avec `match`. Un retrait trop grand affiche `refusé` ; `solde` affiche le solde.',
      [['depot 50\nretrait 80\nretrait 20\nsolde\n', 'refusé\n30'], ['solde\n', '0']], R`
use std::io;

enum Cmd { Depot(u32), Retrait(u32), Solde }

fn lire(l: &str) -> Option<Cmd> {
    let m: Vec<&str> = l.split_whitespace().collect();
    match m.as_slice() {
        ["depot", n] => Some(Cmd::Depot(n.parse().ok()?)),
        ["retrait", n] => Some(Cmd::Retrait(n.parse().ok()?)),
        ["solde"] => Some(Cmd::Solde),
        _ => None,
    }
}

fn main() {
    let mut solde = 0u32;
    for l in io::stdin().lines() {
        match lire(&l.unwrap()) {
            Some(Cmd::Depot(n)) => solde += n,
            Some(Cmd::Retrait(n)) => match solde.checked_sub(n) {
                Some(s) => solde = s,
                None => println!("refusé"),
            },
            Some(Cmd::Solde) => println!("{solde}"),
            None => println!("?"),
        }
    }
}`, 'Chaque variante transporte ses données, et `match` doit toutes les traiter. `checked_sub` renvoie `None` au lieu de déborder sous zéro.'),
    rs('trait-objet', 2, 'Un trait et des objets', 'Chaque ligne vaut `rectangle L H` ou `carre C`. Définissez `trait Forme { fn aire(&self) -> u32; }` et rangez-les dans un `Vec<Box<dyn Forme>>`. Affichez la somme des aires.',
      [['rectangle 2 3\ncarre 4\n', '22'], ['carre 1\n', '1']], R`
use std::io;

trait Forme { fn aire(&self) -> u32; }
struct Rectangle(u32, u32);
struct Carre(u32);
impl Forme for Rectangle { fn aire(&self) -> u32 { self.0 * self.1 } }
impl Forme for Carre { fn aire(&self) -> u32 { self.0 * self.0 } }

fn main() {
    let mut formes: Vec<Box<dyn Forme>> = Vec::new();
    for l in io::stdin().lines() {
        let l = l.unwrap();
        let m: Vec<&str> = l.split_whitespace().collect();
        let n = |i: usize| m[i].parse::<u32>().unwrap();
        match m[0] {
            "rectangle" => formes.push(Box::new(Rectangle(n(1), n(2)))),
            "carre" => formes.push(Box::new(Carre(n(1)))),
            _ => {}
        }
    }
    println!("{}", formes.iter().map(|f| f.aire()).sum::<u32>());
}`, '`Box<dyn Forme>` : des types différents dans la même liste, choisis à l\'exécution. Avec un seul type, préférez un générique (`impl Forme`), résolu à la compilation.'),
    rs('erreur-perso', 3, 'Une erreur sur mesure et ?', 'Chaque ligne vaut `a/b`. Écrivez `fn calcul(l: &str) -> Result<i32, Erreur>` avec `enum Erreur { Lecture, Zero }` et l\'opérateur `?`. Affichez le quotient, `illisible` ou `division par zéro`.',
      [['8/2\n1/0\nabc\n', '4\ndivision par zéro\nillisible'], ['9/4\n', '2']], R`
use std::fmt;
use std::io;
use std::num::ParseIntError;

enum Erreur { Lecture, Zero }

impl fmt::Display for Erreur {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str(match self { Erreur::Lecture => "illisible", Erreur::Zero => "division par zéro" })
    }
}
impl From<ParseIntError> for Erreur {
    fn from(_: ParseIntError) -> Self { Erreur::Lecture }
}

fn calcul(l: &str) -> Result<i32, Erreur> {
    let (a, b) = l.trim().split_once('/').ok_or(Erreur::Lecture)?;
    let (a, b): (i32, i32) = (a.parse()?, b.parse()?);
    a.checked_div(b).ok_or(Erreur::Zero)
}

fn main() {
    for l in io::stdin().lines() {
        match calcul(&l.unwrap()) {
            Ok(n) => println!("{n}"),
            Err(e) => println!("{e}"),
        }
    }
}`, '`?` renvoie l\'erreur tout de suite, et `From` la convertit. Le paquet `thiserror` écrit ce code pour vous ; `anyhow` convient aux programmes, `thiserror` aux bibliothèques.'),
    rs('iterateur', 3, 'Créer son itérateur', 'Créez `struct Fibo { a: u64, b: u64 }` et implémentez `Iterator`. Lisez n. Affichez les n premiers nombres (0, 1, 1…), puis la somme de ceux qui sont pairs.',
      [['8\n', '0 1 1 2 3 5 8 13\n10'], ['1\n', '0\n0']], R`
use std::io;

struct Fibo { a: u64, b: u64 }

impl Iterator for Fibo {
    type Item = u64;
    fn next(&mut self) -> Option<u64> {
        let r = self.a;
        (self.a, self.b) = (self.b, self.a + self.b);
        Some(r)
    }
}

fn main() {
    let mut s = String::new();
    io::stdin().read_line(&mut s).unwrap();
    let l: Vec<u64> = Fibo { a: 0, b: 1 }.take(s.trim().parse().unwrap()).collect();
    println!("{}", l.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(" "));
    println!("{}", l.iter().filter(|x| *x % 2 == 0).sum::<u64>());
}`, 'Une seule méthode à écrire, `next`, et l\'on reçoit `take`, `map`, `filter`, `zip`… Tout reste paresseux jusqu\'à `collect` ou `sum`.'),
    rs('generique', 2, 'Un maximum générique', 'Écrivez `fn plus_grand<T: PartialOrd + Copy>(l: &[T]) -> Option<T>`. Première ligne : des entiers ; seconde ligne : un mot. Affichez le plus grand entier et la plus grande lettre, ou `vide`.',
      [['3 9 4\nchat\n', '9\nt'], ['\nab\n', 'vide\nb']], R`
use std::io;

fn plus_grand<T: PartialOrd + Copy>(l: &[T]) -> Option<T> {
    let mut m = *l.first()?;
    for &x in l {
        if x > m { m = x; }
    }
    Some(m)
}

fn main() {
    let l: Vec<String> = io::stdin().lines().map(|x| x.unwrap()).collect();
    let n: Vec<i32> = l[0].split_whitespace().map(|x| x.parse().unwrap()).collect();
    let c: Vec<char> = l[1].trim().chars().collect();
    match plus_grand(&n) { Some(x) => println!("{x}"), None => println!("vide") }
    match plus_grand(&c) { Some(x) => println!("{x}"), None => println!("vide") }
}`, 'Les contraintes disent ce que l\'on fait de `T` : comparer et copier. `&[T]` accepte un `Vec`, un tableau ou une portion.'),
    rs('partage', 3, 'Partager et modifier : Rc et RefCell', 'Un compte est partagé entre deux personnes. Chaque ligne vaut `nom montant`. Les deux ont un clone du même `Rc<RefCell<i32>>`. Affichez le solde final, puis le nombre de propriétaires.',
      [['awa 10\nleo -3\nawa 5\n', '12\n2'], ['leo 1\n', '1\n2']], R`
use std::cell::RefCell;
use std::io;
use std::rc::Rc;

struct Personne { nom: &'static str, compte: Rc<RefCell<i32>> }

fn main() {
    let compte = Rc::new(RefCell::new(0));
    let gens = [
        Personne { nom: "awa", compte: Rc::clone(&compte) },
        Personne { nom: "leo", compte },
    ];
    for l in io::stdin().lines() {
        let l = l.unwrap();
        let (nom, n) = l.split_once(' ').unwrap();
        let p = gens.iter().find(|p| p.nom == nom).unwrap();
        *p.compte.borrow_mut() += n.trim().parse::<i32>().unwrap();
    }
    println!("{}", gens[0].compte.borrow());
    println!("{}", Rc::strong_count(&gens[0].compte));
}`, '`Rc` compte les propriétaires, `RefCell` vérifie les emprunts **à l\'exécution** : deux `borrow_mut` en même temps arrêtent le programme. Entre plusieurs fils : `Arc<Mutex<T>>`.'),
    rs('fils', 3, 'Des fils et un canal', 'Lisez des entiers. Un fil par nombre envoie son carré dans un canal `mpsc`. Le fil principal reçoit tout, trie et affiche les carrés sur une ligne.',
      [['3 1 2\n', '1 4 9'], ['5\n', '25']], R`
use std::io::{self, Read};
use std::sync::mpsc;
use std::thread;

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let (tx, rx) = mpsc::channel();
    for n in s.split_whitespace().map(|x| x.parse::<i64>().unwrap()) {
        let tx = tx.clone();
        thread::spawn(move || tx.send(n * n).unwrap());
    }
    drop(tx);
    let mut l: Vec<i64> = rx.iter().collect();
    l.sort();
    println!("{}", l.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(" "));
}`, 'Sans `drop(tx)`, un émetteur resterait en vie et `rx.iter()` attendrait pour toujours. `move` donne `n` et `tx` au fil. Une course sur les données ne **compile** pas.'),
    rs('fromstr', 3, 'Rendre un type lisible par parse', 'Implémentez `FromStr` pour `struct Couleur(u8, u8, u8)` au format `#rrggbb`. Pour chaque ligne, affichez `r v b`, ou `invalide`.',
      [['#ff0010\nrouge\n', '255 0 16\ninvalide'], ['#00000\n', 'invalide']], R`
use std::io;
use std::str::FromStr;

struct Couleur(u8, u8, u8);

impl FromStr for Couleur {
    type Err = ();
    fn from_str(s: &str) -> Result<Self, ()> {
        let h = s.strip_prefix('#').ok_or(())?;
        if h.len() != 6 || !h.is_ascii() { return Err(()); }
        let o = |i: usize| u8::from_str_radix(&h[i..i + 2], 16).map_err(|_| ());
        Ok(Couleur(o(0)?, o(2)?, o(4)?))
    }
}

fn main() {
    for l in io::stdin().lines() {
        match l.unwrap().trim().parse::<Couleur>() {
            Ok(Couleur(r, v, b)) => println!("{r} {v} {b}"),
            Err(_) => println!("invalide"),
        }
    }
}`, 'Grâce à `FromStr`, votre type s\'utilise avec `parse()` comme un nombre. Découper un `&str` au milieu d\'un caractère accentué arrête le programme : d\'où `is_ascii`.'),
    rs('durees-de-vie', 3, 'Annoter une durée de vie', 'Écrivez `fn plus_long<\'a>(a: &\'a str, b: &\'a str) -> &\'a str` (le premier en cas d\'égalité). Chaque ligne contient deux mots ; affichez le plus long.',
      [['chat girafe\nun ab\n', 'girafe\nun']], R`
use std::io;

fn plus_long<'a>(a: &'a str, b: &'a str) -> &'a str {
    if b.chars().count() > a.chars().count() { b } else { a }
}

fn main() {
    for l in io::stdin().lines() {
        let l = l.unwrap();
        let (a, b) = l.split_once(' ').unwrap();
        println!("{}", plus_long(a, b));
    }
}`, 'L\'annotation ne change rien à l\'exécution. Elle dit : le résultat vit au plus aussi longtemps que **les deux** entrées. Avec une seule référence en entrée, le compilateur la devine.'),
    rs('arbre', 3, 'Une expression en arbre', 'Lisez une expression en notation préfixée (`+ 1 * 2 3`). Construisez un arbre avec `enum Expr { Nombre(i64), Op(char, Box<Expr>, Box<Expr>) }`, puis affichez sa valeur et sa profondeur.',
      [['+ 1 * 2 3\n', '7 3'], ['5\n', '5 1']], R`
use std::io;

enum Expr { Nombre(i64), Op(char, Box<Expr>, Box<Expr>) }

fn lire<'a>(m: &mut impl Iterator<Item = &'a str>) -> Expr {
    let t = m.next().expect("expression incomplète");
    match t.parse() {
        Ok(n) => Expr::Nombre(n),
        Err(_) => {
            let a = lire(m);
            let b = lire(m);
            Expr::Op(t.chars().next().unwrap(), Box::new(a), Box::new(b))
        }
    }
}

impl Expr {
    fn valeur(&self) -> i64 {
        match self {
            Expr::Nombre(n) => *n,
            Expr::Op('+', a, b) => a.valeur() + b.valeur(),
            Expr::Op(_, a, b) => a.valeur() * b.valeur(),
        }
    }
    fn profondeur(&self) -> usize {
        match self {
            Expr::Nombre(_) => 1,
            Expr::Op(_, a, b) => 1 + a.profondeur().max(b.profondeur()),
        }
    }
}

fn main() {
    let mut s = String::new();
    io::stdin().read_line(&mut s).unwrap();
    let e = lire(&mut s.split_whitespace());
    println!("{} {}", e.valeur(), e.profondeur());
}`, 'Sans `Box`, le type se contiendrait lui-même et aurait une taille infinie (`recursive type has infinite size`). `Box` est un pointeur, de taille connue.'),
    rs('btreemap', 2, 'Des clés toujours triées', 'Chaque ligne vaut `heure évènement`. Affichez les évènements entre 9 (compris) et 12 (non compris), dans l\'ordre des heures.',
      [['14 train\n9 café\n11 réunion\n12 repas\n', '9 café\n11 réunion'], ['8 x\n', '']], R`
use std::collections::BTreeMap;
use std::io;

fn main() {
    let mut j = BTreeMap::new();
    for l in io::stdin().lines() {
        let l = l.unwrap();
        let (h, e) = l.split_once(' ').unwrap();
        j.insert(h.parse::<u32>().unwrap(), e.to_string());
    }
    for (h, e) in j.range(9..12) {
        println!("{h} {e}");
    }
}`, '`HashMap` n\'a pas d\'ordre. `BTreeMap` trie les clés et répond aux questions d\'intervalle avec `range`.'),
    rso('clone', 1, 'Cloner ou déplacer', R`
fn main() {
    let a = String::from("ab");
    let b = a.clone();
    let c = a;
    let x = 5;
    let y = x;
    println!("{b}{c}{}", x + y);
}`, 'abab10', '`let c = a;` déplace la chaîne : `a` n\'est plus utilisable. Un entier est copié (`Copy`), donc `x` reste valable.'),
    rso('drop', 2, 'Quand Drop s\'exécute', R`
struct T(char);
impl Drop for T { fn drop(&mut self) { print!("{}", self.0); } }

fn main() {
    let _a = T('a');
    let b = T('b');
    let _ = T('c');
    drop(b);
    print!("-");
}`, 'cb-a', '`let _ = …` détruit **tout de suite**, alors que `let _a = …` garde jusqu\'à la fin du bloc. Avec un verrou, la différence est un vrai bug.'),
    rso('option', 2, 'Enchaîner des Option', R`
fn main() {
    let s = Some(4);
    let r = s.map(|x| x * 2).filter(|x| *x > 5).unwrap_or(0);
    let v: Option<i32> = None;
    println!("{r} {} {:?}", v.unwrap_or_default(), v.or(Some(1)));
}`, '8 0 Some(1)', 'Ces méthodes évitent des `match` imbriqués. `and_then` enchaîne une opération qui renvoie elle-même une `Option`.'),
    rso('texte', 2, 'Octets et caractères', R`
fn main() {
    let s = "été";
    println!("{} {} {:?}", s.len(), s.chars().count(), s.chars().rev().collect::<String>());
}`, '5 3 "été"', '`len` compte les octets. `s[0]` ne compile pas : Rust refuse l\'ambiguïté entre octet et caractère.'),
    rso('garde', 2, 'match avec des gardes', R`
fn f(n: i32) -> &'static str {
    match n {
        i32::MIN..=-1 => "négatif",
        0 => "zéro",
        x if x % 2 == 0 => "pair",
        1 | 3 | 5 => "petit impair",
        _ => "impair",
    }
}

fn main() { println!("{} {} {} {}", f(-4), f(8), f(3), f(7)); }`, 'négatif pair petit impair impair', 'Les branches sont testées dans l\'ordre. Une garde (`if`) ne compte pas pour l\'exhaustivité : il faut `_`.'),
    rso('debordement', 3, 'Choisir ce qui se passe en cas de débordement', R`
fn main() {
    let x: u8 = 250;
    println!("{:?} {} {} {:?}", x.checked_add(10), x.wrapping_add(10), x.saturating_add(10), x.overflowing_add(1));
}`, 'None 4 255 (251, false)', 'En mode debug, `x + 10` arrête le programme ; en mode release, le calcul fait le tour sans prévenir. Ces méthodes rendent l\'intention explicite.'),
    rso('zip', 1, 'zip, enumerate et rev', R`
fn main() {
    let a = [1, 2, 3];
    let b = ["x", "y"];
    for (i, (n, s)) in a.iter().zip(b).enumerate() { print!("{i}{n}{s} "); }
    println!("{:?}", (0..10).step_by(4).rev().collect::<Vec<_>>());
}`, '01x 12y [8, 4, 0]', '`zip` s\'arrête à la plus courte des deux suites.'),
    q('string-str', 1, 'String ou &str ?', 'Une fonction lit un texte sans le garder ni le modifier. Quel type de paramètre choisir ?', ['`&str`', '`String`', '`&mut String`', '`Box<String>`'], '`&str` accepte une constante, une `String` (par `&s`) ou une portion, sans copie. Prenez une `String` si la fonction doit la **garder**.'),
    q('emprunt', 2, 'Deux emprunts en conflit', '`let p = &v[0]; v.push(4); println!("{p}");` ne compile pas. Pourquoi ?', ['`push` peut déplacer les données que `p` regarde encore', 'Un `Vec` ne peut jamais grandir après sa création', '`p` doit être déclaré avec `let mut p`', '`println!` prend possession de `p`'], 'C\'est l\'itérateur invalide du C++, attrapé à la compilation. Copiez la valeur (`let p = v[0];`) ou affichez avant d\'ajouter.'),
    q('unwrap', 2, 'Quand utiliser unwrap ?', 'Dans un serveur, où `unwrap()` est-il acceptable ?', ['Dans un test ou quand l\'échec est vraiment impossible', 'Partout, car Rust garantit qu\'il ne peut pas échouer', 'Sur toute donnée envoyée par l\'utilisateur', 'Seulement après une lecture sur le réseau'], '`unwrap` sur `None` ou `Err` arrête le fil. Préférez `?`, `unwrap_or`, ou `expect("raison")` qui explique la certitude.'),
    q('send-sync', 3, 'Rc entre deux fils', 'Le compilateur refuse : « `Rc<i32>` cannot be sent between threads safely ». Que faire ?', ['Remplacer `Rc` par `Arc`', 'Ajouter `unsafe` devant `thread::spawn`', 'Remplacer `Rc` par `RefCell`', 'Ajouter `\'static` au type'], 'Le compteur de `Rc` n\'est pas protégé. `Arc` utilise des opérations atomiques ; pour modifier la valeur : `Arc<Mutex<T>>`.'),
    q('clippy', 1, 'Les outils de Cargo', 'Quelle commande signale les écritures maladroites et les erreurs courantes ?', ['`cargo clippy`', '`cargo fmt`', '`cargo tree`', '`cargo bench`'], '`cargo fmt` met en forme, `cargo test` teste, `cargo clippy` relit comme un collègue expérimenté.'),
  ]);
})();
