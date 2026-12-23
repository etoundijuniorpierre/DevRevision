/* Problèmes de logique partagés (2/2) : un problème par notion, du plus simple au plus complet.
 * Conditions, boucles, fonctions, maths, chaînes, tableaux, dictionnaires, simulations concrètes, bits.
 * Solutions : py, java (compatible Java 8), js, dart. Les autres langages sont dans core_langs.js.
 */
(function () {
  const R = String.raw;

  RD.core([
    // ======================= CONDITIONS =======================
    { id: 'c-age', cat: 'conditions', lvl: 1, title: 'Catégorie d\'âge', fn: 'categorieAge', sig: 'age:int -> str',
      desc: 'Renvoyez `"enfant"` (moins de 12 ans), `"ado"` (12 à 17), `"adulte"` (18 à 64) ou `"senior"` (65 et plus).\n\nAvant de coder, faites le **tableau de cas** avec les limites : 11, 12, 17, 18, 64, 65.',
      hint: ['Une suite de `if` / `else if`, du plus petit âge au plus grand.', 'Avec `if age < 12` puis `if age < 18`… chaque test n\'a pas besoin de répéter la borne basse : les cas précédents ont déjà été éliminés.'],
      t: [[[5], 'enfant'], [[11], 'enfant'], [[12], 'ado'], [[17], 'ado'], [[18], 'adulte'], [[64], 'adulte'], [[65], 'senior'], [[90], 'senior']],
      py: R`if age < 12:
    return "enfant"
if age < 18:
    return "ado"
if age < 65:
    return "adulte"
return "senior"`,
      java: R`if (age < 12) return "enfant";
if (age < 18) return "ado";
if (age < 65) return "adulte";
return "senior";`,
      js: R`if (age < 12) return "enfant";
if (age < 18) return "ado";
if (age < 65) return "adulte";
return "senior";`,
      dart: R`if (age < 12) return 'enfant';
if (age < 18) return 'ado';
if (age < 65) return 'adulte';
return 'senior';` },

    { id: 'c-max3', cat: 'conditions', lvl: 1, title: 'Le plus grand de trois', fn: 'maxDeTrois', sig: 'a:int, b:int, c:int -> int',
      desc: 'Renvoyez le plus grand des trois entiers **sans** utiliser de fonction `max`.',
      hint: 'Gardez le plus grand « vu jusqu\'ici » : partez de `a`, puis comparez avec `b`, puis avec `c`.',
      t: [[[1, 2, 3], 3], [[3, 2, 1], 3], [[2, 3, 1], 3], [[-1, -5, -2], -1], [[4, 4, 2], 4]],
      py: R`m = a
if b > m:
    m = b
if c > m:
    m = c
return m`,
      java: R`int m = a;
if (b > m) m = b;
if (c > m) m = c;
return m;`,
      js: R`let m = a;
if (b > m) m = b;
if (c > m) m = c;
return m;`,
      dart: R`var m = a;
if (b > m) m = b;
if (c > m) m = c;
return m;` },

    { id: 'c-cinema', cat: 'conditions', lvl: 1, title: 'Prix d\'une place de cinéma', fn: 'prixCinema', sig: 'age:int, etudiant:bool -> float',
      desc: 'Calculez le prix de la place :\n- moins de 4 ans : **gratuit** (0) ;\n- 65 ans et plus : **7,5** € ;\n- moins de 18 ans **ou** étudiant : **6,5** € ;\n- sinon **10** €.\n\nLes règles sont appliquées **dans cet ordre** (un senior étudiant paie 7,5).',
      hint: 'Respectez l\'ordre des règles : chaque `return` élimine un cas.',
      t: [[[2, false], 0], [[10, false], 6.5], [[25, true], 6.5], [[25, false], 10], [[70, true], 7.5], [[17, false], 6.5], [[18, false], 10], [[4, false], 6.5]],
      py: R`if age < 4:
    return 0.0
if age >= 65:
    return 7.5
if age < 18 or etudiant:
    return 6.5
return 10.0`,
      java: R`if (age < 4) return 0;
if (age >= 65) return 7.5;
if (age < 18 || etudiant) return 6.5;
return 10;`,
      js: R`if (age < 4) return 0;
if (age >= 65) return 7.5;
if (age < 18 || etudiant) return 6.5;
return 10;`,
      dart: R`if (age < 4) return 0;
if (age >= 65) return 7.5;
if (age < 18 || etudiant) return 6.5;
return 10;` },

    { id: 'c-imc', cat: 'conditions', lvl: 1, title: 'Indice de masse corporelle', fn: 'categorieImc', sig: 'poids:float, taille:float -> str',
      desc: 'L\'IMC vaut `poids / (taille × taille)` (poids en kg, taille en m). Renvoyez `"maigreur"` (IMC < 18,5), `"normal"` (< 25), `"surpoids"` (< 30) ou `"obésité"`.',
      t: [[[50, 1.8], 'maigreur'], [[70, 1.75], 'normal'], [[85, 1.75], 'surpoids'], [[110, 1.7], 'obésité'], [[60, 1.8], 'normal']],
      py: R`imc = poids / (taille * taille)
if imc < 18.5:
    return "maigreur"
if imc < 25:
    return "normal"
if imc < 30:
    return "surpoids"
return "obésité"`,
      java: R`double imc = poids / (taille * taille);
if (imc < 18.5) return "maigreur";
if (imc < 25) return "normal";
if (imc < 30) return "surpoids";
return "obésité";`,
      js: R`const imc = poids / (taille * taille);
if (imc < 18.5) return "maigreur";
if (imc < 25) return "normal";
if (imc < 30) return "surpoids";
return "obésité";`,
      dart: R`final imc = poids / (taille * taille);
if (imc < 18.5) return 'maigreur';
if (imc < 25) return 'normal';
if (imc < 30) return 'surpoids';
return 'obésité';` },

    { id: 'c-saison', cat: 'conditions', lvl: 1, title: 'La saison d\'un mois', fn: 'saison', sig: 'mois:int -> str',
      desc: 'Pour un numéro de mois (1 = janvier), renvoyez `"hiver"` (12, 1, 2), `"printemps"` (3 à 5), `"été"` (6 à 8), `"automne"` (9 à 11), ou `"invalide"` pour tout autre nombre.',
      hint: 'Commencez par éliminer les mois invalides (clause de garde). Un `switch`/`match` avec plusieurs valeurs par cas est très lisible ici.',
      t: [[[1], 'hiver'], [[12], 'hiver'], [[3], 'printemps'], [[5], 'printemps'], [[6], 'été'], [[8], 'été'], [[9], 'automne'], [[11], 'automne'], [[13], 'invalide'], [[0], 'invalide']],
      py: R`if mois < 1 or mois > 12:
    return "invalide"
if mois == 12 or mois <= 2:
    return "hiver"
if mois <= 5:
    return "printemps"
if mois <= 8:
    return "été"
return "automne"`,
      java: R`switch (mois) {
    case 12: case 1: case 2: return "hiver";
    case 3: case 4: case 5: return "printemps";
    case 6: case 7: case 8: return "été";
    case 9: case 10: case 11: return "automne";
    default: return "invalide";
}`,
      js: R`switch (mois) {
  case 12: case 1: case 2: return "hiver";
  case 3: case 4: case 5: return "printemps";
  case 6: case 7: case 8: return "été";
  case 9: case 10: case 11: return "automne";
  default: return "invalide";
}`,
      dart: R`switch (mois) {
  case 12 || 1 || 2:
    return 'hiver';
  case 3 || 4 || 5:
    return 'printemps';
  case 6 || 7 || 8:
    return 'été';
  case 9 || 10 || 11:
    return 'automne';
  default:
    return 'invalide';
}` },

    { id: 'c-jours-mois', cat: 'conditions', lvl: 2, title: 'Nombre de jours dans un mois', fn: 'joursDansMois', sig: 'mois:int, annee:int -> int',
      desc: 'Renvoyez le nombre de jours du mois. Février a 29 jours les années **bissextiles** : divisibles par 4 mais pas par 100, **ou** divisibles par 400.',
      hint: ['Avril, juin, septembre et novembre ont 30 jours.', 'Bissextile : `(a % 4 == 0 && a % 100 != 0) || a % 400 == 0`.'],
      t: [[[1, 2023], 31], [[2, 2023], 28], [[2, 2024], 29], [[2, 1900], 28], [[2, 2000], 29], [[4, 2023], 30], [[11, 2020], 30], [[12, 2020], 31]],
      py: R`if mois == 2:
    bissextile = (annee % 4 == 0 and annee % 100 != 0) or annee % 400 == 0
    return 29 if bissextile else 28
if mois in (4, 6, 9, 11):
    return 30
return 31`,
      java: R`if (mois == 2) {
    boolean bissextile = (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;
    return bissextile ? 29 : 28;
}
if (mois == 4 || mois == 6 || mois == 9 || mois == 11) return 30;
return 31;`,
      js: R`if (mois === 2) {
  const bissextile = (annee % 4 === 0 && annee % 100 !== 0) || annee % 400 === 0;
  return bissextile ? 29 : 28;
}
if ([4, 6, 9, 11].includes(mois)) return 30;
return 31;`,
      dart: R`if (mois == 2) {
  final bissextile = (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0;
  return bissextile ? 29 : 28;
}
if ([4, 6, 9, 11].contains(mois)) return 30;
return 31;` },

    { id: 'c-feu', cat: 'conditions', lvl: 1, title: 'Feu tricolore', fn: 'feuSuivant', sig: 'couleur:str -> str',
      desc: 'Un feu passe du `"vert"` à l\'`"orange"`, de l\'`"orange"` au `"rouge"`, et du `"rouge"` au `"vert"`. Renvoyez la couleur suivante, ou `"inconnu"` pour toute autre valeur.',
      t: [[['vert'], 'orange'], [['orange'], 'rouge'], [['rouge'], 'vert'], [['bleu'], 'inconnu'], [[''], 'inconnu']],
      py: R`if couleur == "vert":
    return "orange"
elif couleur == "orange":
    return "rouge"
elif couleur == "rouge":
    return "vert"
return "inconnu"`,
      java: R`switch (couleur) {      // switch sur une chaîne : Java 7+
    case "vert": return "orange";
    case "orange": return "rouge";
    case "rouge": return "vert";
    default: return "inconnu";
}`,
      js: R`switch (couleur) {
  case "vert": return "orange";
  case "orange": return "rouge";
  case "rouge": return "vert";
  default: return "inconnu";
}`,
      dart: R`return switch (couleur) {
  'vert' => 'orange',
  'orange' => 'rouge',
  'rouge' => 'vert',
  _ => 'inconnu',
};` },

    { id: 'c-chifoumi', cat: 'conditions', lvl: 2, title: 'Pierre, feuille, ciseaux', fn: 'chifoumi', sig: 'a:str, b:str -> int',
      desc: 'Deux joueurs jouent `"pierre"`, `"feuille"` ou `"ciseaux"`. La pierre bat les ciseaux, les ciseaux battent la feuille, la feuille bat la pierre. Renvoyez `1` si le joueur A gagne, `-1` si B gagne, `0` en cas d\'égalité.',
      hint: ['Traitez d\'abord l\'égalité.', 'Ensuite, il suffit de lister les 3 cas où A gagne ; tous les autres sont des victoires de B.'],
      t: [[['pierre', 'ciseaux'], 1], [['ciseaux', 'pierre'], -1], [['feuille', 'feuille'], 0], [['feuille', 'pierre'], 1], [['ciseaux', 'feuille'], 1], [['pierre', 'feuille'], -1]],
      py: R`if a == b:
    return 0
gagne = (a == "pierre" and b == "ciseaux") or (a == "ciseaux" and b == "feuille") or (a == "feuille" and b == "pierre")
return 1 if gagne else -1`,
      java: R`if (a.equals(b)) return 0;
boolean gagne = (a.equals("pierre") && b.equals("ciseaux"))
        || (a.equals("ciseaux") && b.equals("feuille"))
        || (a.equals("feuille") && b.equals("pierre"));
return gagne ? 1 : -1;`,
      js: R`if (a === b) return 0;
const bat = { pierre: "ciseaux", ciseaux: "feuille", feuille: "pierre" };
return bat[a] === b ? 1 : -1;`,
      dart: R`if (a == b) return 0;
const bat = {'pierre': 'ciseaux', 'ciseaux': 'feuille', 'feuille': 'pierre'};
return bat[a] == b ? 1 : -1;` },

    { id: 'c-date', cat: 'conditions', lvl: 2, title: 'Date valide ?', fn: 'dateValide', sig: 'jour:int, mois:int, annee:int -> bool',
      desc: 'Renvoyez `vrai` si la date existe (pensez aux années bissextiles pour le 29 février).',
      hint: 'Vérifiez d\'abord le mois (1 à 12), puis calculez le nombre de jours de ce mois.',
      t: [[[29, 2, 2024], true], [[29, 2, 2023], false], [[31, 4, 2023], false], [[30, 4, 2023], true], [[0, 1, 2023], false], [[15, 13, 2023], false], [[31, 12, 1999], true]],
      py: R`if mois < 1 or mois > 12 or jour < 1:
    return False
if mois == 2:
    bissextile = (annee % 4 == 0 and annee % 100 != 0) or annee % 400 == 0
    maxi = 29 if bissextile else 28
elif mois in (4, 6, 9, 11):
    maxi = 30
else:
    maxi = 31
return jour <= maxi`,
      java: R`if (mois < 1 || mois > 12 || jour < 1) return false;
int maxi;
if (mois == 2) maxi = ((annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0) ? 29 : 28;
else if (mois == 4 || mois == 6 || mois == 9 || mois == 11) maxi = 30;
else maxi = 31;
return jour <= maxi;`,
      js: R`if (mois < 1 || mois > 12 || jour < 1) return false;
let maxi = 31;
if (mois === 2) maxi = (annee % 4 === 0 && annee % 100 !== 0) || annee % 400 === 0 ? 29 : 28;
else if ([4, 6, 9, 11].includes(mois)) maxi = 30;
return jour <= maxi;`,
      dart: R`if (mois < 1 || mois > 12 || jour < 1) return false;
var maxi = 31;
if (mois == 2) {
  maxi = (annee % 4 == 0 && annee % 100 != 0) || annee % 400 == 0 ? 29 : 28;
} else if ([4, 6, 9, 11].contains(mois)) {
  maxi = 30;
}
return jour <= maxi;` },

    { id: 'c-equation', cat: 'conditions', lvl: 2, title: 'Solutions d\'une équation du second degré', fn: 'nbSolutions', sig: 'a:int, b:int, c:int -> int',
      desc: 'Pour l\'équation `a·x² + b·x + c = 0` (avec `a ≠ 0`), renvoyez le nombre de solutions réelles : calculez le discriminant `Δ = b² − 4ac` ; s\'il est positif : 2, nul : 1, négatif : 0.',
      t: [[[1, -3, 2], 2], [[1, 2, 1], 1], [[1, 0, 1], 0], [[2, 4, -6], 2], [[1, -4, 4], 1], [[3, 1, 5], 0]],
      py: R`delta = b * b - 4 * a * c
if delta > 0:
    return 2
if delta == 0:
    return 1
return 0`,
      java: R`int delta = b * b - 4 * a * c;
if (delta > 0) return 2;
if (delta == 0) return 1;
return 0;`,
      js: R`const delta = b * b - 4 * a * c;
if (delta > 0) return 2;
if (delta === 0) return 1;
return 0;`,
      dart: R`final delta = b * b - 4 * a * c;
if (delta > 0) return 2;
if (delta == 0) return 1;
return 0;` },

    { id: 'c-remise', cat: 'conditions', lvl: 1, title: 'Remise selon le montant', fn: 'prixApresRemise', sig: 'total:float -> float',
      desc: 'Un magasin accorde **10 %** de remise à partir de 100 €, **5 %** à partir de 50 €, rien en dessous. Renvoyez le montant à payer.',
      t: [[[40], 40], [[50], 47.5], [[80], 76], [[100], 90], [[200], 180], [[99.99], 94.9905]],
      py: R`if total >= 100:
    return total * 0.9
if total >= 50:
    return total * 0.95
return total`,
      java: R`if (total >= 100) return total * 0.9;
if (total >= 50) return total * 0.95;
return total;`,
      js: R`if (total >= 100) return total * 0.9;
if (total >= 50) return total * 0.95;
return total;`,
      dart: R`if (total >= 100) return total * 0.9;
if (total >= 50) return total * 0.95;
return total;` },

    { id: 'c-lettre', cat: 'conditions', lvl: 1, title: 'Note en lettre', fn: 'noteLettre', sig: 'note:int -> str',
      desc: 'Convertissez une note sur 100 en lettre : `A` (90 et plus), `B` (80–89), `C` (70–79), `D` (60–69), `F` (moins de 60).',
      t: [[[95], 'A'], [[90], 'A'], [[89], 'B'], [[80], 'B'], [[75], 'C'], [[60], 'D'], [[59], 'F'], [[0], 'F']],
      py: R`if note >= 90:
    return "A"
if note >= 80:
    return "B"
if note >= 70:
    return "C"
if note >= 60:
    return "D"
return "F"`,
      java: R`if (note >= 90) return "A";
if (note >= 80) return "B";
if (note >= 70) return "C";
if (note >= 60) return "D";
return "F";`,
      js: R`if (note >= 90) return "A";
if (note >= 80) return "B";
if (note >= 70) return "C";
if (note >= 60) return "D";
return "F";`,
      dart: R`if (note >= 90) return 'A';
if (note >= 80) return 'B';
if (note >= 70) return 'C';
if (note >= 60) return 'D';
return 'F';` },

    { id: 'c-intervalle', cat: 'conditions', lvl: 1, title: 'Dans l\'intervalle ?', fn: 'dansIntervalle', sig: 'x:int, a:int, b:int -> bool',
      desc: 'Renvoyez `vrai` si `x` est compris entre `a` et `b` **inclus**. Attention : `a` peut être plus grand que `b` (l\'intervalle [10, 1] est le même que [1, 10]).',
      hint: 'Calculez d\'abord la plus petite et la plus grande des deux bornes.',
      t: [[[5, 1, 10], true], [[1, 1, 10], true], [[10, 1, 10], true], [[0, 1, 10], false], [[5, 10, 1], true], [[11, 10, 1], false]],
      py: R`bas, haut = (a, b) if a <= b else (b, a)
return bas <= x <= haut`,
      java: R`int bas = Math.min(a, b), haut = Math.max(a, b);
return x >= bas && x <= haut;`,
      js: R`const bas = Math.min(a, b), haut = Math.max(a, b);
return x >= bas && x <= haut;`,
      dart: R`final bas = a < b ? a : b, haut = a < b ? b : a;
return x >= bas && x <= haut;` },

    { id: 'c-mdp', cat: 'conditions', lvl: 2, title: 'Force d\'un mot de passe', fn: 'forceMdp', sig: 'mdp:str -> str',
      desc: 'Un mot de passe de moins de 8 caractères est `"faible"`. Sinon, comptez les critères présents parmi : une **minuscule**, une **majuscule**, un **chiffre**, un **autre caractère** (ni lettre ni chiffre). 4 critères : `"fort"` ; 3 : `"moyen"` ; moins : `"faible"`.',
      hint: ['Utilisez quatre booléens (drapeaux) mis à vrai pendant le parcours.', 'Ne comptez chaque critère qu\'une fois.'],
      t: [[['abc'], 'faible'], [['abcdefgh'], 'faible'], [['abcdEFGH'], 'faible'], [['abcdEF12'], 'moyen'], [['abcD12!x'], 'fort'], [['ABCD1234!'], 'moyen'], [['Ab1!'], 'faible']],
      py: R`if len(mdp) < 8:
    return "faible"
minus = majus = chiffre = autre = False
for c in mdp:
    if c.islower():
        minus = True
    elif c.isupper():
        majus = True
    elif c.isdigit():
        chiffre = True
    else:
        autre = True
n = minus + majus + chiffre + autre
if n == 4:
    return "fort"
return "moyen" if n == 3 else "faible"`,
      java: R`if (mdp.length() < 8) return "faible";
boolean minus = false, majus = false, chiffre = false, autre = false;
for (char c : mdp.toCharArray()) {
    if (Character.isLowerCase(c)) minus = true;
    else if (Character.isUpperCase(c)) majus = true;
    else if (Character.isDigit(c)) chiffre = true;
    else autre = true;
}
int n = (minus ? 1 : 0) + (majus ? 1 : 0) + (chiffre ? 1 : 0) + (autre ? 1 : 0);
if (n == 4) return "fort";
return n == 3 ? "moyen" : "faible";`,
      js: R`if (mdp.length < 8) return "faible";
const criteres = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/];
const n = criteres.filter((re) => re.test(mdp)).length;
if (n === 4) return "fort";
return n === 3 ? "moyen" : "faible";`,
      dart: R`if (mdp.length < 8) return 'faible';
final criteres = [RegExp('[a-z]'), RegExp('[A-Z]'), RegExp('[0-9]'), RegExp('[^a-zA-Z0-9]')];
final n = criteres.where((re) => re.hasMatch(mdp)).length;
if (n == 4) return 'fort';
return n == 3 ? 'moyen' : 'faible';` },

    { id: 'c-heure', cat: 'conditions', lvl: 1, title: 'Heure valide ?', fn: 'heureValide', sig: 'h:int, m:int -> bool',
      desc: 'Renvoyez `vrai` si `h:m` est une heure valide sur 24 h (heures de 0 à 23, minutes de 0 à 59).',
      t: [[[0, 0], true], [[23, 59], true], [[24, 0], false], [[12, 60], false], [[-1, 30], false], [[7, 5], true]],
      py: R`return 0 <= h <= 23 and 0 <= m <= 59`,
      java: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59;`,
      js: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59;`,
      dart: R`return h >= 0 && h <= 23 && m >= 0 && m <= 59;` },

    { id: 'c-tri3', cat: 'conditions', lvl: 2, title: 'Trier trois nombres', fn: 'trierTrois', sig: 'a:int, b:int, c:int -> int[]',
      desc: 'Renvoyez les trois nombres dans l\'ordre croissant, **sans** fonction de tri : uniquement avec des comparaisons et des échanges.',
      hint: 'Trois comparaisons suffisent : si a > b, échangez ; si b > c, échangez ; si a > b, échangez encore.',
      t: [[[3, 1, 2], [1, 2, 3]], [[1, 2, 3], [1, 2, 3]], [[3, 2, 1], [1, 2, 3]], [[2, 2, 1], [1, 2, 2]], [[-1, 5, 0], [-1, 0, 5]]],
      py: R`if a > b:
    a, b = b, a
if b > c:
    b, c = c, b
if a > b:
    a, b = b, a
return [a, b, c]`,
      java: R`int t;
if (a > b) { t = a; a = b; b = t; }
if (b > c) { t = b; b = c; c = t; }
if (a > b) { t = a; a = b; b = t; }
return new int[]{a, b, c};`,
      js: R`if (a > b) [a, b] = [b, a];
if (b > c) [b, c] = [c, b];
if (a > b) [a, b] = [b, a];
return [a, b, c];`,
      dart: R`int t;
if (a > b) { t = a; a = b; b = t; }
if (b > c) { t = b; b = c; c = t; }
if (a > b) { t = a; a = b; b = t; }
return [a, b, c];` },

    // ======================= BOUCLES =======================
    { id: 'b-rebours', cat: 'boucles', lvl: 1, title: 'Compte à rebours', fn: 'compteARebours', sig: 'n:int -> int[]',
      desc: 'Renvoyez la liste `n, n-1, …, 1, 0`.',
      hint: 'Une boucle qui part de `n` et **descend** jusqu\'à 0 inclus.',
      t: [[[3], [3, 2, 1, 0]], [[0], [0]], [[5], [5, 4, 3, 2, 1, 0]]],
      py: R`return [i for i in range(n, -1, -1)]`,
      java: R`int[] res = new int[n + 1];
for (int i = 0; i <= n; i++) res[i] = n - i;
return res;`,
      js: R`const res = [];
for (let i = n; i >= 0; i--) res.push(i);
return res;`,
      dart: R`final res = <int>[];
for (var i = n; i >= 0; i--) res.add(i);
return res;` },

    { id: 'b-somme-pairs', cat: 'boucles', lvl: 1, title: 'Somme des nombres pairs', fn: 'sommePairs', sig: 'n:int -> int',
      desc: 'Calculez la somme des nombres pairs de 0 à `n` inclus (n ≥ 0).',
      hint: 'Accumulateur + boucle avec un pas de 2, ou un test `i % 2 == 0`.',
      t: [[[10], 30], [[0], 0], [[1], 0], [[7], 12], [[100], 2550]],
      py: R`total = 0
for i in range(0, n + 1, 2):
    total += i
return total`,
      java: R`int total = 0;
for (int i = 0; i <= n; i += 2) total += i;
return total;`,
      js: R`let total = 0;
for (let i = 0; i <= n; i += 2) total += i;
return total;`,
      dart: R`var total = 0;
for (var i = 0; i <= n; i += 2) total += i;
return total;` },

    { id: 'b-multiples', cat: 'boucles', lvl: 1, title: 'Les k premiers multiples', fn: 'multiples', sig: 'n:int, k:int -> int[]',
      desc: 'Renvoyez les `k` premiers multiples non nuls de `n` : `n, 2n, …, kn`.',
      t: [[[3, 4], [3, 6, 9, 12]], [[5, 1], [5]], [[7, 0], []], [[-2, 3], [-2, -4, -6]]],
      py: R`return [n * i for i in range(1, k + 1)]`,
      java: R`int[] res = new int[k];
for (int i = 1; i <= k; i++) res[i - 1] = n * i;
return res;`,
      js: R`const res = [];
for (let i = 1; i <= k; i++) res.push(n * i);
return res;`,
      dart: R`return [for (var i = 1; i <= k; i++) n * i];` },

    { id: 'b-produit-chiffres', cat: 'boucles', lvl: 1, title: 'Produit des chiffres', fn: 'produitChiffres', sig: 'n:int -> int',
      desc: 'Renvoyez le produit des chiffres de `n` (n ≥ 0). Par convention, le produit des chiffres de 0 est 0.',
      hint: '`n % 10` donne le dernier chiffre et `n / 10` (division entière) le retire. Attention : l\'accumulateur d\'un **produit** démarre à 1.',
      t: [[[123], 6], [[0], 0], [[5], 5], [[405], 0], [[999], 729]],
      py: R`if n == 0:
    return 0
p = 1
while n > 0:
    p *= n % 10
    n //= 10
return p`,
      java: R`if (n == 0) return 0;
int p = 1;
while (n > 0) { p *= n % 10; n /= 10; }
return p;`,
      js: R`if (n === 0) return 0;
let p = 1;
while (n > 0) { p *= n % 10; n = Math.floor(n / 10); }
return p;`,
      dart: R`if (n == 0) return 0;
var p = 1;
while (n > 0) { p *= n % 10; n ~/= 10; }
return p;` },

    { id: 'b-collatz', cat: 'boucles', lvl: 2, title: 'Conjecture de Syracuse', fn: 'etapesCollatz', sig: 'n:int -> int',
      desc: 'Partant de `n ≥ 1` : si n est pair, on le divise par 2 ; sinon on calcule `3n + 1`. On recommence jusqu\'à atteindre 1. Renvoyez le **nombre d\'étapes**.\n\nExemple : 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 : **8** étapes.',
      hint: 'Une boucle `while n != 1` avec un compteur : on ne sait pas à l\'avance combien de tours il faudra.',
      t: [[[1], 0], [[2], 1], [[3], 7], [[6], 8], [[7], 16], [[27], 111]],
      py: R`etapes = 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    etapes += 1
return etapes`,
      java: R`int etapes = 0;
while (n != 1) {
    n = (n % 2 == 0) ? n / 2 : 3 * n + 1;
    etapes++;
}
return etapes;`,
      js: R`let etapes = 0;
while (n !== 1) {
  n = n % 2 === 0 ? n / 2 : 3 * n + 1;
  etapes++;
}
return etapes;`,
      dart: R`var etapes = 0;
while (n != 1) {
  n = n % 2 == 0 ? n ~/ 2 : 3 * n + 1;
  etapes++;
}
return etapes;` },

    { id: 'b-premiers', cat: 'boucles', lvl: 2, title: 'Nombres premiers jusqu\'à n', fn: 'premiersJusqua', sig: 'n:int -> int[]',
      desc: 'Renvoyez la liste des nombres premiers inférieurs ou égaux à `n`.',
      hint: ['Deux boucles imbriquées : pour chaque candidat, cherchez un diviseur entre 2 et sa racine carrée.', 'Plus efficace : le **crible d\'Ératosthène** (barrez les multiples de chaque premier).'],
      t: [[[10], [2, 3, 5, 7]], [[1], []], [[2], [2]], [[20], [2, 3, 5, 7, 11, 13, 17, 19]]],
      py: R`if n < 2:
    return []
premier = [True] * (n + 1)
premier[0] = premier[1] = False
i = 2
while i * i <= n:
    if premier[i]:
        for j in range(i * i, n + 1, i):
            premier[j] = False
    i += 1
return [k for k in range(n + 1) if premier[k]]`,
      java: R`List<Integer> res = new ArrayList<>();
for (int k = 2; k <= n; k++) {
    boolean estPremier = true;
    for (int d = 2; d * d <= k; d++) {
        if (k % d == 0) { estPremier = false; break; }
    }
    if (estPremier) res.add(k);
}
int[] t = new int[res.size()];
for (int i = 0; i < t.length; i++) t[i] = res.get(i);
return t;`,
      js: R`const res = [];
for (let k = 2; k <= n; k++) {
  let estPremier = true;
  for (let d = 2; d * d <= k; d++) {
    if (k % d === 0) { estPremier = false; break; }
  }
  if (estPremier) res.push(k);
}
return res;`,
      dart: R`final res = <int>[];
for (var k = 2; k <= n; k++) {
  var estPremier = true;
  for (var d = 2; d * d <= k; d++) {
    if (k % d == 0) { estPremier = false; break; }
  }
  if (estPremier) res.add(k);
}
return res;` },

    { id: 'b-carres', cat: 'boucles', lvl: 1, title: 'Somme des carrés', fn: 'sommeCarres', sig: 'n:int -> int',
      desc: 'Calculez `1² + 2² + … + n²` (n ≥ 0).',
      t: [[[3], 14], [[0], 0], [[1], 1], [[10], 385], [[100], 338350]],
      py: R`return sum(i * i for i in range(1, n + 1))`,
      java: R`int s = 0;
for (int i = 1; i <= n; i++) s += i * i;
return s;`,
      js: R`let s = 0;
for (let i = 1; i <= n; i++) s += i * i;
return s;`,
      dart: R`var s = 0;
for (var i = 1; i <= n; i++) s += i * i;
return s;` },

    { id: 'b-triangle', cat: 'boucles', lvl: 1, title: 'Triangle d\'étoiles', fn: 'triangleEtoiles', sig: 'n:int -> str[]',
      desc: 'Renvoyez `n` lignes : la ligne `i` (à partir de 1) contient `i` étoiles.\n\n´´´\n*\n**\n***\n´´´',
      hint: 'Boucle externe sur les lignes ; pour chaque ligne, construisez la chaîne (boucle interne ou répétition).',
      t: [[[3], ['*', '**', '***']], [[1], ['*']], [[0], []], [[5], ['*', '**', '***', '****', '*****']]],
      py: R`return ["*" * i for i in range(1, n + 1)]`,
      java: R`String[] res = new String[n];
StringBuilder ligne = new StringBuilder();
for (int i = 0; i < n; i++) {
    ligne.append('*');
    res[i] = ligne.toString();
}
return res;`,
      js: R`const res = [];
for (let i = 1; i <= n; i++) res.push("*".repeat(i));
return res;`,
      dart: R`return [for (var i = 1; i <= n; i++) '*' * i];` },

    { id: 'b-pyramide', cat: 'boucles', lvl: 2, title: 'Pyramide centrée', fn: 'pyramide', sig: 'n:int -> str[]',
      desc: 'Renvoyez une pyramide de `n` étages : la ligne `i` (de 1 à n) contient `n - i` espaces puis `2i - 1` étoiles (pas d\'espaces à droite).\n\n´´´\n  *\n ***\n*****\n´´´',
      hint: 'Calculez séparément le nombre d\'espaces et le nombre d\'étoiles de chaque ligne.',
      t: [[[3], ['  *', ' ***', '*****']], [[1], ['*']], [[2], [' *', '***']], [[0], []]],
      py: R`return [" " * (n - i) + "*" * (2 * i - 1) for i in range(1, n + 1)]`,
      java: R`String[] res = new String[n];
for (int i = 1; i <= n; i++) {
    StringBuilder sb = new StringBuilder();
    for (int k = 0; k < n - i; k++) sb.append(' ');
    for (int k = 0; k < 2 * i - 1; k++) sb.append('*');
    res[i - 1] = sb.toString();
}
return res;`,
      js: R`const res = [];
for (let i = 1; i <= n; i++) res.push(" ".repeat(n - i) + "*".repeat(2 * i - 1));
return res;`,
      dart: R`return [for (var i = 1; i <= n; i++) ' ' * (n - i) + '*' * (2 * i - 1)];` },

    { id: 'b-damier', cat: 'boucles', lvl: 2, title: 'Damier', fn: 'damier', sig: 'n:int -> str[]',
      desc: 'Renvoyez un damier `n × n` : la case (ligne `r`, colonne `c`) vaut `#` si `r + c` est pair, `.` sinon.\n\n´´´\n#.#\n.#.\n#.#\n´´´',
      hint: 'Deux boucles imbriquées : lignes puis colonnes. La parité de `r + c` alterne naturellement.',
      t: [[[3], ['#.#', '.#.', '#.#']], [[1], ['#']], [[2], ['#.', '.#']], [[4], ['#.#.', '.#.#', '#.#.', '.#.#']]],
      py: R`return ["".join("#" if (r + c) % 2 == 0 else "." for c in range(n)) for r in range(n)]`,
      java: R`String[] res = new String[n];
for (int r = 0; r < n; r++) {
    StringBuilder sb = new StringBuilder();
    for (int c = 0; c < n; c++) sb.append((r + c) % 2 == 0 ? '#' : '.');
    res[r] = sb.toString();
}
return res;`,
      js: R`const res = [];
for (let r = 0; r < n; r++) {
  let ligne = "";
  for (let c = 0; c < n; c++) ligne += (r + c) % 2 === 0 ? "#" : ".";
  res.push(ligne);
}
return res;`,
      dart: R`final res = <String>[];
for (var r = 0; r < n; r++) {
  final sb = StringBuffer();
  for (var c = 0; c < n; c++) sb.write((r + c) % 2 == 0 ? '#' : '.');
  res.add(sb.toString());
}
return res;` },

    { id: 'b-armstrong', cat: 'boucles', lvl: 2, title: 'Nombre d\'Armstrong', fn: 'estArmstrong', sig: 'n:int -> bool',
      desc: 'Un nombre est d\'**Armstrong** s\'il est égal à la somme de ses chiffres, chacun élevé à la puissance du nombre de chiffres. Exemple : 153 = 1³ + 5³ + 3³.',
      hint: ['Comptez d\'abord les chiffres (première boucle).', 'Puis additionnez les puissances (deuxième boucle) et comparez.'],
      t: [[[153], true], [[370], true], [[9474], true], [[10], false], [[0], true], [[7], true], [[100], false]],
      py: R`k = len(str(n))
return sum(int(c) ** k for c in str(n)) == n`,
      java: R`String s = String.valueOf(n);
int k = s.length(), total = 0;
for (char c : s.toCharArray()) total += (int) Math.pow(c - '0', k);
return total == n;`,
      js: R`const s = String(n);
let total = 0;
for (const c of s) total += Number(c) ** s.length;
return total === n;`,
      dart: R`final s = n.toString();
var total = 0;
for (final c in s.split('')) {
  var p = 1;
  for (var i = 0; i < s.length; i++) p *= int.parse(c);
  total += p;
}
return total == n;` },

    { id: 'b-chiffre-max', cat: 'boucles', lvl: 1, title: 'Le plus grand chiffre', fn: 'chiffreMax', sig: 'n:int -> int',
      desc: 'Renvoyez le plus grand chiffre de `n` (n ≥ 0), en utilisant `% 10` et la division entière.',
      t: [[[1593], 9], [[0], 0], [[4444], 4], [[120], 2], [[7], 7]],
      py: R`m = 0
while n > 0:
    m = max(m, n % 10)
    n //= 10
return m`,
      java: R`int m = 0;
while (n > 0) { m = Math.max(m, n % 10); n /= 10; }
return m;`,
      js: R`let m = 0;
while (n > 0) { m = Math.max(m, n % 10); n = Math.floor(n / 10); }
return m;`,
      dart: R`var m = 0;
while (n > 0) { if (n % 10 > m) m = n % 10; n ~/= 10; }
return m;` },

    { id: 'b-epargne', cat: 'boucles', lvl: 2, title: 'Doubler son épargne', fn: 'anneesPourDoubler', sig: 'taux:float -> int',
      desc: 'Un capital de 100 € rapporte `taux` % par an (intérêts composés : chaque année, le capital est multiplié par `1 + taux/100`). Au bout de combien d\'années atteint-il **au moins** 200 € ? (taux > 0)',
      hint: 'Boucle `while capital < 200` : on ne connaît pas le nombre de tours à l\'avance.',
      t: [[[5], 15], [[10], 8], [[100], 1], [[1], 70], [[50], 2]],
      py: R`capital, annees = 100.0, 0
while capital < 200:
    capital *= 1 + taux / 100
    annees += 1
return annees`,
      java: R`double capital = 100;
int annees = 0;
while (capital < 200) { capital *= 1 + taux / 100; annees++; }
return annees;`,
      js: R`let capital = 100, annees = 0;
while (capital < 200) { capital *= 1 + taux / 100; annees++; }
return annees;`,
      dart: R`var capital = 100.0;
var annees = 0;
while (capital < 200) { capital *= 1 + taux / 100; annees++; }
return annees;` },

    { id: 'b-suite', cat: 'boucles', lvl: 1, title: 'Terme d\'une suite', fn: 'termeSuite', sig: 'n:int -> long',
      desc: 'La suite `u` est définie par `u₀ = 1` et `uₙ₊₁ = 2·uₙ + 1`. Renvoyez `uₙ`.',
      hint: 'Partez de 1 et appliquez `n` fois la règle.',
      t: [[[0], 1], [[1], 3], [[2], 7], [[5], 63], [[20], 2097151], [[40], 2199023255551]],
      py: R`u = 1
for _ in range(n):
    u = 2 * u + 1
return u`,
      java: R`long u = 1;
for (int i = 0; i < n; i++) u = 2 * u + 1;
return u;`,
      js: R`let u = 1;
for (let i = 0; i < n; i++) u = 2 * u + 1;
return u;`,
      dart: R`var u = 1;
for (var i = 0; i < n; i++) u = 2 * u + 1;
return u;` },

    // ======================= FONCTIONS =======================
    { id: 'f-cercle', cat: 'fonctions', lvl: 1, title: 'Aire d\'un disque', fn: 'aireDisque', sig: 'r:float -> float',
      desc: 'Renvoyez l\'aire d\'un disque de rayon `r` : `π × r²`. Utilisez la constante π du langage (`math.pi`, `Math.PI`…).',
      t: [[[1], 3.141592653589793], [[2], 12.566370614359172], [[0], 0], [[0.5], 0.7853981633974483]],
      py: R`import math
return math.pi * r * r`,
      java: R`return Math.PI * r * r;`,
      js: R`return Math.PI * r * r;`,
      dart: R`return 3.141592653589793 * r * r;` },

    { id: 'f-distance', cat: 'fonctions', lvl: 1, title: 'Distance entre deux points', fn: 'distance', sig: 'x1:float, y1:float, x2:float, y2:float -> float',
      desc: 'Renvoyez la distance entre les points (x1, y1) et (x2, y2) : `√((x2 − x1)² + (y2 − y1)²)` (théorème de Pythagore).',
      t: [[[0, 0, 3, 4], 5], [[1, 1, 1, 1], 0], [[-1, -1, 2, 3], 5], [[0, 0, 1, 1], 1.4142135623730951]],
      py: R`import math
return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)`,
      java: R`double dx = x2 - x1, dy = y2 - y1;
return Math.sqrt(dx * dx + dy * dy);`,
      js: R`return Math.hypot(x2 - x1, y2 - y1);`,
      dart: R`import 'dart:math';

double distance(double x1, double y1, double x2, double y2) {
  final dx = x2 - x1, dy = y2 - y1;
  return sqrt(dx * dx + dy * dy);
}` },

    { id: 'f-ttc', cat: 'fonctions', lvl: 1, title: 'Prix TTC', fn: 'prixTtc', sig: 'ht:float, taux:float -> float',
      desc: 'Renvoyez le prix toutes taxes comprises : `ht × (1 + taux / 100)`. Le taux est en pourcentage (20 pour 20 %).',
      t: [[[100, 20], 120], [[50, 5.5], 52.75], [[0, 20], 0], [[19.99, 20], 23.988]],
      py: R`return ht * (1 + taux / 100)`,
      java: R`return ht * (1 + taux / 100);`,
      js: R`return ht * (1 + taux / 100);`,
      dart: R`return ht * (1 + taux / 100);` },

    { id: 'f-duree', cat: 'fonctions', lvl: 2, title: 'Formater une durée', fn: 'formatDuree', sig: 's:int -> str',
      desc: 'Convertissez un nombre de secondes en `"HH:MM:SS"` (chaque partie sur 2 chiffres). Exemple : 3661 → `"01:01:01"`.',
      hint: ['heures = s / 3600 ; minutes = (s % 3600) / 60 ; secondes = s % 60 (divisions entières).', 'Pour ajouter un zéro devant : formatage `%02d`, `padStart(2, "0")`, `padLeft(2, \'0\')`…'],
      t: [[[3661], '01:01:01'], [[0], '00:00:00'], [[59], '00:00:59'], [[86399], '23:59:59'], [[7200], '02:00:00']],
      py: R`h, reste = divmod(s, 3600)
m, sec = divmod(reste, 60)
return f"{h:02d}:{m:02d}:{sec:02d}"`,
      java: R`return String.format("%02d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60);`,
      js: R`const deux = (x) => String(x).padStart(2, "0");
return deux(Math.floor(s / 3600)) + ":" + deux(Math.floor((s % 3600) / 60)) + ":" + deux(s % 60);`,
      dart: R`String deux(int x) => x.toString().padLeft(2, '0');
return deux(s ~/ 3600) + ':' + deux((s % 3600) ~/ 60) + ':' + deux(s % 60);` },

    { id: 'f-voyelle', cat: 'fonctions', lvl: 1, title: 'Est-ce une voyelle ?', fn: 'estVoyelle', sig: 'c:str -> bool',
      desc: 'Renvoyez `vrai` si le caractère `c` (une chaîne d\'un caractère) est une voyelle `a e i o u y`, en majuscule ou en minuscule. Ce genre de petite fonction rend le code appelant bien plus lisible.',
      t: [[['a'], true], [['E'], true], [['b'], false], [['y'], true], [['Z'], false]],
      py: R`return c.lower() in "aeiouy"`,
      java: R`return "aeiouy".indexOf(Character.toLowerCase(c.charAt(0))) >= 0;`,
      js: R`return "aeiouy".includes(c.toLowerCase());`,
      dart: R`return 'aeiouy'.contains(c.toLowerCase());` },

    { id: 'f-puissance-rapide', cat: 'fonctions', lvl: 2, title: 'Puissance rapide (récursive)', fn: 'puissanceRapide', sig: 'x:int, n:int -> long',
      desc: 'Calculez `x^n` (n ≥ 0) **récursivement** et rapidement : `x^n = (x^(n/2))²` si n est pair, et `x × (x^(n/2))²` sinon. Le nombre d\'appels est proportionnel à log(n) au lieu de n.',
      hint: ['Cas de base : x⁰ = 1.', 'Calculez `moitie = puissance(x, n / 2)` **une seule fois** et réutilisez-le.'],
      t: [[[2, 10], 1024], [[3, 0], 1], [[5, 3], 125], [[2, 40], 1099511627776], [[-2, 3], -8], [[7, 1], 7]],
      py: R`if n == 0:
    return 1
moitie = puissance_rapide(x, n // 2)
return moitie * moitie if n % 2 == 0 else moitie * moitie * x`,
      java: R`if (n == 0) return 1;
long moitie = puissanceRapide(x, n / 2);
return n % 2 == 0 ? moitie * moitie : moitie * moitie * x;`,
      js: R`if (n === 0) return 1;
const moitie = puissanceRapide(x, Math.floor(n / 2));
return n % 2 === 0 ? moitie * moitie : moitie * moitie * x;`,
      dart: R`if (n == 0) return 1;
final moitie = puissanceRapide(x, n ~/ 2);
return n % 2 == 0 ? moitie * moitie : moitie * moitie * x;` },

    { id: 'f-somme-rec', cat: 'fonctions', lvl: 2, title: 'Somme récursive', fn: 'sommeRec', sig: 'nums:int[] -> int',
      desc: 'Calculez la somme d\'une liste **sans boucle**, par récursivité : la somme d\'une liste vide vaut 0 ; sinon, c\'est le premier élément plus la somme du reste.',
      hint: 'Pour ne pas recopier la liste à chaque appel, utilisez une fonction auxiliaire qui reçoit l\'indice de départ.',
      t: [[[[1, 2, 3]], 6], [[[]], 0], [[[5]], 5], [[[-1, 1, -1]], -1], [[[10, 20, 30, 40]], 100]],
      py: R`def depuis(i):
    if i == len(nums):
        return 0
    return nums[i] + depuis(i + 1)
return depuis(0)`,
      java: R`class Solution {
    public static int sommeRec(int[] nums) {
        return depuis(nums, 0);
    }
    static int depuis(int[] nums, int i) {
        if (i == nums.length) return 0;
        return nums[i] + depuis(nums, i + 1);
    }
}`,
      js: R`const depuis = (i) => (i === nums.length ? 0 : nums[i] + depuis(i + 1));
return depuis(0);`,
      dart: R`int depuis(int i) => i == nums.length ? 0 : nums[i] + depuis(i + 1);
return depuis(0);` },

    { id: 'f-binomial', cat: 'fonctions', lvl: 2, title: 'Coefficient binomial', fn: 'binomial', sig: 'n:int, k:int -> long',
      desc: 'Renvoyez `C(n, k)`, le nombre de façons de choisir `k` éléments parmi `n` (0 si k > n). Utilisez la formule multiplicative `C(n,k) = ∏ (n − k + i) / i` pour i de 1 à k, en divisant **à chaque étape** pour éviter les débordements.',
      hint: 'À chaque étape, `r × (n − k + i)` est toujours divisible par `i` : la division reste entière.',
      t: [[[5, 2], 10], [[10, 0], 1], [[10, 10], 1], [[20, 10], 184756], [[30, 15], 155117520], [[4, 5], 0]],
      py: R`if k < 0 or k > n:
    return 0
r = 1
for i in range(1, k + 1):
    r = r * (n - k + i) // i
return r`,
      java: R`if (k < 0 || k > n) return 0;
long r = 1;
for (int i = 1; i <= k; i++) r = r * (n - k + i) / i;
return r;`,
      js: R`if (k < 0 || k > n) return 0;
let r = 1;
for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
return r;`,
      dart: R`if (k < 0 || k > n) return 0;
var r = 1;
for (var i = 1; i <= k; i++) r = r * (n - k + i) ~/ i;
return r;` },

    // ======================= MATHS =======================
    { id: 'm-ponderee', cat: 'maths', lvl: 1, title: 'Moyenne pondérée', fn: 'moyennePonderee', sig: 'notes:float[], coefs:float[] -> float',
      desc: 'Calculez la moyenne pondérée : `Σ(note × coef) / Σ(coef)`. Les deux listes ont la même taille, non nulle.',
      t: [[[[10, 20], [1, 1]], 15], [[[12, 15, 8], [2, 3, 1]], 12.833333333333334], [[[14], [3]], 14], [[[0, 20], [3, 1]], 5]],
      py: R`return sum(n * c for n, c in zip(notes, coefs)) / sum(coefs)`,
      java: R`double s = 0, c = 0;
for (int i = 0; i < notes.length; i++) { s += notes[i] * coefs[i]; c += coefs[i]; }
return s / c;`,
      js: R`let s = 0, c = 0;
for (let i = 0; i < notes.length; i++) { s += notes[i] * coefs[i]; c += coefs[i]; }
return s / c;`,
      dart: R`var s = 0.0, c = 0.0;
for (var i = 0; i < notes.length; i++) { s += notes[i] * coefs[i]; c += coefs[i]; }
return s / c;` },

    { id: 'm-facteurs', cat: 'maths', lvl: 2, title: 'Décomposition en facteurs premiers', fn: 'facteursPremiers', sig: 'n:int -> int[]',
      desc: 'Renvoyez les facteurs premiers de `n ≥ 2`, dans l\'ordre croissant, avec répétition. Exemple : 360 → `[2, 2, 2, 3, 3, 5]`.',
      hint: ['Essayez de diviser par d = 2, 3, 4… tant que c\'est possible.', 'Arrêtez quand d × d > n : ce qui reste (si > 1) est premier.'],
      t: [[[12], [2, 2, 3]], [[13], [13]], [[100], [2, 2, 5, 5]], [[2], [2]], [[97], [97]], [[360], [2, 2, 2, 3, 3, 5]]],
      py: R`res = []
d = 2
while d * d <= n:
    while n % d == 0:
        res.append(d)
        n //= d
    d += 1
if n > 1:
    res.append(n)
return res`,
      java: R`List<Integer> res = new ArrayList<>();
for (int d = 2; d * d <= n; d++) {
    while (n % d == 0) { res.add(d); n /= d; }
}
if (n > 1) res.add(n);
int[] t = new int[res.size()];
for (int i = 0; i < t.length; i++) t[i] = res.get(i);
return t;`,
      js: R`const res = [];
for (let d = 2; d * d <= n; d++) {
  while (n % d === 0) { res.push(d); n /= d; }
}
if (n > 1) res.push(n);
return res;`,
      dart: R`final res = <int>[];
for (var d = 2; d * d <= n; d++) {
  while (n % d == 0) { res.add(d); n ~/= d; }
}
if (n > 1) res.add(n);
return res;` },

    { id: 'm-amis', cat: 'maths', lvl: 2, title: 'Nombres amicaux', fn: 'sontAmis', sig: 'a:int, b:int -> bool',
      desc: 'Deux nombres **différents** sont amicaux si chacun est égal à la somme des diviseurs propres de l\'autre (diviseurs strictement inférieurs au nombre). Exemple : 220 et 284.',
      hint: 'Écrivez d\'abord une fonction auxiliaire `sommeDiviseurs(n)`.',
      t: [[[220, 284], true], [[1184, 1210], true], [[6, 6], false], [[10, 20], false], [[284, 220], true]],
      py: R`def sd(n):
    return sum(d for d in range(1, n) if n % d == 0)
return a != b and sd(a) == b and sd(b) == a`,
      java: R`class Solution {
    public static boolean sontAmis(int a, int b) {
        return a != b && sd(a) == b && sd(b) == a;
    }
    static int sd(int n) {
        int s = 0;
        for (int d = 1; d < n; d++) if (n % d == 0) s += d;
        return s;
    }
}`,
      js: R`const sd = (n) => { let s = 0; for (let d = 1; d < n; d++) if (n % d === 0) s += d; return s; };
return a !== b && sd(a) === b && sd(b) === a;`,
      dart: R`int sd(int n) { var s = 0; for (var d = 1; d < n; d++) { if (n % d == 0) s += d; } return s; }
return a != b && sd(a) == b && sd(b) == a;` },

    { id: 'm-racine', cat: 'maths', lvl: 2, title: 'Racine carrée entière', fn: 'racineEntiere', sig: 'n:int -> int',
      desc: 'Renvoyez la partie entière de √n (n ≥ 0) **sans** fonction racine : le plus grand entier `r` tel que `r × r ≤ n`.',
      hint: ['Version simple : augmentez r tant que (r+1)² ≤ n.', 'Version rapide : recherche dichotomique entre 0 et n.'],
      t: [[[0], 0], [[1], 1], [[15], 3], [[16], 4], [[17], 4], [[1000000], 1000], [[99], 9]],
      py: R`bas, haut = 0, n
while bas < haut:
    milieu = (bas + haut + 1) // 2
    if milieu * milieu <= n:
        bas = milieu
    else:
        haut = milieu - 1
return bas`,
      java: R`long bas = 0, haut = n;
while (bas < haut) {
    long milieu = (bas + haut + 1) / 2;
    if (milieu * milieu <= n) bas = milieu; else haut = milieu - 1;
}
return (int) bas;`,
      js: R`let bas = 0, haut = n;
while (bas < haut) {
  const milieu = Math.floor((bas + haut + 1) / 2);
  if (milieu * milieu <= n) bas = milieu; else haut = milieu - 1;
}
return bas;`,
      dart: R`var bas = 0, haut = n;
while (bas < haut) {
  final milieu = (bas + haut + 1) ~/ 2;
  if (milieu * milieu <= n) { bas = milieu; } else { haut = milieu - 1; }
}
return bas;` },

    { id: 'm-base', cat: 'maths', lvl: 2, title: 'Convertir dans une base', fn: 'versBase', sig: 'n:int, b:int -> str',
      desc: 'Écrivez `n ≥ 0` en base `b` (2 ≤ b ≤ 16), avec les chiffres `0-9` puis `A-F`. Exemple : 255 en base 16 → `"FF"`.',
      hint: 'Divisions successives par `b` : les restes, lus **à l\'envers**, sont les chiffres.',
      t: [[[10, 2], '1010'], [[255, 16], 'FF'], [[0, 2], '0'], [[100, 8], '144'], [[31, 16], '1F'], [[5, 3], '12']],
      py: R`chiffres = "0123456789ABCDEF"
if n == 0:
    return "0"
res = ""
while n > 0:
    res = chiffres[n % b] + res
    n //= b
return res`,
      java: R`String chiffres = "0123456789ABCDEF";
if (n == 0) return "0";
StringBuilder sb = new StringBuilder();
while (n > 0) { sb.append(chiffres.charAt(n % b)); n /= b; }
return sb.reverse().toString();`,
      js: R`const chiffres = "0123456789ABCDEF";
if (n === 0) return "0";
let res = "";
while (n > 0) { res = chiffres[n % b] + res; n = Math.floor(n / b); }
return res;`,
      dart: R`const chiffres = '0123456789ABCDEF';
if (n == 0) return '0';
var res = '';
while (n > 0) { res = chiffres[n % b] + res; n ~/= b; }
return res;` },

    { id: 'm-romain', cat: 'maths', lvl: 2, title: 'En chiffres romains', fn: 'versRomain', sig: 'n:int -> str',
      desc: 'Convertissez `n` (1 à 3999) en chiffres romains. Exemple : 1994 → `"MCMXCIV"`.',
      hint: 'Utilisez une table de valeurs **décroissantes** incluant les formes soustractives : 1000 M, 900 CM, 500 D, 400 CD, 100 C, 90 XC, 50 L, 40 XL, 10 X, 9 IX, 5 V, 4 IV, 1 I. Tant que n ≥ valeur, ajoutez le symbole et soustrayez.',
      t: [[[1], 'I'], [[4], 'IV'], [[9], 'IX'], [[14], 'XIV'], [[40], 'XL'], [[90], 'XC'], [[400], 'CD'], [[1994], 'MCMXCIV'], [[2024], 'MMXXIV'], [[3999], 'MMMCMXCIX']],
      py: R`table = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
         (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
res = ""
for valeur, symbole in table:
    while n >= valeur:
        res += symbole
        n -= valeur
return res`,
      java: R`int[] valeurs = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
String[] symboles = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
StringBuilder sb = new StringBuilder();
for (int i = 0; i < valeurs.length; i++) {
    while (n >= valeurs[i]) { sb.append(symboles[i]); n -= valeurs[i]; }
}
return sb.toString();`,
      js: R`const table = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
let res = "";
for (const [valeur, symbole] of table) {
  while (n >= valeur) { res += symbole; n -= valeur; }
}
return res;`,
      dart: R`const valeurs = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
const symboles = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
final sb = StringBuffer();
for (var i = 0; i < valeurs.length; i++) {
  while (n >= valeurs[i]) { sb.write(symboles[i]); n -= valeurs[i]; }
}
return sb.toString();` },

    { id: 'm-depuis-romain', cat: 'maths', lvl: 2, title: 'Lire des chiffres romains', fn: 'depuisRomain', sig: 's:str -> int',
      desc: 'Convertissez un nombre romain valide en entier. Règle : si un symbole est **plus petit** que celui qui le suit, on le **soustrait** (IV = 5 − 1), sinon on l\'ajoute.',
      hint: 'Parcourez la chaîne en comparant la valeur de chaque symbole à celle du suivant.',
      t: [[['I'], 1], [['IV'], 4], [['IX'], 9], [['XIV'], 14], [['XL'], 40], [['MCMXCIV'], 1994], [['MMXXIV'], 2024], [['MMMCMXCIX'], 3999]],
      py: R`v = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
total = 0
for i, c in enumerate(s):
    if i + 1 < len(s) and v[c] < v[s[i + 1]]:
        total -= v[c]
    else:
        total += v[c]
return total`,
      java: R`String symb = "IVXLCDM";
int[] val = {1, 5, 10, 50, 100, 500, 1000};
int total = 0;
for (int i = 0; i < s.length(); i++) {
    int x = val[symb.indexOf(s.charAt(i))];
    int suivant = i + 1 < s.length() ? val[symb.indexOf(s.charAt(i + 1))] : 0;
    total += x < suivant ? -x : x;
}
return total;`,
      js: R`const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
let total = 0;
for (let i = 0; i < s.length; i++) {
  const x = v[s[i]], suivant = v[s[i + 1]] || 0;
  total += x < suivant ? -x : x;
}
return total;`,
      dart: R`const v = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000};
var total = 0;
for (var i = 0; i < s.length; i++) {
  final x = v[s[i]]!;
  final suivant = i + 1 < s.length ? v[s[i + 1]]! : 0;
  total += x < suivant ? -x : x;
}
return total;` },

    { id: 'm-racine-num', cat: 'maths', lvl: 1, title: 'Racine numérique', fn: 'racineNumerique', sig: 'n:int -> int',
      desc: 'Additionnez les chiffres de `n`, puis recommencez avec le résultat, jusqu\'à obtenir un seul chiffre. Exemple : 12345 → 15 → 6.',
      hint: 'Une boucle `while n >= 10` qui contient elle-même la boucle de somme des chiffres.',
      t: [[[0], 0], [[9], 9], [[38], 2], [[12345], 6], [[99999], 9]],
      py: R`while n >= 10:
    n = sum(int(c) for c in str(n))
return n`,
      java: R`while (n >= 10) {
    int s = 0;
    while (n > 0) { s += n % 10; n /= 10; }
    n = s;
}
return n;`,
      js: R`while (n >= 10) {
  let s = 0;
  while (n > 0) { s += n % 10; n = Math.floor(n / 10); }
  n = s;
}
return n;`,
      dart: R`while (n >= 10) {
  var s = 0;
  while (n > 0) { s += n % 10; n ~/= 10; }
  n = s;
}
return n;` },

    { id: 'm-pascal', cat: 'maths', lvl: 2, title: 'Ligne du triangle de Pascal', fn: 'lignePascal', sig: 'n:int -> int[]',
      desc: 'Renvoyez la ligne `n` (à partir de 0) du triangle de Pascal : chaque nombre est la somme des deux nombres au-dessus de lui.\n\n´´´\nligne 0 : 1\nligne 1 : 1 1\nligne 2 : 1 2 1\nligne 3 : 1 3 3 1\n´´´',
      hint: 'Construisez chaque ligne à partir de la précédente, en ajoutant 1 aux deux bouts.',
      t: [[[0], [1]], [[1], [1, 1]], [[4], [1, 4, 6, 4, 1]], [[6], [1, 6, 15, 20, 15, 6, 1]]],
      py: R`ligne = [1]
for _ in range(n):
    ligne = [1] + [ligne[i] + ligne[i + 1] for i in range(len(ligne) - 1)] + [1]
return ligne`,
      java: R`int[] ligne = {1};
for (int k = 0; k < n; k++) {
    int[] suivante = new int[ligne.length + 1];
    suivante[0] = 1;
    suivante[ligne.length] = 1;
    for (int i = 1; i < ligne.length; i++) suivante[i] = ligne[i - 1] + ligne[i];
    ligne = suivante;
}
return ligne;`,
      js: R`let ligne = [1];
for (let k = 0; k < n; k++) {
  const suivante = [1];
  for (let i = 1; i < ligne.length; i++) suivante.push(ligne[i - 1] + ligne[i]);
  suivante.push(1);
  ligne = suivante;
}
return ligne;`,
      dart: R`var ligne = [1];
for (var k = 0; k < n; k++) {
  final suivante = [1];
  for (var i = 1; i < ligne.length; i++) suivante.add(ligne[i - 1] + ligne[i]);
  suivante.add(1);
  ligne = suivante;
}
return ligne;` },

    { id: 'm-pgcd-liste', cat: 'maths', lvl: 2, title: 'PGCD d\'une liste', fn: 'pgcdListe', sig: 'nums:int[] -> int',
      desc: 'Renvoyez le plus grand diviseur commun de tous les nombres de la liste (non vide, nombres ≥ 0). Indice : `pgcd(a, b, c) = pgcd(pgcd(a, b), c)`.',
      hint: 'Écrivez d\'abord `pgcd(a, b)` (algorithme d\'Euclide), puis « accumulez » sur la liste.',
      t: [[[[12, 18, 24]], 6], [[[7]], 7], [[[5, 10, 15, 20]], 5], [[[17, 19]], 1], [[[0, 6]], 6]],
      py: R`def pgcd(a, b):
    while b:
        a, b = b, a % b
    return a
g = 0
for x in nums:
    g = pgcd(g, x)
return g`,
      java: R`class Solution {
    public static int pgcdListe(int[] nums) {
        int g = 0;
        for (int x : nums) g = pgcd(g, x);
        return g;
    }
    static int pgcd(int a, int b) {
        while (b != 0) { int t = a % b; a = b; b = t; }
        return a;
    }
}`,
      js: R`const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
return nums.reduce((g, x) => pgcd(g, x), 0);`,
      dart: R`int pgcd(int a, int b) => b == 0 ? a : pgcd(b, a % b);
return nums.fold(0, (g, x) => pgcd(g, x));` },

    { id: 'm-luhn', cat: 'maths', lvl: 3, title: 'Algorithme de Luhn (cartes bancaires)', fn: 'luhnValide', sig: 's:str -> bool',
      desc: 'Les numéros de carte bancaire contiennent un chiffre de contrôle. Ignorez les espaces ; le numéro doit contenir **au moins 2 chiffres** (et rien d\'autre). En partant de la **droite**, doublez un chiffre sur deux (le 2e, le 4e…) ; si le double dépasse 9, retirez-lui 9. Le numéro est valide si la somme totale est divisible par 10.',
      hint: ['Retirez d\'abord les espaces et vérifiez qu\'il ne reste que des chiffres.', 'Parcourez de droite à gauche avec un compteur de position.'],
      t: [[['4539 3195 0343 6467'], true], [['8273 1232 7352 0569'], false], [['059'], true], [['0'], false], [['79927398713'], true], [['79927398710'], false], [['12a4'], false]],
      py: R`s = s.replace(" ", "")
if len(s) < 2 or not s.isdigit():
    return False
total = 0
for i, c in enumerate(reversed(s)):
    d = int(c)
    if i % 2 == 1:
        d *= 2
        if d > 9:
            d -= 9
    total += d
return total % 10 == 0`,
      java: R`s = s.replace(" ", "");
if (s.length() < 2) return false;
int total = 0;
for (int i = 0; i < s.length(); i++) {
    char c = s.charAt(s.length() - 1 - i);
    if (!Character.isDigit(c)) return false;
    int d = c - '0';
    if (i % 2 == 1) { d *= 2; if (d > 9) d -= 9; }
    total += d;
}
return total % 10 == 0;`,
      js: R`s = s.replaceAll(" ", "");
if (s.length < 2 || !/^\d+$/.test(s)) return false;
let total = 0;
for (let i = 0; i < s.length; i++) {
  let d = Number(s[s.length - 1 - i]);
  if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
  total += d;
}
return total % 10 === 0;`,
      dart: R`s = s.replaceAll(' ', '');
if (s.length < 2 || !RegExp(r'^\d+$').hasMatch(s)) return false;
var total = 0;
for (var i = 0; i < s.length; i++) {
  var d = int.parse(s[s.length - 1 - i]);
  if (i % 2 == 1) { d *= 2; if (d > 9) d -= 9; }
  total += d;
}
return total % 10 == 0;` },

    // ======================= CHAÎNES =======================
    { id: 's-majuscules', cat: 'chaines', lvl: 1, title: 'Compter les majuscules', fn: 'compterMajuscules', sig: 's:str -> int',
      desc: 'Renvoyez le nombre de lettres majuscules de `s`.',
      t: [[['Hello World'], 2], [['abc'], 0], [['ABC'], 3], [[''], 0], [['Le Petit Prince'], 3]],
      py: R`return sum(1 for c in s if c.isupper())`,
      java: R`int n = 0;
for (char c : s.toCharArray()) if (Character.isUpperCase(c)) n++;
return n;`,
      js: R`let n = 0;
for (const c of s) if (c !== c.toLowerCase()) n++;
return n;`,
      dart: R`var n = 0;
for (final c in s.split('')) {
  if (c != c.toLowerCase()) n++;
}
return n;` },

    { id: 's-initiales', cat: 'chaines', lvl: 1, title: 'Initiales', fn: 'initiales', sig: 'nom:str -> str',
      desc: 'Renvoyez les initiales en majuscules des mots de `nom` (séparés par un ou plusieurs espaces). Exemple : `"jean paul dupont"` → `"JPD"`.',
      hint: 'Découpez en mots en ignorant les espaces multiples (`split()` en Python, `trim().split(/\\s+/)` en JS…).',
      t: [[['jean paul dupont'], 'JPD'], [['Ada Lovelace'], 'AL'], [['  awa  '], 'A'], [['x'], 'X'], [['grace  brewster   hopper'], 'GBH']],
      py: R`return "".join(mot[0].upper() for mot in nom.split())`,
      java: R`StringBuilder sb = new StringBuilder();
for (String mot : nom.trim().split("\\s+")) {
    if (!mot.isEmpty()) sb.append(Character.toUpperCase(mot.charAt(0)));
}
return sb.toString();`,
      js: R`return nom.trim().split(/\s+/).filter(Boolean).map((m) => m[0].toUpperCase()).join("");`,
      dart: R`return nom.trim().split(RegExp(r'\s+')).where((m) => m.isNotEmpty).map((m) => m[0].toUpperCase()).join();` },

    { id: 's-pangramme', cat: 'chaines', lvl: 2, title: 'Pangramme', fn: 'estPangramme', sig: 's:str -> bool',
      desc: 'Un **pangramme** contient les 26 lettres de l\'alphabet (sans tenir compte de la casse). Exemple : « Portez ce vieux whisky au juge blond qui fume ».',
      hint: 'Rangez les lettres rencontrées dans un **ensemble**, puis vérifiez sa taille.',
      t: [[['The quick brown fox jumps over the lazy dog'], true], [['Portez ce vieux whisky au juge blond qui fume'], true], [['Bonjour'], false], [[''], false]],
      py: R`lettres = {c for c in s.lower() if "a" <= c <= "z"}
return len(lettres) == 26`,
      java: R`boolean[] vu = new boolean[26];
int n = 0;
for (char c : s.toLowerCase().toCharArray()) {
    if (c >= 'a' && c <= 'z' && !vu[c - 'a']) { vu[c - 'a'] = true; n++; }
}
return n == 26;`,
      js: R`const lettres = new Set(s.toLowerCase().replace(/[^a-z]/g, ""));
return lettres.size === 26;`,
      dart: R`final lettres = s.toLowerCase().replaceAll(RegExp('[^a-z]'), '').split('').toSet();
return lettres.length == 26;` },

    { id: 's-sans-voyelles', cat: 'chaines', lvl: 1, title: 'Retirer les voyelles', fn: 'sansVoyelles', sig: 's:str -> str',
      desc: 'Renvoyez `s` privée de ses voyelles `aeiouy` (majuscules comprises).',
      t: [[['Bonjour'], 'Bnjr'], [['AEIOUY'], ''], [['rythme'], 'rthm'], [['xyz'], 'xz'], [[''], '']],
      py: R`return "".join(c for c in s if c.lower() not in "aeiouy")`,
      java: R`StringBuilder sb = new StringBuilder();
for (char c : s.toCharArray()) {
    if ("aeiouy".indexOf(Character.toLowerCase(c)) < 0) sb.append(c);
}
return sb.toString();`,
      js: R`return s.replace(/[aeiouy]/gi, "");`,
      dart: R`return s.replaceAll(RegExp('[aeiouy]', caseSensitive: false), '');` },

    { id: 's-inverser-mots', cat: 'chaines', lvl: 1, title: 'Inverser l\'ordre des mots', fn: 'inverserMots', sig: 's:str -> str',
      desc: 'Renvoyez la phrase avec les mots dans l\'ordre inverse (les mots sont séparés par un espace). Exemple : `"le chat dort"` → `"dort chat le"`.',
      t: [[['le chat dort'], 'dort chat le'], [['bonjour'], 'bonjour'], [['a b c d'], 'd c b a']],
      py: R`return " ".join(reversed(s.split(" ")))`,
      java: R`String[] mots = s.split(" ");
StringBuilder sb = new StringBuilder();
for (int i = mots.length - 1; i >= 0; i--) {
    sb.append(mots[i]);
    if (i > 0) sb.append(' ');
}
return sb.toString();`,
      js: R`return s.split(" ").reverse().join(" ");`,
      dart: R`return s.split(' ').reversed.join(' ');` },

    { id: 's-email', cat: 'chaines', lvl: 2, title: 'Adresse e-mail plausible', fn: 'emailValide', sig: 's:str -> bool',
      desc: 'Vérifiez qu\'une adresse est plausible : **exactement un** `@`, aucun espace, une partie avant `@` non vide, et une partie après `@` qui contient un `.` qui n\'est **ni le premier ni le dernier** caractère.\n\n(Valider parfaitement un e-mail est très compliqué ; en vrai, on envoie un e-mail de confirmation.)',
      hint: 'Clauses de garde : éliminez un par un les cas invalides, puis renvoyez vrai.',
      t: [[['awa@exemple.fr'], true], [['awa.diop@ecole.sn'], true], [['awaexemple.fr'], false], [['awa@@exemple.fr'], false], [['@exemple.fr'], false], [['awa@exemple'], false], [['awa@.fr'], false], [['awa@exemple.'], false], [['a wa@exemple.fr'], false]],
      py: R`if s.count("@") != 1 or " " in s:
    return False
local, domaine = s.split("@")
if not local:
    return False
return "." in domaine[1:-1]`,
      java: R`if (s.contains(" ")) return false;
int at = s.indexOf('@');
if (at <= 0 || at != s.lastIndexOf('@')) return false;
String domaine = s.substring(at + 1);
if (domaine.length() < 3) return false;
return domaine.substring(1, domaine.length() - 1).contains(".");`,
      js: R`if (s.includes(" ")) return false;
const parts = s.split("@");
if (parts.length !== 2 || parts[0] === "") return false;
const d = parts[1];
return d.slice(1, -1).includes(".");`,
      dart: R`if (s.contains(' ')) return false;
final parts = s.split('@');
if (parts.length != 2 || parts[0].isEmpty) return false;
final d = parts[1];
return d.length > 2 && d.substring(1, d.length - 1).contains('.');` },

    { id: 's-compter-mot', cat: 'chaines', lvl: 1, title: 'Compter un mot', fn: 'compterMot', sig: 'texte:str, mot:str -> int',
      desc: 'Comptez combien de fois `mot` apparaît **comme mot entier** dans `texte` (mots séparés par des espaces), sans tenir compte des majuscules. « lalala » ne contient pas le mot « la ».',
      t: [[['Le chat et le chien', 'le'], 2], [['Bonjour', 'bonjour'], 1], [['un deux trois', 'quatre'], 0], [['La la LA lalala', 'la'], 3]],
      py: R`return sum(1 for m in texte.lower().split() if m == mot.lower())`,
      java: R`int n = 0;
for (String m : texte.toLowerCase().split(" ")) if (m.equals(mot.toLowerCase())) n++;
return n;`,
      js: R`return texte.toLowerCase().split(" ").filter((m) => m === mot.toLowerCase()).length;`,
      dart: R`return texte.toLowerCase().split(' ').where((m) => m == mot.toLowerCase()).length;` },

    { id: 's-tronquer', cat: 'chaines', lvl: 1, title: 'Tronquer un texte', fn: 'tronquer', sig: 's:str, n:int -> str',
      desc: 'Si `s` fait au plus `n` caractères, renvoyez-la telle quelle. Sinon, renvoyez ses `n − 3` premiers caractères suivis de `"..."` (le résultat fait donc exactement `n` caractères). On suppose n ≥ 3.',
      t: [[['Bonjour tout le monde', 10], 'Bonjour...'], [['Salut', 10], 'Salut'], [['abcdef', 6], 'abcdef'], [['abcdefg', 6], 'abc...']],
      py: R`return s if len(s) <= n else s[:n - 3] + "..."`,
      java: R`return s.length() <= n ? s : s.substring(0, n - 3) + "...";`,
      js: R`return s.length <= n ? s : s.slice(0, n - 3) + "...";`,
      dart: R`return s.length <= n ? s : s.substring(0, n - 3) + '...';` },

    { id: 's-decompresser', cat: 'chaines', lvl: 2, title: 'Décompresser une chaîne', fn: 'decompresser', sig: 's:str -> str',
      desc: 'Chaque lettre est suivie de son nombre de répétitions (un ou plusieurs chiffres). Exemple : `"a3b2"` → `"aaabb"`, `"a10"` → dix `a`.',
      hint: 'Parcourez avec un indice : mémorisez la lettre, puis lisez **tous** les chiffres qui suivent pour former le nombre.',
      t: [[['a3b2'], 'aaabb'], [['x1'], 'x'], [['a10'], 'aaaaaaaaaa'], [[''], ''], [['z2y1x3'], 'zzyxxx']],
      py: R`res = []
i = 0
while i < len(s):
    lettre = s[i]
    i += 1
    nb = 0
    while i < len(s) and s[i].isdigit():
        nb = nb * 10 + int(s[i])
        i += 1
    res.append(lettre * nb)
return "".join(res)`,
      java: R`StringBuilder sb = new StringBuilder();
int i = 0;
while (i < s.length()) {
    char lettre = s.charAt(i++);
    int nb = 0;
    while (i < s.length() && Character.isDigit(s.charAt(i))) nb = nb * 10 + (s.charAt(i++) - '0');
    for (int k = 0; k < nb; k++) sb.append(lettre);
}
return sb.toString();`,
      js: R`return s.replace(/(\D)(\d+)/g, (_, lettre, nb) => lettre.repeat(Number(nb)));`,
      dart: R`return s.replaceAllMapped(RegExp(r'(\D)(\d+)'), (m) => m[1]! * int.parse(m[2]!));` },

    { id: 's-isogramme', cat: 'chaines', lvl: 2, title: 'Isogramme', fn: 'estIsogramme', sig: 's:str -> bool',
      desc: 'Un **isogramme** est un mot sans lettre répétée (sans tenir compte de la casse ; les espaces et tirets sont ignorés). « six-year-old » en est un, « Alphabet » non.',
      hint: 'Un ensemble des lettres déjà vues : si la lettre y est déjà, ce n\'est pas un isogramme.',
      t: [[['lumberjacks'], true], [['isograms'], false], [['six-year-old'], true], [['Alphabet'], false], [[''], true]],
      py: R`vues = set()
for c in s.lower():
    if c in " -":
        continue
    if c in vues:
        return False
    vues.add(c)
return True`,
      java: R`Set<Character> vues = new HashSet<>();
for (char c : s.toLowerCase().toCharArray()) {
    if (c == ' ' || c == '-') continue;
    if (!vues.add(c)) return false;
}
return true;`,
      js: R`const vues = new Set();
for (const c of s.toLowerCase()) {
  if (c === " " || c === "-") continue;
  if (vues.has(c)) return false;
  vues.add(c);
}
return true;`,
      dart: R`final vues = <String>{};
for (final c in s.toLowerCase().split('')) {
  if (c == ' ' || c == '-') continue;
  if (!vues.add(c)) return false;
}
return true;` },

    { id: 's-prefixe', cat: 'chaines', lvl: 2, title: 'Plus long préfixe commun', fn: 'prefixeCommun', sig: 'mots:str[] -> str',
      desc: 'Renvoyez le plus long début commun à tous les mots de la liste (non vide). Exemple : `["fleur", "flamme", "flute"]` → `"fl"`.',
      hint: 'Partez du premier mot comme préfixe candidat, et raccourcissez-le tant qu\'un mot ne commence pas par lui.',
      t: [[[['fleur', 'flamme', 'flute']], 'fl'], [[['chien', 'chat']], 'ch'], [[['abc', 'xyz']], ''], [[['seul']], 'seul'], [[['inter', 'interne', 'internet']], 'inter']],
      py: R`prefixe = mots[0]
for m in mots[1:]:
    while not m.startswith(prefixe):
        prefixe = prefixe[:-1]
return prefixe`,
      java: R`String prefixe = mots[0];
for (String m : mots) {
    while (!m.startsWith(prefixe)) prefixe = prefixe.substring(0, prefixe.length() - 1);
}
return prefixe;`,
      js: R`let prefixe = mots[0];
for (const m of mots) {
  while (!m.startsWith(prefixe)) prefixe = prefixe.slice(0, -1);
}
return prefixe;`,
      dart: R`var prefixe = mots[0];
for (final m in mots) {
  while (!m.startsWith(prefixe)) prefixe = prefixe.substring(0, prefixe.length - 1);
}
return prefixe;` },

    { id: 's-somme-chiffres-texte', cat: 'chaines', lvl: 1, title: 'Somme des chiffres d\'un texte', fn: 'sommeChiffresTexte', sig: 's:str -> int',
      desc: 'Additionnez tous les chiffres présents dans le texte (chacun séparément). Exemple : `"R2D2"` → 4.',
      t: [[['a1b2c3'], 6], [['abc'], 0], [['2024'], 8], [['R2D2'], 4]],
      py: R`return sum(int(c) for c in s if c.isdigit())`,
      java: R`int total = 0;
for (char c : s.toCharArray()) if (Character.isDigit(c)) total += c - '0';
return total;`,
      js: R`let total = 0;
for (const c of s) if (c >= "0" && c <= "9") total += Number(c);
return total;`,
      dart: R`var total = 0;
for (final c in s.split('')) {
  final d = int.tryParse(c);
  if (d != null) total += d;
}
return total;` },

    { id: 's-alterner-casse', cat: 'chaines', lvl: 1, title: 'Inverser la casse', fn: 'inverserCasse', sig: 's:str -> str',
      desc: 'Passez les minuscules en majuscules et inversement ; les autres caractères ne changent pas.',
      t: [[['Bonjour'], 'bONJOUR'], [['aBc'], 'AbC'], [['123 x'], '123 X'], [[''], '']],
      py: R`return s.swapcase()`,
      java: R`StringBuilder sb = new StringBuilder();
for (char c : s.toCharArray()) {
    if (Character.isUpperCase(c)) sb.append(Character.toLowerCase(c));
    else if (Character.isLowerCase(c)) sb.append(Character.toUpperCase(c));
    else sb.append(c);
}
return sb.toString();`,
      js: R`let res = "";
for (const c of s) res += c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase();
return res;`,
      dart: R`final sb = StringBuffer();
for (final c in s.split('')) {
  sb.write(c == c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
}
return sb.toString();` },

    { id: 's-slug', cat: 'chaines', lvl: 2, title: 'Fabriquer un « slug » d\'URL', fn: 'slug', sig: 'titre:str -> str',
      desc: 'Transformez un titre en identifiant d\'URL : minuscules, tout caractère qui n\'est ni une lettre `a-z` ni un chiffre devient un séparateur, les séparateurs consécutifs sont fusionnés en un seul `-`, et aucun `-` au début ou à la fin. Exemple : `"C\'est l\'heure!"` → `"c-est-l-heure"`.',
      hint: 'Construisez le résultat caractère par caractère en mémorisant si le dernier ajout était un tiret ; ou utilisez une expression régulière `[^a-z0-9]+`.',
      t: [[['Hello World'], 'hello-world'], [['  Le Petit   Prince  '], 'le-petit-prince'], [["C'est l'heure!"], 'c-est-l-heure'], [['API v2.0'], 'api-v2-0']],
      py: R`import re
return re.sub(r"[^a-z0-9]+", "-", titre.lower()).strip("-")`,
      java: R`return titre.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");`,
      js: R`return titre.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");`,
      dart: R`return titre.toLowerCase().replaceAll(RegExp('[^a-z0-9]+'), '-').replaceAll(RegExp(r'^-|-$'), '');` },

    // ======================= TABLEAUX =======================
    { id: 't-pairs', cat: 'tableaux', lvl: 1, title: 'Garder les nombres pairs', fn: 'garderPairs', sig: 'nums:int[] -> int[]',
      desc: 'Renvoyez une **nouvelle** liste ne contenant que les nombres pairs, dans le même ordre (c\'est un **filtre**).',
      t: [[[[1, 2, 3, 4]], [2, 4]], [[[]], []], [[[1, 3]], []], [[[-2, 0, 5]], [-2, 0]]],
      py: R`return [x for x in nums if x % 2 == 0]`,
      java: R`return Arrays.stream(nums).filter(x -> x % 2 == 0).toArray();`,
      js: R`return nums.filter((x) => x % 2 === 0);`,
      dart: R`return nums.where((x) => x % 2 == 0).toList();` },

    { id: 't-cumul', cat: 'tableaux', lvl: 1, title: 'Sommes cumulées', fn: 'sommesCumulees', sig: 'nums:int[] -> int[]',
      desc: 'Renvoyez la liste où chaque case contient la somme de tous les éléments jusqu\'à elle incluse. `[1, 2, 3, 4]` → `[1, 3, 6, 10]`.',
      t: [[[[1, 2, 3, 4]], [1, 3, 6, 10]], [[[]], []], [[[5]], [5]], [[[3, -3, 3]], [3, 0, 3]]],
      py: R`res, total = [], 0
for x in nums:
    total += x
    res.append(total)
return res`,
      java: R`int[] res = new int[nums.length];
int total = 0;
for (int i = 0; i < nums.length; i++) { total += nums[i]; res[i] = total; }
return res;`,
      js: R`let total = 0;
return nums.map((x) => (total += x));`,
      dart: R`var total = 0;
return [for (final x in nums) total += x];` },

    { id: 't-ecart', cat: 'tableaux', lvl: 1, title: 'Écart entre max et min', fn: 'ecartMaxMin', sig: 'nums:int[] -> int',
      desc: 'Renvoyez la différence entre la plus grande et la plus petite valeur (liste non vide), en **un seul parcours**.',
      t: [[[[3, 9, 1]], 8], [[[5]], 0], [[[-4, 4]], 8], [[[2, 2, 2]], 0]],
      py: R`mini = maxi = nums[0]
for x in nums:
    if x < mini:
        mini = x
    if x > maxi:
        maxi = x
return maxi - mini`,
      java: R`int mini = nums[0], maxi = nums[0];
for (int x : nums) { if (x < mini) mini = x; if (x > maxi) maxi = x; }
return maxi - mini;`,
      js: R`let mini = nums[0], maxi = nums[0];
for (const x of nums) { if (x < mini) mini = x; if (x > maxi) maxi = x; }
return maxi - mini;`,
      dart: R`var mini = nums[0], maxi = nums[0];
for (final x in nums) { if (x < mini) mini = x; if (x > maxi) maxi = x; }
return maxi - mini;` },

    { id: 't-superieurs', cat: 'tableaux', lvl: 1, title: 'Compter les valeurs supérieures', fn: 'compterSuperieurs', sig: 'nums:int[], x:int -> int',
      desc: 'Comptez les éléments **strictement** supérieurs à `x`.',
      t: [[[[1, 5, 8, 10], 5], 2], [[[], 3], 0], [[[1, 2], 0], 2], [[[7, 7], 7], 0]],
      py: R`return sum(1 for v in nums if v > x)`,
      java: R`int n = 0;
for (int v : nums) if (v > x) n++;
return n;`,
      js: R`return nums.filter((v) => v > x).length;`,
      dart: R`return nums.where((v) => v > x).length;` },

    { id: 't-plus-proche', cat: 'tableaux', lvl: 2, title: 'Valeur la plus proche', fn: 'plusProche', sig: 'nums:int[], x:int -> int',
      desc: 'Renvoyez l\'élément le plus proche de `x` (liste non vide). En cas d\'égalité de distance, renvoyez le **plus petit**.',
      hint: 'Motif « meilleur » : gardez le meilleur candidat et remplacez-le si un élément est plus proche, ou aussi proche mais plus petit.',
      t: [[[[1, 5, 9], 6], 5], [[[1, 5, 9], 7], 5], [[[10], 3], 10], [[[-3, 4], 0], -3], [[[8, 2], 5], 2]],
      py: R`meilleur = nums[0]
for v in nums:
    d, dm = abs(v - x), abs(meilleur - x)
    if d < dm or (d == dm and v < meilleur):
        meilleur = v
return meilleur`,
      java: R`int meilleur = nums[0];
for (int v : nums) {
    int d = Math.abs(v - x), dm = Math.abs(meilleur - x);
    if (d < dm || (d == dm && v < meilleur)) meilleur = v;
}
return meilleur;`,
      js: R`let meilleur = nums[0];
for (const v of nums) {
  const d = Math.abs(v - x), dm = Math.abs(meilleur - x);
  if (d < dm || (d === dm && v < meilleur)) meilleur = v;
}
return meilleur;`,
      dart: R`var meilleur = nums[0];
for (final v in nums) {
  final d = (v - x).abs(), dm = (meilleur - x).abs();
  if (d < dm || (d == dm && v < meilleur)) meilleur = v;
}
return meilleur;` },

    { id: 't-serie', cat: 'tableaux', lvl: 2, title: 'Plus longue série', fn: 'plusLongueSerie', sig: 'nums:int[] -> int',
      desc: 'Renvoyez la longueur de la plus longue suite de valeurs **égales et consécutives**. `[1, 1, 2, 2, 2, 3]` → 3.',
      hint: 'Deux compteurs : la série en cours (remise à 1 quand la valeur change) et la meilleure série.',
      t: [[[[1, 1, 2, 2, 2, 3]], 3], [[[]], 0], [[[5]], 1], [[[1, 2, 3]], 1], [[[4, 4, 4, 4]], 4]],
      py: R`meilleure = courante = 0
for i, x in enumerate(nums):
    courante = courante + 1 if i > 0 and x == nums[i - 1] else 1
    meilleure = max(meilleure, courante)
return meilleure`,
      java: R`int meilleure = 0, courante = 0;
for (int i = 0; i < nums.length; i++) {
    courante = (i > 0 && nums[i] == nums[i - 1]) ? courante + 1 : 1;
    meilleure = Math.max(meilleure, courante);
}
return meilleure;`,
      js: R`let meilleure = 0, courante = 0;
for (let i = 0; i < nums.length; i++) {
  courante = i > 0 && nums[i] === nums[i - 1] ? courante + 1 : 1;
  meilleure = Math.max(meilleure, courante);
}
return meilleure;`,
      dart: R`var meilleure = 0, courante = 0;
for (var i = 0; i < nums.length; i++) {
  courante = i > 0 && nums[i] == nums[i - 1] ? courante + 1 : 1;
  if (courante > meilleure) meilleure = courante;
}
return meilleure;` },

    { id: 't-rotation-gauche', cat: 'tableaux', lvl: 2, title: 'Rotation vers la gauche', fn: 'rotationGauche', sig: 'nums:int[], k:int -> int[]',
      desc: 'Décalez les éléments de `k` positions vers la **gauche** : ceux qui sortent à gauche reviennent à droite. `k` peut dépasser la taille de la liste.',
      hint: 'L\'élément d\'indice `i` du résultat est `nums[(i + k) % n]`.',
      t: [[[[1, 2, 3, 4, 5], 2], [3, 4, 5, 1, 2]], [[[1, 2, 3], 0], [1, 2, 3]], [[[1, 2, 3], 4], [2, 3, 1]], [[[], 3], []]],
      py: R`n = len(nums)
return [nums[(i + k) % n] for i in range(n)]`,
      java: R`int n = nums.length;
int[] res = new int[n];
for (int i = 0; i < n; i++) res[i] = nums[(i + k) % n];
return res;`,
      js: R`const n = nums.length;
return nums.map((_, i) => nums[(i + k) % n]);`,
      dart: R`final n = nums.length;
return [for (var i = 0; i < n; i++) nums[(i + k) % n]];` },

    { id: 't-entrelacer', cat: 'tableaux', lvl: 2, title: 'Entrelacer deux listes', fn: 'entrelacer', sig: 'a:int[], b:int[] -> int[]',
      desc: 'Renvoyez `a[0], b[0], a[1], b[1], …`. Quand une liste est épuisée, ajoutez la fin de l\'autre.',
      t: [[[[1, 3, 5], [2, 4, 6]], [1, 2, 3, 4, 5, 6]], [[[1], [2, 3, 4]], [1, 2, 3, 4]], [[[], [7]], [7]], [[[1, 2], []], [1, 2]]],
      py: R`res = []
for i in range(max(len(a), len(b))):
    if i < len(a):
        res.append(a[i])
    if i < len(b):
        res.append(b[i])
return res`,
      java: R`int[] res = new int[a.length + b.length];
int k = 0;
for (int i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) res[k++] = a[i];
    if (i < b.length) res[k++] = b[i];
}
return res;`,
      js: R`const res = [];
for (let i = 0; i < Math.max(a.length, b.length); i++) {
  if (i < a.length) res.push(a[i]);
  if (i < b.length) res.push(b[i]);
}
return res;`,
      dart: R`final res = <int>[];
for (var i = 0; i < a.length || i < b.length; i++) {
  if (i < a.length) res.add(a[i]);
  if (i < b.length) res.add(b[i]);
}
return res;` },

    { id: 't-sommes-lignes', cat: 'tableaux', lvl: 1, title: 'Somme de chaque ligne', fn: 'sommesLignes', sig: 'm:int[][] -> int[]',
      desc: 'Pour une matrice (liste de lignes), renvoyez la liste des sommes de chaque ligne.',
      t: [[[[[1, 2], [3, 4]]], [3, 7]], [[[[5]]], [5]], [[[[1, 1, 1], [0, 0, 0], [2, 2, 2]]], [3, 0, 6]]],
      py: R`return [sum(ligne) for ligne in m]`,
      java: R`int[] res = new int[m.length];
for (int i = 0; i < m.length; i++) for (int v : m[i]) res[i] += v;
return res;`,
      js: R`return m.map((ligne) => ligne.reduce((s, v) => s + v, 0));`,
      dart: R`return [for (final ligne in m) ligne.fold(0, (s, v) => s + v)];` },

    { id: 't-max-matrice', cat: 'tableaux', lvl: 1, title: 'Maximum d\'une matrice', fn: 'maxMatrice', sig: 'm:int[][] -> int',
      desc: 'Renvoyez la plus grande valeur d\'une matrice non vide, avec deux boucles imbriquées.',
      t: [[[[[1, 9], [3, 4]]], 9], [[[[-5, -2], [-8, -1]]], -1], [[[[7]]], 7]],
      py: R`meilleur = m[0][0]
for ligne in m:
    for v in ligne:
        if v > meilleur:
            meilleur = v
return meilleur`,
      java: R`int meilleur = m[0][0];
for (int[] ligne : m) for (int v : ligne) if (v > meilleur) meilleur = v;
return meilleur;`,
      js: R`let meilleur = m[0][0];
for (const ligne of m) for (const v of ligne) if (v > meilleur) meilleur = v;
return meilleur;`,
      dart: R`var meilleur = m[0][0];
for (final ligne in m) {
  for (final v in ligne) {
    if (v > meilleur) meilleur = v;
  }
}
return meilleur;` },

    { id: 't-pic', cat: 'tableaux', lvl: 2, title: 'Trouver un pic', fn: 'indicePic', sig: 'nums:int[] -> int',
      desc: 'Un **pic** est un élément strictement plus grand que ses voisins (un élément au bord n\'a qu\'un voisin). Renvoyez l\'indice du **premier** pic, ou `-1` s\'il n\'y en a pas.',
      hint: 'Pour chaque indice, vérifiez le voisin de gauche (s\'il existe) et celui de droite (s\'il existe).',
      t: [[[[1, 3, 2]], 1], [[[5, 1, 2]], 0], [[[1, 2, 3]], 2], [[[2, 2, 2]], -1], [[[7]], 0], [[[1, 2, 2, 1]], -1], [[[]], -1]],
      py: R`for i, x in enumerate(nums):
    gauche_ok = i == 0 or x > nums[i - 1]
    droite_ok = i == len(nums) - 1 or x > nums[i + 1]
    if gauche_ok and droite_ok:
        return i
return -1`,
      java: R`for (int i = 0; i < nums.length; i++) {
    boolean gaucheOk = i == 0 || nums[i] > nums[i - 1];
    boolean droiteOk = i == nums.length - 1 || nums[i] > nums[i + 1];
    if (gaucheOk && droiteOk) return i;
}
return -1;`,
      js: R`for (let i = 0; i < nums.length; i++) {
  const gaucheOk = i === 0 || nums[i] > nums[i - 1];
  const droiteOk = i === nums.length - 1 || nums[i] > nums[i + 1];
  if (gaucheOk && droiteOk) return i;
}
return -1;`,
      dart: R`for (var i = 0; i < nums.length; i++) {
  final gaucheOk = i == 0 || nums[i] > nums[i - 1];
  final droiteOk = i == nums.length - 1 || nums[i] > nums[i + 1];
  if (gaucheOk && droiteOk) return i;
}
return -1;` },

    { id: 't-glissante', cat: 'tableaux', lvl: 2, title: 'Moyennes glissantes', fn: 'moyennesGlissantes', sig: 'nums:int[], k:int -> float[]',
      desc: 'Renvoyez la moyenne de chaque « fenêtre » de `k` éléments consécutifs. `[1, 2, 3, 4, 5]` avec k = 2 → `[1.5, 2.5, 3.5, 4.5]`. Si k dépasse la taille, la liste est vide.\n\nUtilisé partout : courbes boursières, capteurs, statistiques de trafic.',
      hint: 'Technique de la **fenêtre glissante** : calculez la somme de la première fenêtre, puis à chaque pas ajoutez l\'élément qui entre et retirez celui qui sort.',
      t: [[[[1, 2, 3, 4, 5], 2], [1.5, 2.5, 3.5, 4.5]], [[[10, 20, 30], 3], [20]], [[[4, 8], 1], [4, 8]], [[[1, 2], 3], []]],
      py: R`if k > len(nums):
    return []
somme = sum(nums[:k])
res = [somme / k]
for i in range(k, len(nums)):
    somme += nums[i] - nums[i - k]
    res.append(somme / k)
return res`,
      java: R`if (k > nums.length) return new double[0];
double[] res = new double[nums.length - k + 1];
double somme = 0;
for (int i = 0; i < k; i++) somme += nums[i];
res[0] = somme / k;
for (int i = k; i < nums.length; i++) {
    somme += nums[i] - nums[i - k];
    res[i - k + 1] = somme / k;
}
return res;`,
      js: R`if (k > nums.length) return [];
let somme = 0;
for (let i = 0; i < k; i++) somme += nums[i];
const res = [somme / k];
for (let i = k; i < nums.length; i++) {
  somme += nums[i] - nums[i - k];
  res.push(somme / k);
}
return res;`,
      dart: R`if (k > nums.length) return [];
var somme = 0;
for (var i = 0; i < k; i++) somme += nums[i];
final res = <double>[somme / k];
for (var i = k; i < nums.length; i++) {
  somme += nums[i] - nums[i - k];
  res.add(somme / k);
}
return res;` },

    // ======================= DICTIONNAIRES & ENSEMBLES =======================
    { id: 'd-mots', cat: 'dicos', lvl: 1, title: 'Fréquence des mots', fn: 'compterMotsDico', sig: 's:str -> map',
      desc: 'Renvoyez un dictionnaire qui associe à chaque mot (en minuscules, séparés par des espaces) son nombre d\'apparitions.',
      hint: 'Motif « compter » : `compte[mot] = compte.get(mot, 0) + 1`.',
      t: [[['le chat et le chien'], { le: 2, chat: 1, et: 1, chien: 1 }], [[''], {}], [['A a A'], { a: 3 }]],
      py: R`compte = {}
for mot in s.lower().split():
    compte[mot] = compte.get(mot, 0) + 1
return compte`,
      java: R`Map<String, Integer> compte = new HashMap<>();
for (String mot : s.toLowerCase().split(" ")) {
    if (!mot.isEmpty()) compte.put(mot, compte.getOrDefault(mot, 0) + 1);
}
return compte;`,
      js: R`const compte = {};
for (const mot of s.toLowerCase().split(" ")) {
  if (mot) compte[mot] = (compte[mot] || 0) + 1;
}
return compte;`,
      dart: R`final compte = <String, int>{};
for (final mot in s.toLowerCase().split(' ')) {
  if (mot.isNotEmpty) compte[mot] = (compte[mot] ?? 0) + 1;
}
return compte;` },

    { id: 'd-mode', cat: 'dicos', lvl: 2, title: 'La valeur la plus fréquente', fn: 'valeurLaPlusFrequente', sig: 'nums:int[] -> int',
      desc: 'Renvoyez la valeur qui apparaît le plus souvent (le **mode** en statistiques). En cas d\'égalité, la plus petite. Liste non vide.',
      hint: 'Comptez dans un dictionnaire, puis cherchez la meilleure entrée.',
      t: [[[[1, 3, 3, 2, 1, 3]], 3], [[[4, 4, 5, 5]], 4], [[[7]], 7], [[[-1, -1, 2, 2, 2]], 2]],
      py: R`compte = {}
for x in nums:
    compte[x] = compte.get(x, 0) + 1
return min(compte, key=lambda v: (-compte[v], v))`,
      java: R`Map<Integer, Integer> compte = new HashMap<>();
for (int x : nums) compte.put(x, compte.getOrDefault(x, 0) + 1);
int meilleur = nums[0];
for (int v : compte.keySet()) {
    int c = compte.get(v), cm = compte.get(meilleur);
    if (c > cm || (c == cm && v < meilleur)) meilleur = v;
}
return meilleur;`,
      js: R`const compte = new Map();
for (const x of nums) compte.set(x, (compte.get(x) || 0) + 1);
let meilleur = nums[0];
for (const [v, c] of compte) {
  const cm = compte.get(meilleur);
  if (c > cm || (c === cm && v < meilleur)) meilleur = v;
}
return meilleur;`,
      dart: R`final compte = <int, int>{};
for (final x in nums) compte[x] = (compte[x] ?? 0) + 1;
var meilleur = nums[0];
compte.forEach((v, c) {
  final cm = compte[meilleur]!;
  if (c > cm || (c == cm && v < meilleur)) meilleur = v;
});
return meilleur;` },

    { id: 'd-mot-repete', cat: 'dicos', lvl: 2, title: 'Premier mot répété', fn: 'premierMotRepete', sig: 's:str -> str',
      desc: 'Renvoyez le premier mot (en minuscules) qui apparaît une **deuxième** fois en lisant la phrase de gauche à droite, ou `""` s\'il n\'y en a pas.',
      hint: 'Un ensemble des mots déjà vus : dès qu\'un mot y est déjà, c\'est la réponse.',
      t: [[['le chat et le chien et'], 'le'], [['un deux trois'], ''], [['a b b a'], 'b'], [['Il dit il'], 'il']],
      py: R`vus = set()
for mot in s.lower().split():
    if mot in vus:
        return mot
    vus.add(mot)
return ""`,
      java: R`Set<String> vus = new HashSet<>();
for (String mot : s.toLowerCase().split(" ")) {
    if (!vus.add(mot)) return mot;
}
return "";`,
      js: R`const vus = new Set();
for (const mot of s.toLowerCase().split(" ")) {
  if (vus.has(mot)) return mot;
  vus.add(mot);
}
return "";`,
      dart: R`final vus = <String>{};
for (final mot in s.toLowerCase().split(' ')) {
  if (!vus.add(mot)) return mot;
}
return '';` },

    { id: 'd-tous-differents', cat: 'dicos', lvl: 1, title: 'Tous différents ?', fn: 'tousDifferents', sig: 'nums:int[] -> bool',
      desc: 'Renvoyez `vrai` si aucune valeur n\'apparaît deux fois. Astuce : comparez la taille de la liste à celle de l\'ensemble de ses valeurs.',
      t: [[[[1, 2, 3]], true], [[[1, 2, 1]], false], [[[]], true], [[[5, 5]], false]],
      py: R`return len(set(nums)) == len(nums)`,
      java: R`Set<Integer> s = new HashSet<>();
for (int x : nums) if (!s.add(x)) return false;
return true;`,
      js: R`return new Set(nums).size === nums.length;`,
      dart: R`return nums.toSet().length == nums.length;` },

    { id: 'd-communs3', cat: 'dicos', lvl: 2, title: 'Communs aux trois listes', fn: 'communs3', sig: 'a:int[], b:int[], c:int[] -> int[]',
      desc: 'Renvoyez les valeurs présentes dans les **trois** listes, sans doublon, triées par ordre croissant (intersection d\'ensembles).',
      t: [[[[1, 2, 3, 4], [2, 4, 6], [4, 2, 0]], [2, 4]], [[[1], [2], [3]], []], [[[5, 5, 1], [5, 1], [1, 5, 5]], [1, 5]]],
      py: R`return sorted(set(a) & set(b) & set(c))`,
      java: R`Set<Integer> sb = new HashSet<>(), sc = new HashSet<>();
for (int x : b) sb.add(x);
for (int x : c) sc.add(x);
TreeSet<Integer> res = new TreeSet<>();
for (int x : a) if (sb.contains(x) && sc.contains(x)) res.add(x);
int[] t = new int[res.size()];
int i = 0;
for (int x : res) t[i++] = x;
return t;`,
      js: R`const sb = new Set(b), sc = new Set(c);
return [...new Set(a)].filter((x) => sb.has(x) && sc.has(x)).sort((x, y) => x - y);`,
      dart: R`return (a.toSet().intersection(b.toSet()).intersection(c.toSet()).toList())..sort();` },

    { id: 'd-diff-sym', cat: 'dicos', lvl: 2, title: 'Différence symétrique', fn: 'differenceSymetrique', sig: 'a:int[], b:int[] -> int[]',
      desc: 'Renvoyez les valeurs présentes dans **une seule** des deux listes (pas dans les deux), sans doublon, triées.',
      t: [[[[1, 2, 3], [2, 3, 4]], [1, 4]], [[[], [1, 1]], [1]], [[[5], [5]], []], [[[3, 1], [2]], [1, 2, 3]]],
      py: R`return sorted(set(a) ^ set(b))`,
      java: R`Set<Integer> sa = new HashSet<>(), sb = new HashSet<>();
for (int x : a) sa.add(x);
for (int x : b) sb.add(x);
TreeSet<Integer> res = new TreeSet<>();
for (int x : sa) if (!sb.contains(x)) res.add(x);
for (int x : sb) if (!sa.contains(x)) res.add(x);
int[] t = new int[res.size()];
int i = 0;
for (int x : res) t[i++] = x;
return t;`,
      js: R`const sa = new Set(a), sb = new Set(b);
const res = [...sa].filter((x) => !sb.has(x)).concat([...sb].filter((x) => !sa.has(x)));
return res.sort((x, y) => x - y);`,
      dart: R`final sa = a.toSet(), sb = b.toSet();
return (sa.difference(sb).union(sb.difference(sa)).toList())..sort();` },

    { id: 'd-scrabble', cat: 'dicos', lvl: 1, title: 'Score au Scrabble', fn: 'scoreScrabble', sig: 'mot:str -> int',
      desc: 'Calculez le score d\'un mot (majuscules ou minuscules) avec les valeurs françaises :\n\n| Points | Lettres |\n|---|---|\n| 1 | A E I L N O R S T U |\n| 2 | D G M |\n| 3 | B C P |\n| 4 | F H V |\n| 8 | J Q |\n| 10 | K W X Y Z |',
      hint: 'Construisez un dictionnaire lettre → points, puis additionnez.',
      t: [[['chat'], 9], [['zoo'], 12], [['Kiwi'], 22], [[''], 0], [['jeux'], 20]],
      py: R`groupes = {1: "aeilnorstu", 2: "dgm", 3: "bcp", 4: "fhv", 8: "jq", 10: "kwxyz"}
points = {l: p for p, lettres in groupes.items() for l in lettres}
return sum(points.get(c, 0) for c in mot.lower())`,
      java: R`String[] lettres = {"aeilnorstu", "dgm", "bcp", "fhv", "jq", "kwxyz"};
int[] valeurs = {1, 2, 3, 4, 8, 10};
Map<Character, Integer> points = new HashMap<>();
for (int i = 0; i < lettres.length; i++) for (char c : lettres[i].toCharArray()) points.put(c, valeurs[i]);
int total = 0;
for (char c : mot.toLowerCase().toCharArray()) total += points.getOrDefault(c, 0);
return total;`,
      js: R`const groupes = { 1: "aeilnorstu", 2: "dgm", 3: "bcp", 4: "fhv", 8: "jq", 10: "kwxyz" };
const points = {};
for (const [p, lettres] of Object.entries(groupes)) for (const l of lettres) points[l] = Number(p);
let total = 0;
for (const c of mot.toLowerCase()) total += points[c] || 0;
return total;`,
      dart: R`const groupes = {1: 'aeilnorstu', 2: 'dgm', 3: 'bcp', 4: 'fhv', 8: 'jq', 10: 'kwxyz'};
final points = <String, int>{};
groupes.forEach((p, lettres) { for (final l in lettres.split('')) points[l] = p; });
var total = 0;
for (final c in mot.toLowerCase().split('')) total += points[c] ?? 0;
return total;` },

    // ======================= SIMULATIONS CONCRÈTES =======================
    { id: 'sim-monnaie', cat: 'simulation', lvl: 2, title: 'Rendre la monnaie', fn: 'renduMonnaie', sig: 'prix:int, paye:int -> int[]',
      desc: 'Une caisse rend la monnaie avec des billets et pièces de **50, 20, 10, 5, 2 et 1** €. Renvoyez la liste des coupures rendues, de la plus grande à la plus petite, en en utilisant le **moins possible** (méthode gloutonne : toujours la plus grande coupure possible).',
      hint: 'Pour chaque coupure, de la plus grande à la plus petite : tant que le reste à rendre ≥ coupure, ajoutez-la et soustrayez.',
      t: [[[13, 50], [20, 10, 5, 2]], [[10, 10], []], [[1, 100], [50, 20, 20, 5, 2, 2]], [[7, 20], [10, 2, 1]]],
      py: R`reste = paye - prix
res = []
for c in (50, 20, 10, 5, 2, 1):
    while reste >= c:
        res.append(c)
        reste -= c
return res`,
      java: R`int reste = paye - prix;
List<Integer> res = new ArrayList<>();
for (int c : new int[]{50, 20, 10, 5, 2, 1}) {
    while (reste >= c) { res.add(c); reste -= c; }
}
int[] t = new int[res.size()];
for (int i = 0; i < t.length; i++) t[i] = res.get(i);
return t;`,
      js: R`let reste = paye - prix;
const res = [];
for (const c of [50, 20, 10, 5, 2, 1]) {
  while (reste >= c) { res.push(c); reste -= c; }
}
return res;`,
      dart: R`var reste = paye - prix;
final res = <int>[];
for (final c in [50, 20, 10, 5, 2, 1]) {
  while (reste >= c) { res.add(c); reste -= c; }
}
return res;` },

    { id: 'sim-ascenseur', cat: 'simulation', lvl: 1, title: 'Distance parcourue par un ascenseur', fn: 'distanceAscenseur', sig: 'etages:int[] -> int',
      desc: 'Un ascenseur part de l\'étage 0 et dessert les étages de la liste dans l\'ordre. Renvoyez le nombre total d\'étages parcourus. `[5, 2, 8]` → 5 + 3 + 6 = 14.',
      t: [[[[5, 2, 8]], 14], [[[]], 0], [[[0, 0]], 0], [[[-2, 3]], 7]],
      py: R`position, total = 0, 0
for e in etages:
    total += abs(e - position)
    position = e
return total`,
      java: R`int position = 0, total = 0;
for (int e : etages) { total += Math.abs(e - position); position = e; }
return total;`,
      js: R`let position = 0, total = 0;
for (const e of etages) { total += Math.abs(e - position); position = e; }
return total;`,
      dart: R`var position = 0, total = 0;
for (final e in etages) { total += (e - position).abs(); position = e; }
return total;` },

    { id: 'sim-robot', cat: 'simulation', lvl: 1, title: 'Déplacer un robot', fn: 'positionRobot', sig: 'cmds:str -> int[]',
      desc: 'Un robot part de (0, 0). Chaque lettre le déplace d\'une case : `U` (haut, y + 1), `D` (bas, y − 1), `R` (droite, x + 1), `L` (gauche, x − 1). Les autres caractères sont ignorés. Renvoyez `[x, y]`.',
      t: [[['UURDL'], [0, 1]], [[''], [0, 0]], [['RRRR'], [4, 0]], [['LDLD'], [-2, -2]], [['U?U'], [0, 2]]],
      py: R`x = y = 0
for c in cmds:
    if c == "U":
        y += 1
    elif c == "D":
        y -= 1
    elif c == "R":
        x += 1
    elif c == "L":
        x -= 1
return [x, y]`,
      java: R`int x = 0, y = 0;
for (char c : cmds.toCharArray()) {
    switch (c) {
        case 'U': y++; break;
        case 'D': y--; break;
        case 'R': x++; break;
        case 'L': x--; break;
        default: break;
    }
}
return new int[]{x, y};`,
      js: R`let x = 0, y = 0;
for (const c of cmds) {
  if (c === "U") y++;
  else if (c === "D") y--;
  else if (c === "R") x++;
  else if (c === "L") x--;
}
return [x, y];`,
      dart: R`var x = 0, y = 0;
for (final c in cmds.split('')) {
  switch (c) {
    case 'U': y++;
    case 'D': y--;
    case 'R': x++;
    case 'L': x--;
  }
}
return [x, y];` },

    { id: 'sim-panier', cat: 'simulation', lvl: 1, title: 'Total d\'un panier', fn: 'totalPanier', sig: 'prix:float[], qte:int[] -> float',
      desc: 'Calculez le total d\'un panier (`prix[i] × qte[i]`). Si le total dépasse **strictement** 100 €, appliquez 10 % de remise.',
      t: [[[[10, 5], [2, 3]], 35], [[[50, 30], [1, 2]], 99], [[[], []], 0], [[[100], [1]], 100], [[[25.5], [4]], 91.8]],
      py: R`total = sum(p * q for p, q in zip(prix, qte))
return total * 0.9 if total > 100 else total`,
      java: R`double total = 0;
for (int i = 0; i < prix.length; i++) total += prix[i] * qte[i];
return total > 100 ? total * 0.9 : total;`,
      js: R`let total = 0;
for (let i = 0; i < prix.length; i++) total += prix[i] * qte[i];
return total > 100 ? total * 0.9 : total;`,
      dart: R`var total = 0.0;
for (var i = 0; i < prix.length; i++) total += prix[i] * qte[i];
return total > 100 ? total * 0.9 : total;` },

    { id: 'sim-stock', cat: 'simulation', lvl: 2, title: 'Gestion de stock', fn: 'stockFinal', sig: 'initial:int, mouvements:int[] -> int',
      desc: 'Un stock démarre à `initial`. Chaque mouvement positif est une livraison ; chaque mouvement négatif une vente, **refusée** (ignorée) si le stock est insuffisant. Renvoyez le stock final.',
      t: [[[10, [5, -3, -20, 4]], 16], [[0, [-1]], 0], [[5, []], 5], [[3, [-3, -1]], 0]],
      py: R`stock = initial
for m in mouvements:
    if stock + m >= 0:
        stock += m
return stock`,
      java: R`int stock = initial;
for (int m : mouvements) if (stock + m >= 0) stock += m;
return stock;`,
      js: R`let stock = initial;
for (const m of mouvements) if (stock + m >= 0) stock += m;
return stock;`,
      dart: R`var stock = initial;
for (final m in mouvements) {
  if (stock + m >= 0) stock += m;
}
return stock;` },

    { id: 'sim-stats', cat: 'simulation', lvl: 1, title: 'Statistiques d\'une classe', fn: 'statsNotes', sig: 'notes:int[] -> int[]',
      desc: 'Pour une liste de notes (non vide), renvoyez `[minimum, maximum, nombre d\'admis]` (admis : note ≥ 10). Un seul parcours suffit.',
      t: [[[[12, 8, 15, 10]], [8, 15, 3]], [[[5]], [5, 5, 0]], [[[20, 20]], [20, 20, 2]]],
      py: R`mini = maxi = notes[0]
admis = 0
for n in notes:
    mini, maxi = min(mini, n), max(maxi, n)
    if n >= 10:
        admis += 1
return [mini, maxi, admis]`,
      java: R`int mini = notes[0], maxi = notes[0], admis = 0;
for (int n : notes) {
    mini = Math.min(mini, n);
    maxi = Math.max(maxi, n);
    if (n >= 10) admis++;
}
return new int[]{mini, maxi, admis};`,
      js: R`let mini = notes[0], maxi = notes[0], admis = 0;
for (const n of notes) {
  mini = Math.min(mini, n);
  maxi = Math.max(maxi, n);
  if (n >= 10) admis++;
}
return [mini, maxi, admis];`,
      dart: R`var mini = notes[0], maxi = notes[0], admis = 0;
for (final n in notes) {
  if (n < mini) mini = n;
  if (n > maxi) maxi = n;
  if (n >= 10) admis++;
}
return [mini, maxi, admis];` },

    { id: 'sim-parking', cat: 'simulation', lvl: 2, title: 'Tarif de parking', fn: 'tarifParking', sig: 'minutes:int -> float',
      desc: 'Les 30 premières minutes sont gratuites. Ensuite, chaque **heure entamée** coûte 2 €, avec un plafond de 20 €. Exemple : 31 min → 2 € ; 91 min → 4 €.',
      hint: ['Le nombre d\'heures entamées pour `m` minutes vaut `(m + 59) / 60` en division entière.', 'N\'oubliez pas le plafond.'],
      t: [[[20], 0], [[30], 0], [[31], 2], [[90], 2], [[91], 4], [[600], 20], [[1000], 20]],
      py: R`if minutes <= 30:
    return 0.0
heures = (minutes - 30 + 59) // 60
return float(min(20, 2 * heures))`,
      java: R`if (minutes <= 30) return 0;
int heures = (minutes - 30 + 59) / 60;
return Math.min(20, 2 * heures);`,
      js: R`if (minutes <= 30) return 0;
const heures = Math.ceil((minutes - 30) / 60);
return Math.min(20, 2 * heures);`,
      dart: R`if (minutes <= 30) return 0;
final heures = (minutes - 30 + 59) ~/ 60;
return (2 * heures < 20 ? 2 * heures : 20).toDouble();` },

    { id: 'sim-guichets', cat: 'simulation', lvl: 3, title: 'File d\'attente aux guichets', fn: 'tempsAttente', sig: 'durees:int[], guichets:int -> int',
      desc: 'Des clients arrivent tous à l\'instant 0 et sont servis **dans l\'ordre**. Chaque client va au guichet qui se libère **le plus tôt**. `durees[i]` est le temps de service du client i. Renvoyez l\'instant où le dernier client a fini.\n\nExemple : `[5, 3, 8]` avec 2 guichets : le 1er occupe G1 jusqu\'à 5, le 2e G2 jusqu\'à 3, le 3e prend G2 (libre à 3) jusqu\'à 11 → réponse **11**.',
      hint: ['Gardez un tableau « instant de libération » par guichet, tous à 0 au départ.', 'Pour chaque client, trouvez le guichet au plus petit instant, et ajoutez-y la durée.'],
      t: [[[[5, 3, 8], 1], 16], [[[5, 3, 8], 2], 11], [[[], 3], 0], [[[4, 4, 4, 4], 2], 8], [[[10, 1, 1, 1], 2], 10]],
      py: R`libre = [0] * guichets
for d in durees:
    i = libre.index(min(libre))
    libre[i] += d
return max(libre)`,
      java: R`int[] libre = new int[guichets];
for (int d : durees) {
    int i = 0;
    for (int g = 1; g < guichets; g++) if (libre[g] < libre[i]) i = g;
    libre[i] += d;
}
int fin = 0;
for (int l : libre) fin = Math.max(fin, l);
return fin;`,
      js: R`const libre = new Array(guichets).fill(0);
for (const d of durees) {
  const i = libre.indexOf(Math.min(...libre));
  libre[i] += d;
}
return Math.max(...libre);`,
      dart: R`final libre = List.filled(guichets, 0);
for (final d in durees) {
  var i = 0;
  for (var g = 1; g < guichets; g++) {
    if (libre[g] < libre[i]) i = g;
  }
  libre[i] += d;
}
return libre.reduce((a, b) => a > b ? a : b);` },

    { id: 'sim-banque', cat: 'simulation', lvl: 2, title: 'Opérations bancaires', fn: 'soldeFinal', sig: 'operations:str[] -> int',
      desc: 'Un compte démarre à 0. Chaque opération est `"depot X"` ou `"retrait X"`. Un retrait supérieur au solde est **refusé**. Renvoyez le solde final.',
      hint: 'Découpez chaque opération en deux morceaux : le type et le montant (à convertir en entier).',
      t: [[[['depot 100', 'retrait 30']], 70], [[['retrait 10']], 0], [[['depot 50', 'retrait 60', 'depot 20']], 70], [[[]], 0]],
      py: R`solde = 0
for op in operations:
    sorte, montant = op.split()
    montant = int(montant)
    if sorte == "depot":
        solde += montant
    elif montant <= solde:
        solde -= montant
return solde`,
      java: R`int solde = 0;
for (String op : operations) {
    String[] p = op.split(" ");
    int montant = Integer.parseInt(p[1]);
    if (p[0].equals("depot")) solde += montant;
    else if (montant <= solde) solde -= montant;
}
return solde;`,
      js: R`let solde = 0;
for (const op of operations) {
  const [sorte, m] = op.split(" ");
  const montant = Number(m);
  if (sorte === "depot") solde += montant;
  else if (montant <= solde) solde -= montant;
}
return solde;`,
      dart: R`var solde = 0;
for (final op in operations) {
  final p = op.split(' ');
  final montant = int.parse(p[1]);
  if (p[0] == 'depot') {
    solde += montant;
  } else if (montant <= solde) {
    solde -= montant;
  }
}
return solde;` },

    { id: 'sim-points', cat: 'simulation', lvl: 1, title: 'Points d\'une équipe', fn: 'pointsEquipe', sig: 'resultats:str[] -> int',
      desc: 'Une victoire (`"V"`) rapporte 3 points, un nul (`"N"`) 1 point, une défaite (`"D"`) 0. Renvoyez le total.',
      t: [[[['V', 'N', 'D', 'V']], 7], [[[]], 0], [[['D', 'D']], 0], [[['N', 'N', 'N']], 3]],
      py: R`points = {"V": 3, "N": 1, "D": 0}
return sum(points[r] for r in resultats)`,
      java: R`int total = 0;
for (String r : resultats) {
    if (r.equals("V")) total += 3;
    else if (r.equals("N")) total += 1;
}
return total;`,
      js: R`const points = { V: 3, N: 1, D: 0 };
return resultats.reduce((s, r) => s + points[r], 0);`,
      dart: R`const points = {'V': 3, 'N': 1, 'D': 0};
return resultats.fold(0, (s, r) => s + points[r]!);` },

    // ======================= BITS =======================
    { id: 'bits-uns', cat: 'bits', lvl: 2, title: 'Compter les bits à 1', fn: 'compterBitsUn', sig: 'n:int -> int',
      desc: 'Renvoyez le nombre de bits à 1 dans l\'écriture binaire de `n ≥ 0`. 7 = `111` → 3.',
      hint: ['`n & 1` donne le dernier bit, `n >> 1` le retire.', 'Astuce : `n & (n - 1)` efface le bit à 1 le plus à droite.'],
      t: [[[0], 0], [[1], 1], [[7], 3], [[8], 1], [[255], 8], [[1023], 10]],
      py: R`c = 0
while n:
    c += n & 1
    n >>= 1
return c`,
      java: R`int c = 0;
while (n != 0) { c += n & 1; n >>= 1; }
return c;`,
      js: R`let c = 0;
while (n !== 0) { c += n & 1; n >>= 1; }
return c;`,
      dart: R`var c = 0;
while (n != 0) { c += n & 1; n >>= 1; }
return c;` },

    { id: 'bits-puiss2', cat: 'bits', lvl: 2, title: 'Puissance de deux ?', fn: 'estPuissanceDeDeux', sig: 'n:int -> bool',
      desc: 'Renvoyez `vrai` si `n` est une puissance de 2 (1, 2, 4, 8…), en une seule expression avec des opérateurs de bits.',
      hint: 'Une puissance de 2 a un seul bit à 1 ; `n - 1` a alors tous les bits suivants à 1 : `n & (n - 1)` vaut 0.',
      t: [[[1], true], [[2], true], [[6], false], [[64], true], [[0], false], [[1024], true], [[1000], false]],
      py: R`return n > 0 and n & (n - 1) == 0`,
      java: R`return n > 0 && (n & (n - 1)) == 0;`,
      js: R`return n > 0 && (n & (n - 1)) === 0;`,
      dart: R`return n > 0 && (n & (n - 1)) == 0;` },

    { id: 'bits-basculer', cat: 'bits', lvl: 2, title: 'Basculer un bit', fn: 'basculerBit', sig: 'n:int, k:int -> int',
      desc: 'Inversez le bit numéro `k` de `n` (le bit 0 est le plus à droite). 5 = `101`, basculer le bit 1 → `111` = 7.',
      hint: 'Le masque `1 << k` a un seul bit à 1, à la position k. Le OU exclusif `^` inverse ce bit.',
      t: [[[5, 0], 4], [[5, 1], 7], [[0, 3], 8], [[15, 3], 7]],
      py: R`return n ^ (1 << k)`,
      java: R`return n ^ (1 << k);`,
      js: R`return n ^ (1 << k);`,
      dart: R`return n ^ (1 << k);` },

    { id: 'bits-unique', cat: 'bits', lvl: 2, title: 'L\'élément sans jumeau', fn: 'elementUnique', sig: 'nums:int[] -> int',
      desc: 'Dans la liste, chaque valeur apparaît **deux fois**, sauf une. Trouvez-la en **un seul parcours** et **sans mémoire supplémentaire**.',
      hint: 'Propriétés du XOR : `x ^ x = 0` et `x ^ 0 = x`. Faites le XOR de tous les éléments.',
      t: [[[[2, 3, 2]], 3], [[[4, 1, 2, 1, 2]], 4], [[[7]], 7], [[[0, 9, 9]], 0]],
      py: R`r = 0
for x in nums:
    r ^= x
return r`,
      java: R`int r = 0;
for (int x : nums) r ^= x;
return r;`,
      js: R`return nums.reduce((r, x) => r ^ x, 0);`,
      dart: R`return nums.fold(0, (r, x) => r ^ x);` },

    { id: 'bits-actif', cat: 'bits', lvl: 1, title: 'Bit actif ?', fn: 'bitActif', sig: 'n:int, k:int -> bool',
      desc: 'Renvoyez `vrai` si le bit numéro `k` de `n` vaut 1. C\'est ainsi qu\'on lit des **drapeaux** (droits d\'accès Unix, registres de microcontrôleurs…).',
      t: [[[5, 0], true], [[5, 1], false], [[5, 2], true], [[8, 3], true], [[8, 0], false]],
      py: R`return (n >> k) & 1 == 1`,
      java: R`return ((n >> k) & 1) == 1;`,
      js: R`return ((n >> k) & 1) === 1;`,
      dart: R`return ((n >> k) & 1) == 1;` },

    { id: 'bits-gray', cat: 'bits', lvl: 2, title: 'Code de Gray', fn: 'codeGray', sig: 'n:int -> int',
      desc: 'Le **code de Gray** numérote les entiers de sorte que deux nombres consécutifs ne diffèrent que d\'un bit (utilisé dans les capteurs de position). Il se calcule par `n XOR (n décalé d\'un bit à droite)`.',
      t: [[[0], 0], [[1], 1], [[2], 3], [[3], 2], [[4], 6], [[7], 4]],
      py: R`return n ^ (n >> 1)`,
      java: R`return n ^ (n >> 1);`,
      js: R`return n ^ (n >> 1);`,
      dart: R`return n ^ (n >> 1);` },
  ]);
})();
