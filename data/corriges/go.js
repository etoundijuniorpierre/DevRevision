/* Corrigés Go des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la fonction. */
RD.corriges('go', String.raw`
@f-duree
return fmt.Sprintf("%02d:%02d:%02d", s/3600, s%3600/60, s%60)
@f-puissance-rapide
if n == 0 {
	return 1
}
moitie := puissanceRapide(x, n/2)
if n%2 == 0 {
	return moitie * moitie
}
return moitie * moitie * int64(x)
@f-somme-rec
if len(nums) == 0 {
	return 0
}
return nums[0] + sommeRec(nums[1:])
@table
res := make([]int, 10)
for i := range res {
	res[i] = n * (i + 1)
}
return res
@fizzbuzz
res := []string{}
for i := 1; i <= n; i++ {
	switch {
	case i%15 == 0:
		res = append(res, "FizzBuzz")
	case i%3 == 0:
		res = append(res, "Fizz")
	case i%5 == 0:
		res = append(res, "Buzz")
	default:
		res = append(res, strconv.Itoa(i))
	}
}
return res
@mention
switch {
case note >= 16:
	return "Très bien"
case note >= 14:
	return "Bien"
case note >= 12:
	return "Assez bien"
case note >= 10:
	return "Passable"
}
return "Ajourné"
@nb-chiffres
if n == 0 {
	return 1
}
c := 0
for n > 0 {
	n /= 10
	c++
}
return c
@somme-chiffres
s := 0
for n > 0 {
	s += n % 10
	n /= 10
}
return s
@inverser-nb
r := 0
for n > 0 {
	r = r*10 + n%10
	n /= 10
}
return r
@puissance
var r int64 = 1
for i := 0; i < exp; i++ {
	r *= int64(base)
}
return r
@ppcm
x, y := a, b
for y != 0 {
	x, y = y, x%y
}
return a / x * b
@diviseurs
c := 0
for d := 1; d <= n; d++ {
	if n%d == 0 {
		c++
	}
}
return c
@fahrenheit
return c*9/5 + 32
@parfait
somme := 0
for d := 1; d < n; d++ {
	if n%d == 0 {
		somme += d
	}
}
return n > 1 && somme == n
@binaire
if n == 0 {
	return "0"
}
bits := ""
for n > 0 {
	bits = strconv.Itoa(n%2) + bits
	n /= 2
}
return bits
@bin-dec
v := 0
for _, c := range s {
	v = v*2 + int(c-'0')
}
return v
@triangle
switch {
case a <= 0 || b <= 0 || c <= 0 || a+b <= c || a+c <= b || b+c <= a:
	return "invalide"
case a == b && b == c:
	return "équilatéral"
case a == b || b == c || a == c:
	return "isocèle"
}
return "scalène"
@m-ponderee
total, poids := 0.0, 0.0
for i, n := range notes {
	total += n * coefs[i]
	poids += coefs[i]
}
return total / poids
@m-racine-num
for n >= 10 {
	s := 0
	for ; n > 0; n /= 10 {
		s += n % 10
	}
	n = s
}
return n
@m-facteurs
res := []int{}
for d := 2; d*d <= n; d++ {
	for n%d == 0 {
		res = append(res, d)
		n /= d
	}
}
if n > 1 {
	res = append(res, n)
}
return res
@m-amis
sd := func(n int) int {
	s := 0
	for d := 1; d < n; d++ {
		if n%d == 0 {
			s += d
		}
	}
	return s
}
return a != b && sd(a) == b && sd(b) == a
@m-racine
bas, haut := 0, n
for bas < haut {
	milieu := (bas + haut + 1) / 2
	if milieu*milieu <= n {
		bas = milieu
	} else {
		haut = milieu - 1
	}
}
return bas
@m-base
const chiffres = "0123456789ABCDEF"
if n == 0 {
	return "0"
}
res := ""
for n > 0 {
	res = string(chiffres[n%b]) + res
	n /= b
}
return res
@m-romain
valeurs := []int{1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1}
symboles := []string{"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"}
res := ""
for i, v := range valeurs {
	for n >= v {
		res += symboles[i]
		n -= v
	}
}
return res
@m-depuis-romain
v := map[byte]int{'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
total := 0
for i := range len(s) {
	x := v[s[i]]
	if i+1 < len(s) && x < v[s[i+1]] {
		total -= x
	} else {
		total += x
	}
}
return total
@m-pascal
ligne := []int{1}
for k := 0; k < n; k++ {
	suivante := []int{1}
	for i := 0; i+1 < len(ligne); i++ {
		suivante = append(suivante, ligne[i]+ligne[i+1])
	}
	ligne = append(suivante, 1)
}
return ligne
@m-pgcd-liste
g := 0
for _, x := range nums {
	for x != 0 {
		g, x = x, g%x
	}
}
return g
@m-luhn
s = strings.ReplaceAll(s, " ", "")
if len(s) < 2 {
	return false
}
total := 0
for i := range len(s) {
	c := s[len(s)-1-i]
	if c < '0' || c > '9' {
		return false
	}
	d := int(c - '0')
	if i%2 == 1 {
		d *= 2
		if d > 9 {
			d -= 9
		}
	}
	total += d
}
return total%10 == 0
@inverser
r := []rune(s) // des caractères, pas des octets : « é » en occupe deux
slices.Reverse(r)
return string(r)
@voyelles
n := 0
for _, c := range strings.ToLower(s) {
	if strings.ContainsRune("aeiouy", c) {
		n++
	}
}
return n
@capitaliser
mots := strings.Split(s, " ")
for i, m := range mots {
	r := []rune(strings.ToLower(m))
	if len(r) > 0 {
		r[0] = unicode.ToUpper(r[0])
	}
	mots[i] = string(r)
}
return strings.Join(mots, " ")
@mots
return len(strings.Fields(s))
@anagramme
f := func(x string) string {
	r := []rune(strings.ToLower(strings.ReplaceAll(x, " ", "")))
	slices.Sort(r)
	return string(r)
}
return f(a) == f(b)
@mot-long
best := ""
for _, m := range strings.Split(s, " ") {
	if len([]rune(m)) > len([]rune(best)) {
		best = m
	}
}
return best
@doublons-str
vus := map[rune]bool{}
res := []rune{}
for _, c := range s {
	if !vus[c] {
		vus[c] = true
		res = append(res, c)
	}
}
return string(res)
@snake
var res strings.Builder
for _, c := range s {
	if unicode.IsUpper(c) {
		res.WriteRune('_')
	}
	res.WriteRune(unicode.ToLower(c))
}
return res.String()
@s-majuscules
n := 0
for _, c := range s {
	if unicode.IsUpper(c) {
		n++
	}
}
return n
@s-initiales
res := ""
for _, m := range strings.Fields(nom) {
	res += string(unicode.ToUpper([]rune(m)[0]))
}
return res
@s-sans-voyelles
return strings.Map(func(c rune) rune {
	if strings.ContainsRune("aeiouy", unicode.ToLower(c)) {
		return -1 // -1 : le caractère est retiré
	}
	return c
}, s)
@s-inverser-mots
mots := strings.Split(s, " ")
slices.Reverse(mots)
return strings.Join(mots, " ")
@s-compter-mot
n := 0
for _, m := range strings.Fields(texte) {
	if strings.EqualFold(m, mot) {
		n++
	}
}
return n
@s-tronquer
r := []rune(s)
if len(r) <= n {
	return s
}
return string(r[:n-3]) + "..."
@s-somme-chiffres-texte
total := 0
for _, c := range s {
	if c >= '0' && c <= '9' {
		total += int(c - '0')
	}
}
return total
@s-alterner-casse
return strings.Map(func(c rune) rune {
	if unicode.IsUpper(c) {
		return unicode.ToLower(c)
	}
	return unicode.ToUpper(c)
}, s)
@palindrome
t := []rune{}
for _, c := range strings.ToLower(s) {
	if unicode.IsLetter(c) || unicode.IsDigit(c) {
		t = append(t, c)
	}
}
for i, j := 0, len(t)-1; i < j; i, j = i+1, j-1 {
	if t[i] != t[j] {
		return false
	}
}
return true
@compresser
r := []rune(s)
res := ""
for i := 0; i < len(r); {
	j := i
	for j < len(r) && r[j] == r[i] {
		j++
	}
	res += string(r[i]) + strconv.Itoa(j-i)
	i = j
}
return res
@unique
r := []rune(s)
compte := map[rune]int{}
for _, c := range r {
	compte[c]++
}
return slices.IndexFunc(r, func(c rune) bool { return compte[c] == 1 })
@frequences
f := map[string]int{}
for _, c := range strings.ToLower(s) {
	if c >= 'a' && c <= 'z' {
		f[string(c)]++
	}
}
return f
@cesar
decaler := func(c, debut rune) rune { return debut + ((c-debut+rune(k))%26+26)%26 }
return strings.Map(func(c rune) rune {
	switch {
	case c >= 'a' && c <= 'z':
		return decaler(c, 'a')
	case c >= 'A' && c <= 'Z':
		return decaler(c, 'A')
	}
	return c
}, s)
@rotation-str
return len(a) == len(b) && strings.Contains(a+a, b)
@sous-chaine
if motif == "" {
	return 0
}
n := 0
for i := range len(s) {
	if strings.HasPrefix(s[i:], motif) {
		n++
	}
}
return n
@s-pangramme
lettres := map[rune]bool{}
for _, c := range strings.ToLower(s) {
	if c >= 'a' && c <= 'z' {
		lettres[c] = true
	}
}
return len(lettres) == 26
@s-email
if strings.Count(s, "@") != 1 || strings.Contains(s, " ") {
	return false
}
local, domaine, _ := strings.Cut(s, "@")
return local != "" && len(domaine) > 2 && strings.Contains(domaine[1:len(domaine)-1], ".")
@s-decompresser
var res strings.Builder
for i := 0; i < len(s); {
	lettre := s[i : i+1]
	i++
	nb := 0
	for i < len(s) && s[i] >= '0' && s[i] <= '9' {
		nb = nb*10 + int(s[i]-'0')
		i++
	}
	res.WriteString(strings.Repeat(lettre, nb))
}
return res.String()
@s-isogramme
vues := map[rune]bool{}
for _, c := range strings.ToLower(s) {
	if c == ' ' || c == '-' {
		continue
	}
	if vues[c] {
		return false
	}
	vues[c] = true
}
return true
@s-prefixe
prefixe := mots[0]
for _, m := range mots {
	for !strings.HasPrefix(m, prefixe) {
		prefixe = prefixe[:len(prefixe)-1]
	}
}
return prefixe
@s-slug
mots := strings.FieldsFunc(strings.ToLower(titre), func(c rune) bool {
	return !(c >= 'a' && c <= 'z' || c >= '0' && c <= '9')
})
return strings.Join(mots, "-")
@moyenne
if len(nums) == 0 {
	return 0
}
somme := 0
for _, x := range nums {
	somme += x
}
return float64(somme) / float64(len(nums))
@indice-min
best := 0
for i, x := range nums {
	if x < nums[best] {
		best = i
	}
}
return best
@occurrences
n := 0
for _, v := range nums {
	if v == x {
		n++
	}
}
return n
@inverser-tab
res := make([]int, len(nums))
for i, x := range nums {
	res[len(nums)-1-i] = x
}
return res
@est-trie
return slices.IsSorted(nums)
@doublons
vus := map[int]bool{}
res := []int{}
for _, x := range nums {
	if !vus[x] {
		vus[x] = true
		res = append(res, x)
	}
}
return res
@zeros
res := make([]int, len(nums)) // déjà rempli de zéros
k := 0
for _, x := range nums {
	if x != 0 {
		res[k] = x
		k++
	}
}
return res
@intersection
res := []int{}
for _, x := range a {
	if slices.Contains(b, x) && !slices.Contains(res, x) {
		res = append(res, x)
	}
}
slices.Sort(res)
return res
@manquant
n := len(nums)
somme := n * (n + 1) / 2
for _, x := range nums {
	somme -= x
}
return somme
@paires
n := 0
for i, x := range nums {
	for _, y := range nums[i+1:] {
		if x+y == cible {
			n++
		}
	}
}
return n
@diagonale
s := 0
for i := range m {
	s += m[i][i]
}
return s
@t-pairs
res := []int{}
for _, x := range nums {
	if x%2 == 0 {
		res = append(res, x)
	}
}
return res
@t-cumul
res := []int{}
total := 0
for _, x := range nums {
	total += x
	res = append(res, total)
}
return res
@t-ecart
return slices.Max(nums) - slices.Min(nums)
@t-superieurs
n := 0
for _, v := range nums {
	if v > x {
		n++
	}
}
return n
@t-sommes-lignes
res := make([]int, len(m))
for i, ligne := range m {
	for _, v := range ligne {
		res[i] += v
	}
}
return res
@t-max-matrice
meilleur := m[0][0]
for _, ligne := range m {
	meilleur = max(meilleur, slices.Max(ligne))
}
return meilleur
@fusion
res := []int{}
i, j := 0, 0
for i < len(a) && j < len(b) {
	if a[i] <= b[j] {
		res = append(res, a[i])
		i++
	} else {
		res = append(res, b[j])
		j++
	}
}
res = append(res, a[i:]...)
return append(res, b[j:]...)
@two-sum
vus := map[int]int{}
for i, x := range nums {
	if j, ok := vus[cible-x]; ok {
		return []int{j, i}
	}
	vus[x] = i
}
return []int{}
@rotation
n := len(nums)
res := make([]int, n)
for i, x := range nums {
	res[(i+k)%n] = x
}
return res
@second
tries := slices.Compact(slices.Sorted(slices.Values(nums)))
if len(tries) < 2 {
	return -1
}
return tries[len(tries)-2]
@majoritaire
cand, n := 0, 0
for _, x := range nums {
	if n == 0 {
		cand = x
	}
	if x == cand {
		n++
	} else {
		n--
	}
}
return cand
@transposer
res := [][]int{}
for j := range m[0] {
	colonne := []int{}
	for _, ligne := range m {
		colonne = append(colonne, ligne[j])
	}
	res = append(res, colonne)
}
return res
@t-plus-proche
abs := func(v int) int { return max(v, -v) }
meilleur := nums[0]
for _, v := range nums {
	d, dm := abs(v-x), abs(meilleur-x)
	if d < dm || (d == dm && v < meilleur) {
		meilleur = v
	}
}
return meilleur
@t-serie
meilleure, courante := 0, 0
for i, x := range nums {
	if i > 0 && x == nums[i-1] {
		courante++
	} else {
		courante = 1
	}
	meilleure = max(meilleure, courante)
}
return meilleure
@t-rotation-gauche
res := make([]int, len(nums))
for i := range nums {
	res[i] = nums[(i+k)%len(nums)]
}
return res
@t-entrelacer
res := []int{}
for i := range max(len(a), len(b)) {
	if i < len(a) {
		res = append(res, a[i])
	}
	if i < len(b) {
		res = append(res, b[i])
	}
}
return res
@t-pic
for i, x := range nums {
	gauche := i == 0 || x > nums[i-1]
	droite := i == len(nums)-1 || x > nums[i+1]
	if gauche && droite {
		return i
	}
}
return -1
@t-glissante
res := []float64{}
somme := 0
for i, x := range nums {
	somme += x
	if i >= k {
		somme -= nums[i-k]
	}
	if i >= k-1 {
		res = append(res, float64(somme)/float64(k))
	}
}
return res
@kadane
best, cur := nums[0], nums[0]
for _, x := range nums[1:] {
	cur = max(x, cur+x)
	best = max(best, cur)
}
return best
@produit
res := make([]int, len(nums))
g, d := 1, 1
for i, x := range nums {
	res[i] = g
	g *= x
}
for i := len(nums) - 1; i >= 0; i-- {
	res[i] *= d
	d *= nums[i]
}
return res
@spirale
res := []int{}
haut, bas, g, d := 0, len(m)-1, 0, len(m[0])-1
for haut <= bas && g <= d {
	for j := g; j <= d; j++ {
		res = append(res, m[haut][j])
	}
	haut++
	for i := haut; i <= bas; i++ {
		res = append(res, m[i][d])
	}
	d--
	if haut <= bas {
		for j := d; j >= g; j-- {
			res = append(res, m[bas][j])
		}
		bas--
	}
	if g <= d {
		for i := bas; i >= haut; i-- {
			res = append(res, m[i][g])
		}
		g++
	}
}
return res
@d-mots
compte := map[string]int{}
for _, m := range strings.Fields(strings.ToLower(s)) {
	compte[m]++
}
return compte
@d-tous-differents
vus := map[int]bool{}
for _, x := range nums {
	if vus[x] {
		return false
	}
	vus[x] = true
}
return true
@d-scrabble
groupes := map[int]string{1: "aeilnorstu", 2: "dgm", 3: "bcp", 4: "fhv", 8: "jq", 10: "kwxyz"}
total := 0
for _, c := range strings.ToLower(mot) {
	for points, lettres := range groupes {
		if strings.ContainsRune(lettres, c) {
			total += points
		}
	}
}
return total
@d-mode
compte := map[int]int{}
for _, x := range nums {
	compte[x]++
}
best := nums[0]
for x, n := range compte {
	if n > compte[best] || (n == compte[best] && x < best) {
		best = x
	}
}
return best
@d-mot-repete
vus := map[string]bool{}
for _, m := range strings.Fields(strings.ToLower(s)) {
	if vus[m] {
		return m
	}
	vus[m] = true
}
return ""
@d-communs3
res := []int{}
for _, x := range a {
	if slices.Contains(b, x) && slices.Contains(c, x) {
		res = append(res, x)
	}
}
slices.Sort(res)
return slices.Compact(res)
@d-diff-sym
res := []int{}
for _, x := range a {
	if !slices.Contains(b, x) {
		res = append(res, x)
	}
}
for _, x := range b {
	if !slices.Contains(a, x) {
		res = append(res, x)
	}
}
slices.Sort(res)
return slices.Compact(res)
@sim-ascenseur
position, total := 0, 0
for _, e := range etages {
	total += max(e-position, position-e)
	position = e
}
return total
@sim-robot
x, y := 0, 0
for _, c := range cmds {
	switch c {
	case 'U':
		y++
	case 'D':
		y--
	case 'R':
		x++
	case 'L':
		x--
	}
}
return []int{x, y}
@sim-panier
total := 0.0
for i, p := range prix {
	total += p * float64(qte[i])
}
if total > 100 {
	total *= 0.9
}
return total
@sim-stats
admis := 0
for _, n := range notes {
	if n >= 10 {
		admis++
	}
}
return []int{slices.Min(notes), slices.Max(notes), admis}
@sim-points
points := map[string]int{"V": 3, "N": 1, "D": 0}
total := 0
for _, r := range resultats {
	total += points[r]
}
return total
@sim-monnaie
reste := paye - prix
res := []int{}
for _, c := range []int{50, 20, 10, 5, 2, 1} {
	for reste >= c {
		res = append(res, c)
		reste -= c
	}
}
return res
@sim-stock
stock := initial
for _, m := range mouvements {
	if stock+m >= 0 {
		stock += m
	}
}
return stock
@sim-parking
if minutes <= 30 {
	return 0
}
heures := (minutes - 30 + 59) / 60
return float64(min(20, 2*heures))
@sim-banque
solde := 0
for _, op := range operations {
	sorte, texte, _ := strings.Cut(op, " ")
	montant, _ := strconv.Atoi(texte)
	if sorte == "depot" {
		solde += montant
	} else if montant <= solde {
		solde -= montant
	}
}
return solde
@sim-guichets
libre := make([]int, guichets)
for _, d := range durees {
	libre[slices.Index(libre, slices.Min(libre))] += d
}
return slices.Max(libre)
@bits-actif
return (n>>k)&1 == 1
@bits-uns
c := 0
for ; n > 0; n >>= 1 {
	c += n & 1
}
return c
@bits-basculer
return n ^ (1 << k)
@kieme
a := slices.Clone(nums)
slices.Sort(a)
return a[k-1]
@dicho
g, d := 0, len(nums)-1
for g <= d {
	m := (g + d) / 2
	if nums[m] == x {
		return m
	}
	if nums[m] < x {
		g = m + 1
	} else {
		d = m - 1
	}
}
return -1
@tri-bulles
a := append([]int{}, nums...)
for i := range a {
	for j := 0; j < len(a)-1-i; j++ {
		if a[j] > a[j+1] {
			a[j], a[j+1] = a[j+1], a[j]
		}
	}
}
return a
@tri-selection
a := append([]int{}, nums...)
for i := range a {
	m := i
	for j := i + 1; j < len(a); j++ {
		if a[j] < a[m] {
			m = j
		}
	}
	a[i], a[m] = a[m], a[i]
}
return a
@tri-insertion
a := append([]int{}, nums...)
for i := 1; i < len(a); i++ {
	x, j := a[i], i-1
	for j >= 0 && a[j] > x {
		a[j+1] = a[j]
		j--
	}
	a[j+1] = x
}
return a
@borne-inf
g, d := 0, len(nums)
for g < d {
	m := (g + d) / 2
	if nums[m] < x {
		g = m + 1
	} else {
		d = m
	}
}
return g
@hanoi
res := []string{}
var h func(k int, depuis, vers, via string)
h = func(k int, depuis, vers, via string) {
	if k == 0 {
		return
	}
	h(k-1, depuis, via, vers)
	res = append(res, depuis+"->"+vers)
	h(k-1, via, vers, depuis)
}
h(n, "A", "C", "B")
return res
@tri-fusion
if len(nums) <= 1 {
	return append([]int{}, nums...)
}
m := len(nums) / 2
g, d := triFusion(nums[:m]), triFusion(nums[m:])
res := []int{}
for len(g) > 0 && len(d) > 0 {
	if g[0] <= d[0] {
		res = append(res, g[0])
		g = g[1:]
	} else {
		res = append(res, d[0])
		d = d[1:]
	}
}
res = append(res, g...)
return append(res, d...)
@tri-rapide
if len(nums) <= 1 {
	return append([]int{}, nums...)
}
pivot := nums[len(nums)/2]
var petits, egaux, grands []int
for _, x := range nums {
	switch {
	case x < pivot:
		petits = append(petits, x)
	case x > pivot:
		grands = append(grands, x)
	default:
		egaux = append(egaux, x)
	}
}
res := append(triRapide(petits), egaux...)
return append(res, triRapide(grands)...)
@permutations
res := []string{}
var gen func(pref, reste string)
gen = func(pref, reste string) {
	if reste == "" {
		res = append(res, pref)
	}
	for i := range len(reste) {
		gen(pref+reste[i:i+1], reste[:i]+reste[i+1:])
	}
}
gen("", s)
slices.Sort(res)
return slices.Compact(res)
@sous-ensembles
res := [][]int{{}}
for _, x := range nums {
	for _, sub := range res {
		res = append(res, append(slices.Clone(sub), x))
	}
}
return res
@iles
g := [][]int{}
for _, r := range grille {
	g = append(g, slices.Clone(r))
}
var couler func(i, j int)
couler = func(i, j int) {
	if i < 0 || j < 0 || i >= len(g) || j >= len(g[0]) || g[i][j] != 1 {
		return
	}
	g[i][j] = 0
	couler(i+1, j)
	couler(i-1, j)
	couler(i, j+1)
	couler(i, j-1)
}
n := 0
for i := range g {
	for j := range g[i] {
		if g[i][j] == 1 {
			n++
			couler(i, j)
		}
	}
}
return n
@bfs-grille
type point struct{ i, j int }
h, w := len(grille), len(grille[0])
arrivee := point{h - 1, w - 1}
if grille[0][0] == 1 || grille[h-1][w-1] == 1 {
	return -1
}
dist := map[point]int{{0, 0}: 0}
file := []point{{0, 0}}
for len(file) > 0 {
	p := file[0]
	file = file[1:]
	if p == arrivee {
		return dist[p]
	}
	for _, d := range []point{{1, 0}, {-1, 0}, {0, 1}, {0, -1}} {
		q := point{p.i + d.i, p.j + d.j}
		if q.i < 0 || q.j < 0 || q.i >= h || q.j >= w || grille[q.i][q.j] == 1 {
			continue
		}
		if _, vu := dist[q]; !vu {
			dist[q] = dist[p] + 1
			file = append(file, q)
		}
	}
}
return -1
@premier-doublon
vus := map[int]bool{}
for _, x := range nums {
	if vus[x] {
		return x
	}
	vus[x] = true
}
return -1
@parentheses
paires := map[rune]rune{')': '(', ']': '[', '}': '{'}
pile := []rune{}
for _, c := range s {
	if strings.ContainsRune("([{", c) {
		pile = append(pile, c)
	} else if ouvrante, ok := paires[c]; ok {
		if len(pile) == 0 || pile[len(pile)-1] != ouvrante {
			return false
		}
		pile = pile[:len(pile)-1]
	}
}
return len(pile) == 0
@rpn
pile := []int{}
for _, t := range tokens {
	if nombre, err := strconv.Atoi(t); err == nil {
		pile = append(pile, nombre)
		continue
	}
	a, b := pile[len(pile)-2], pile[len(pile)-1]
	r := 0
	switch t {
	case "+":
		r = a + b
	case "-":
		r = a - b
	case "*":
		r = a * b
	case "/":
		r = a / b
	}
	pile = append(pile[:len(pile)-2], r)
}
return pile[len(pile)-1]
@josephus
survivant := 0 // position du survivant dans un cercle d'une personne
for taille := 2; taille <= n; taille++ {
	survivant = (survivant + k) % taille
}
return survivant + 1
@groupes-anagrammes
groupes := map[string]bool{}
for _, m := range mots {
	r := []rune(m)
	slices.Sort(r)
	groupes[string(r)] = true
}
return len(groupes)
@top-k
f := map[int]int{}
for _, x := range nums {
	f[x]++
}
cles := []int{}
for x := range f {
	cles = append(cles, x)
}
sort.Slice(cles, func(i, j int) bool {
	a, b := cles[i], cles[j]
	if f[a] != f[b] {
		return f[a] > f[b]
	}
	return a < b
})
return cles[:min(k, len(cles))]
@bfs
adj := make([][]int, n)
for _, a := range aretes {
	adj[a[0]] = append(adj[a[0]], a[1])
	adj[a[1]] = append(adj[a[1]], a[0])
}
vus := make([]bool, n)
vus[depart] = true
file := []int{depart}
for k := 0; k < len(file); k++ {
	voisins := adj[file[k]]
	slices.Sort(voisins)
	for _, y := range voisins {
		if !vus[y] {
			vus[y] = true
			file = append(file, y)
		}
	}
}
return file
@hauteur
best := 0
for i := range parents {
	d := 1
	for j := i; parents[j] != -1; j = parents[j] {
		d++
	}
	best = max(best, d)
}
return best
@chemin
pile := []string{}
for _, p := range strings.Split(chemin, "/") {
	switch p {
	case "", ".":
	case "..":
		if len(pile) > 0 {
			pile = pile[:len(pile)-1]
		}
	default:
		pile = append(pile, p)
	}
}
return "/" + strings.Join(pile, "/")
@next-greater
res := make([]int, len(nums))
pile := []int{}
for i, x := range nums {
	res[i] = -1
	for len(pile) > 0 && nums[pile[len(pile)-1]] < x {
		res[pile[len(pile)-1]] = x
		pile = pile[:len(pile)-1]
	}
	pile = append(pile, i)
}
return res
@composantes
parent := make([]int, n)
for i := range parent {
	parent[i] = i
}
racine := func(x int) int {
	for parent[x] != x {
		x = parent[x]
	}
	return x
}
comp := n
for _, a := range aretes {
	ra, rb := racine(a[0]), racine(a[1])
	if ra != rb {
		parent[ra] = rb
		comp--
	}
}
return comp
@escaliers
var a, b int64 = 1, 1
for i := 0; i < n; i++ {
	a, b = b, a+b
}
return a
@chemins
dp := make([]int64, colonnes)
for j := range dp {
	dp[j] = 1
}
for i := 1; i < lignes; i++ {
	for j := 1; j < colonnes; j++ {
		dp[j] += dp[j-1]
	}
}
return dp[colonnes-1]
@voleur
avant, cur := 0, 0
for _, x := range nums {
	avant, cur = cur, max(cur, avant+x)
}
return cur
@monnaie
infini := montant + 1
dp := make([]int, montant+1)
for m := 1; m <= montant; m++ {
	dp[m] = infini
	for _, p := range pieces {
		if p <= m {
			dp[m] = min(dp[m], dp[m-p]+1)
		}
	}
}
if dp[montant] == infini {
	return -1
}
return dp[montant]
@lcs
dp := make([][]int, len(a)+1)
for i := range dp {
	dp[i] = make([]int, len(b)+1)
}
for i := 1; i <= len(a); i++ {
	for j := 1; j <= len(b); j++ {
		if a[i-1] == b[j-1] {
			dp[i][j] = dp[i-1][j-1] + 1
		} else {
			dp[i][j] = max(dp[i-1][j], dp[i][j-1])
		}
	}
}
return dp[len(a)][len(b)]
@sac
dp := make([]int, capacite+1)
for i, p := range poids {
	for c := capacite; c >= p; c-- {
		dp[c] = max(dp[c], dp[c-p]+valeurs[i])
	}
}
return dp[capacite]
@lis
best := 0
dp := make([]int, len(nums))
for i := range nums {
	dp[i] = 1
	for j := range i {
		if nums[j] < nums[i] {
			dp[i] = max(dp[i], dp[j]+1)
		}
	}
	best = max(best, dp[i])
}
return best
@levenshtein
dp := make([][]int, len(a)+1)
for i := range dp {
	dp[i] = make([]int, len(b)+1)
	dp[i][0] = i
}
for j := range dp[0] {
	dp[0][j] = j
}
for i := 1; i <= len(a); i++ {
	for j := 1; j <= len(b); j++ {
		cout := 1
		if a[i-1] == b[j-1] {
			cout = 0
		}
		dp[i][j] = min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+cout)
	}
}
return dp[len(a)][len(b)]
`);
