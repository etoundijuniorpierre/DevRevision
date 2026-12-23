/* Corrigés Kotlin des problèmes de logique partagés. Une section par exercice : @identifiant, puis le corps de la fonction. */
RD.corriges('kt', String.raw`
@f-duree
return "%02d:%02d:%02d".format(s / 3600, s % 3600 / 60, s % 60)
@f-puissance-rapide
if (n == 0) return 1L
val moitie = puissanceRapide(x, n / 2)
return if (n % 2 == 0) moitie * moitie else moitie * moitie * x
@f-somme-rec
fun depuis(i: Int): Int = if (i == nums.size) 0 else nums[i] + depuis(i + 1)
return depuis(0)
@table
return (1..10).map { n * it }
@fizzbuzz
return (1..n).map {
    when {
        it % 15 == 0 -> "FizzBuzz"
        it % 3 == 0 -> "Fizz"
        it % 5 == 0 -> "Buzz"
        else -> it.toString()
    }
}
@mention
return when {
    note >= 16 -> "Très bien"
    note >= 14 -> "Bien"
    note >= 12 -> "Assez bien"
    note >= 10 -> "Passable"
    else -> "Ajourné"
}
@nb-chiffres
if (n == 0) return 1
var reste = n
var c = 0
while (reste > 0) {
    reste /= 10
    c++
}
return c
@somme-chiffres
var reste = n
var s = 0
while (reste > 0) {
    s += reste % 10
    reste /= 10
}
return s
@inverser-nb
var reste = n
var r = 0
while (reste > 0) {
    r = r * 10 + reste % 10
    reste /= 10
}
return r
@puissance
var r = 1L
repeat(exp) { r *= base }
return r
@ppcm
var x = a
var y = b
while (y != 0) {
    val t = x % y
    x = y
    y = t
}
return a / x * b
@diviseurs
return (1..n).count { n % it == 0 }
@fahrenheit
return c * 9 / 5 + 32
@parfait
if (n < 2) return false
return (1 until n).filter { n % it == 0 }.sum() == n
@binaire
if (n == 0) return "0"
var reste = n
var bits = ""
while (reste > 0) {
    bits = (reste % 2).toString() + bits
    reste /= 2
}
return bits
@bin-dec
return s.fold(0) { v, c -> v * 2 + (c - '0') }
@triangle
if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) return "invalide"
return when {
    a == b && b == c -> "équilatéral"
    a == b || b == c || a == c -> "isocèle"
    else -> "scalène"
}
@m-ponderee
return notes.zip(coefs).sumOf { (n, c) -> n * c } / coefs.sum()
@m-racine-num
var r = n
while (r >= 10) r = r.toString().sumOf { it - '0' }
return r
@m-facteurs
val res = mutableListOf<Int>()
var reste = n
var d = 2
while (d * d <= reste) {
    while (reste % d == 0) {
        res.add(d)
        reste /= d
    }
    d++
}
if (reste > 1) res.add(reste)
return res
@m-amis
fun sd(n: Int) = (1 until n).filter { n % it == 0 }.sum()
return a != b && sd(a) == b && sd(b) == a
@m-racine
var bas = 0
var haut = n
while (bas < haut) {
    val milieu = bas + (haut - bas + 1) / 2
    if (milieu.toLong() * milieu <= n) bas = milieu else haut = milieu - 1
}
return bas
@m-base
val chiffres = "0123456789ABCDEF"
if (n == 0) return "0"
var reste = n
val res = StringBuilder()
while (reste > 0) {
    res.append(chiffres[reste % b])
    reste /= b
}
return res.reverse().toString()
@m-romain
val table = listOf(1000 to "M", 900 to "CM", 500 to "D", 400 to "CD", 100 to "C", 90 to "XC",
    50 to "L", 40 to "XL", 10 to "X", 9 to "IX", 5 to "V", 4 to "IV", 1 to "I")
var reste = n
val res = StringBuilder()
for ((valeur, symbole) in table) {
    while (reste >= valeur) {
        res.append(symbole)
        reste -= valeur
    }
}
return res.toString()
@m-depuis-romain
val v = mapOf('I' to 1, 'V' to 5, 'X' to 10, 'L' to 50, 'C' to 100, 'D' to 500, 'M' to 1000)
var total = 0
for (i in s.indices) {
    val x = v.getValue(s[i])
    val suivant = if (i + 1 < s.length) v.getValue(s[i + 1]) else 0
    total += if (x < suivant) -x else x
}
return total
@m-pascal
var ligne = listOf(1)
repeat(n) { ligne = listOf(1) + ligne.zipWithNext { a, b -> a + b } + 1 }
return ligne
@m-pgcd-liste
fun pgcd(a: Int, b: Int): Int = if (b == 0) a else pgcd(b, a % b)
return nums.fold(0) { g, x -> pgcd(g, x) }
@m-luhn
val t = s.replace(" ", "")
if (t.length < 2 || !t.all { it in '0'..'9' }) return false
val total = t.reversed().withIndex().sumOf { (i, c) ->
    val d = (c - '0') * (if (i % 2 == 1) 2 else 1)
    if (d > 9) d - 9 else d
}
return total % 10 == 0
@inverser
return s.reversed()
@voyelles
return s.lowercase().count { it in "aeiouy" }
@capitaliser
return s.split(" ").joinToString(" ") { m -> m.take(1).uppercase() + m.drop(1).lowercase() }
@mots
return s.split(Regex("\\s+")).count { it.isNotEmpty() }
@anagramme
fun f(x: String) = x.replace(" ", "").lowercase().toList().sorted()
return f(a) == f(b)
@mot-long
var best = ""
for (m in s.split(" ")) if (m.length > best.length) best = m
return best
@doublons-str
return s.toList().distinct().joinToString("")
@snake
return s.map { if (it.isUpperCase()) "_" + it.lowercase() else it.toString() }.joinToString("")
@s-majuscules
return s.count { it.isUpperCase() }
@s-initiales
return nom.split(" ").filter { it.isNotEmpty() }.joinToString("") { it.take(1).uppercase() }
@s-sans-voyelles
return s.filter { it.lowercaseChar() !in "aeiouy" }
@s-inverser-mots
return s.split(" ").reversed().joinToString(" ")
@s-compter-mot
return texte.split(" ").count { it.equals(mot, ignoreCase = true) }
@s-tronquer
return if (s.length <= n) s else s.take(n - 3) + "..."
@s-somme-chiffres-texte
return s.filter { it in '0'..'9' }.sumOf { it - '0' }
@s-alterner-casse
return s.map { if (it.isUpperCase()) it.lowercaseChar() else it.uppercaseChar() }.joinToString("")
@palindrome
val t = s.filter { it.isLetterOrDigit() }.lowercase()
return t == t.reversed()
@compresser
val res = StringBuilder()
var i = 0
while (i < s.length) {
    var j = i
    while (j < s.length && s[j] == s[i]) j++
    res.append(s[i]).append(j - i)
    i = j
}
return res.toString()
@unique
val compte = s.groupingBy { it }.eachCount()
return s.indexOfFirst { compte[it] == 1 }
@frequences
return s.lowercase().filter { it in 'a'..'z' }.groupingBy { it.toString() }.eachCount()
@cesar
return s.map {
    when (it) {
        in 'a'..'z' -> 'a' + (it - 'a' + k).mod(26)
        in 'A'..'Z' -> 'A' + (it - 'A' + k).mod(26)
        else -> it
    }
}.joinToString("")
@rotation-str
return a.length == b.length && b in a + a
@sous-chaine
if (motif.isEmpty()) return 0
return s.windowed(motif.length).count { it == motif }
@s-pangramme
return s.lowercase().filter { it in 'a'..'z' }.toSet().size == 26
@s-email
if (s.count { it == '@' } != 1 || ' ' in s) return false
val (local, domaine) = s.split("@")
return local.isNotEmpty() && domaine.length > 2 && '.' in domaine.substring(1, domaine.length - 1)
@s-decompresser
val res = StringBuilder()
var i = 0
while (i < s.length) {
    val lettre = s[i++]
    var nb = 0
    while (i < s.length && s[i].isDigit()) nb = nb * 10 + (s[i++] - '0')
    res.append(lettre.toString().repeat(nb))
}
return res.toString()
@s-isogramme
val lettres = s.lowercase().filter { it != ' ' && it != '-' }
return lettres.toSet().size == lettres.length
@s-prefixe
return mots.reduce { prefixe, m -> prefixe.commonPrefixWith(m) }
@s-slug
return titre.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')
@moyenne
return if (nums.isEmpty()) 0.0 else nums.average()
@indice-min
var best = 0
for (i in nums.indices) if (nums[i] < nums[best]) best = i
return best
@occurrences
return nums.count { it == x }
@inverser-tab
return nums.reversed()
@est-trie
return nums.zipWithNext().all { (a, b) -> a <= b }
@doublons
return nums.distinct()
@zeros
val (nuls, autres) = nums.partition { it == 0 }
return autres + nuls
@intersection
return a.intersect(b.toSet()).sorted()
@manquant
return nums.size * (nums.size + 1) / 2 - nums.sum()
@paires
var n = 0
for (i in nums.indices)
    for (j in i + 1 until nums.size)
        if (nums[i] + nums[j] == cible) n++
return n
@diagonale
return m.indices.sumOf { m[it][it] }
@t-pairs
return nums.filter { it % 2 == 0 }
@t-cumul
var total = 0
return nums.map { total += it; total }
@t-ecart
return nums.max() - nums.min()
@t-superieurs
return nums.count { it > x }
@t-sommes-lignes
return m.map { it.sum() }
@t-max-matrice
return m.maxOf { it.max() }
@fusion
val res = mutableListOf<Int>()
var i = 0
var j = 0
while (i < a.size && j < b.size) res.add(if (a[i] <= b[j]) a[i++] else b[j++])
return res + a.drop(i) + b.drop(j)
@two-sum
val vus = mutableMapOf<Int, Int>()
for ((i, x) in nums.withIndex()) {
    vus[cible - x]?.let { return listOf(it, i) }
    vus[x] = i
}
return emptyList()
@rotation
if (nums.isEmpty()) return nums
val d = k % nums.size
return nums.takeLast(d) + nums.dropLast(d)
@second
val tries = nums.distinct().sortedDescending()
return tries.getOrElse(1) { -1 }
@majoritaire
var cand = nums[0]
var n = 0
for (x in nums) {
    if (n == 0) cand = x
    n += if (x == cand) 1 else -1
}
return cand
@transposer
if (m.isEmpty()) return m
return m[0].indices.map { j -> m.map { it[j] } }
@t-plus-proche
return nums.minWith(compareBy({ kotlin.math.abs(it - x) }, { it }))
@t-serie
var meilleure = 0
var courante = 0
for (i in nums.indices) {
    courante = if (i > 0 && nums[i] == nums[i - 1]) courante + 1 else 1
    meilleure = maxOf(meilleure, courante)
}
return meilleure
@t-rotation-gauche
return nums.indices.map { nums[(it + k) % nums.size] }
@t-entrelacer
val res = mutableListOf<Int>()
for (i in 0 until maxOf(a.size, b.size)) {
    a.getOrNull(i)?.let { res.add(it) }
    b.getOrNull(i)?.let { res.add(it) }
}
return res
@t-pic
return nums.indices.indexOfFirst { i ->
    (i == 0 || nums[i] > nums[i - 1]) && (i == nums.lastIndex || nums[i] > nums[i + 1])
}
@t-glissante
if (k > nums.size) return emptyList()
return nums.windowed(k).map { it.sum().toDouble() / k }
@kadane
var best = nums[0]
var cur = nums[0]
for (x in nums.drop(1)) {
    cur = maxOf(x, cur + x)
    best = maxOf(best, cur)
}
return best
@produit
val res = MutableList(nums.size) { 1 }
var g = 1
for (i in nums.indices) {
    res[i] = g
    g *= nums[i]
}
var d = 1
for (i in nums.indices.reversed()) {
    res[i] *= d
    d *= nums[i]
}
return res
@spirale
val res = mutableListOf<Int>()
var haut = 0
var bas = m.size - 1
var g = 0
var d = m[0].size - 1
while (haut <= bas && g <= d) {
    for (j in g..d) res.add(m[haut][j])
    haut++
    for (i in haut..bas) res.add(m[i][d])
    d--
    if (haut <= bas) {
        for (j in d downTo g) res.add(m[bas][j])
        bas--
    }
    if (g <= d) {
        for (i in bas downTo haut) res.add(m[i][g])
        g++
    }
}
return res
@d-mots
return s.lowercase().split(" ").filter { it.isNotEmpty() }.groupingBy { it }.eachCount()
@d-tous-differents
return nums.toSet().size == nums.size
@d-scrabble
val groupes = mapOf(1 to "aeilnorstu", 2 to "dgm", 3 to "bcp", 4 to "fhv", 8 to "jq", 10 to "kwxyz")
return mot.lowercase().sumOf { c -> groupes.entries.firstOrNull { c in it.value }?.key ?: 0 }
@d-mode
val compte = nums.groupingBy { it }.eachCount()
return compte.keys.minWith(compareBy({ -compte.getValue(it) }, { it }))
@d-mot-repete
val vus = mutableSetOf<String>()
for (mot in s.lowercase().split(" ")) if (mot.isNotEmpty() && !vus.add(mot)) return mot
return ""
@d-communs3
return (a.toSet() intersect b.toSet() intersect c.toSet()).sorted()
@d-diff-sym
return ((a.toSet() - b.toSet()) + (b.toSet() - a.toSet())).sorted()
@sim-ascenseur
var position = 0
var total = 0
for (e in etages) {
    total += kotlin.math.abs(e - position)
    position = e
}
return total
@sim-robot
return listOf(
    cmds.count { it == 'R' } - cmds.count { it == 'L' },
    cmds.count { it == 'U' } - cmds.count { it == 'D' })
@sim-panier
val total = prix.zip(qte).sumOf { (p, q) -> p * q }
return if (total > 100) total * 0.9 else total
@sim-stats
return listOf(notes.min(), notes.max(), notes.count { it >= 10 })
@sim-points
return resultats.sumOf { r -> when (r) { "V" -> 3; "N" -> 1; else -> 0 } as Int }
@sim-monnaie
var reste = paye - prix
val res = mutableListOf<Int>()
for (c in listOf(50, 20, 10, 5, 2, 1)) {
    while (reste >= c) {
        res.add(c)
        reste -= c
    }
}
return res
@sim-stock
return mouvements.fold(initial) { stock, m -> if (stock + m >= 0) stock + m else stock }
@sim-parking
if (minutes <= 30) return 0.0
val heures = (minutes - 30 + 59) / 60
return minOf(20, 2 * heures).toDouble()
@sim-banque
var solde = 0
for (op in operations) {
    val (sorte, texte) = op.split(" ")
    val montant = texte.toInt()
    if (sorte == "depot") solde += montant
    else if (montant <= solde) solde -= montant
}
return solde
@sim-guichets
val libre = IntArray(guichets)
for (d in durees) {
    val i = libre.indices.minBy { libre[it] }
    libre[i] += d
}
return libre.max()
@bits-actif
return (n shr k) and 1 == 1
@bits-uns
return n.countOneBits()
@bits-basculer
return n xor (1 shl k)
@kieme
return nums.sorted()[k - 1]
@dicho
var g = 0
var d = nums.size - 1
while (g <= d) {
    val m = (g + d) / 2
    when {
        nums[m] == x -> return m
        nums[m] < x -> g = m + 1
        else -> d = m - 1
    }
}
return -1
@tri-bulles
val a = nums.toMutableList()
for (i in a.indices)
    for (j in 0 until a.size - 1 - i)
        if (a[j] > a[j + 1]) a[j] = a[j + 1].also { a[j + 1] = a[j] }
return a
@tri-selection
val a = nums.toMutableList()
for (i in a.indices) {
    var m = i
    for (j in i + 1 until a.size) if (a[j] < a[m]) m = j
    a[i] = a[m].also { a[m] = a[i] }
}
return a
@tri-insertion
val a = nums.toMutableList()
for (i in 1 until a.size) {
    val x = a[i]
    var j = i - 1
    while (j >= 0 && a[j] > x) {
        a[j + 1] = a[j]
        j--
    }
    a[j + 1] = x
}
return a
@borne-inf
var g = 0
var d = nums.size
while (g < d) {
    val m = (g + d) / 2
    if (nums[m] < x) g = m + 1 else d = m
}
return g
@hanoi
val res = mutableListOf<String>()
fun h(k: Int, depuis: String, vers: String, via: String) {
    if (k == 0) return
    h(k - 1, depuis, via, vers)
    res.add(depuis + "->" + vers)
    h(k - 1, via, vers, depuis)
}
h(n, "A", "C", "B")
return res
@tri-fusion
if (nums.size <= 1) return nums
val g = triFusion(nums.take(nums.size / 2))
val d = triFusion(nums.drop(nums.size / 2))
val res = mutableListOf<Int>()
var i = 0
var j = 0
while (i < g.size && j < d.size) res.add(if (g[i] <= d[j]) g[i++] else d[j++])
return res + g.drop(i) + d.drop(j)
@tri-rapide
if (nums.size <= 1) return nums
val pivot = nums[nums.size / 2]
return triRapide(nums.filter { it < pivot }) + nums.filter { it == pivot } + triRapide(nums.filter { it > pivot })
@permutations
val res = sortedSetOf<String>()
fun gen(pref: String, reste: String) {
    if (reste.isEmpty()) res.add(pref)
    for (i in reste.indices) gen(pref + reste[i], reste.removeRange(i, i + 1))
}
gen("", s)
return res.toList()
@sous-ensembles
return nums.fold(listOf(emptyList<Int>())) { res, x -> res + res.map { it + x } }
@iles
val g = grille.map { it.toMutableList() }
fun couler(i: Int, j: Int) {
    if (g.getOrNull(i)?.getOrNull(j) != 1) return
    g[i][j] = 0
    couler(i + 1, j); couler(i - 1, j); couler(i, j + 1); couler(i, j - 1)
}
var n = 0
for (i in g.indices) for (j in g[i].indices) if (g[i][j] == 1) {
    n++
    couler(i, j)
}
return n
@bfs-grille
val arrivee = Pair(grille.size - 1, grille[0].size - 1)
if (grille[0][0] == 1 || grille[arrivee.first][arrivee.second] == 1) return -1
val dist = mutableMapOf(Pair(0, 0) to 0)
val file = ArrayDeque(listOf(Pair(0, 0)))
while (file.isNotEmpty()) {
    val p = file.removeFirst()
    if (p == arrivee) return dist.getValue(p)
    for ((di, dj) in listOf(1 to 0, -1 to 0, 0 to 1, 0 to -1)) {
        val q = Pair(p.first + di, p.second + dj)
        if (grille.getOrNull(q.first)?.getOrNull(q.second) == 0 && q !in dist) {
            dist[q] = dist.getValue(p) + 1
            file.addLast(q)
        }
    }
}
return -1
@premier-doublon
val vus = mutableSetOf<Int>()
return nums.firstOrNull { !vus.add(it) } ?: -1
@parentheses
val paires = mapOf(')' to '(', ']' to '[', '}' to '{')
val pile = ArrayDeque<Char>()
for (c in s) {
    if (c in "([{") pile.addLast(c)
    else if (c in paires && pile.removeLastOrNull() != paires[c]) return false
}
return pile.isEmpty()
@rpn
val pile = ArrayDeque<Int>()
for (t in tokens) {
    if (t in listOf("+", "-", "*", "/")) {
        val b = pile.removeLast()
        val a = pile.removeLast()
        pile.addLast(when (t) { "+" -> a + b; "-" -> a - b; "*" -> a * b; else -> a / b })
    } else pile.addLast(t.toInt())
}
return pile.last()
@josephus
val file = ArrayDeque((1..n).toList())
while (file.size > 1) {
    repeat(k - 1) { file.addLast(file.removeFirst()) }
    file.removeFirst()
}
return file.first()
@groupes-anagrammes
return mots.map { it.toList().sorted() }.toSet().size
@top-k
val f = nums.groupingBy { it }.eachCount()
return f.keys.sortedWith(compareBy({ -f.getValue(it) }, { it })).take(k)
@bfs
val adj = List(n) { mutableListOf<Int>() }
for ((a, b) in aretes) {
    adj[a].add(b)
    adj[b].add(a)
}
val vus = mutableSetOf(depart)
val file = ArrayDeque(listOf(depart))
val ordre = mutableListOf<Int>()
while (file.isNotEmpty()) {
    val x = file.removeFirst()
    ordre.add(x)
    for (y in adj[x].sorted()) if (vus.add(y)) file.addLast(y)
}
return ordre
@hauteur
fun profondeur(i: Int): Int = if (parents[i] == -1) 1 else 1 + profondeur(parents[i])
return parents.indices.maxOfOrNull { profondeur(it) } ?: 0
@chemin
val pile = ArrayDeque<String>()
for (p in chemin.split("/")) when (p) {
    "", "." -> {}
    ".." -> pile.removeLastOrNull()
    else -> pile.addLast(p)
}
return "/" + pile.joinToString("/")
@next-greater
val res = MutableList(nums.size) { -1 }
val pile = ArrayDeque<Int>()
for (i in nums.indices) {
    while (pile.isNotEmpty() && nums[pile.last()] < nums[i]) res[pile.removeLast()] = nums[i]
    pile.addLast(i)
}
return res
@composantes
val parent = IntArray(n) { it }
fun racine(x: Int): Int = if (parent[x] == x) x else racine(parent[x])
var comp = n
for ((a, b) in aretes) {
    val ra = racine(a)
    val rb = racine(b)
    if (ra != rb) {
        parent[ra] = rb
        comp--
    }
}
return comp
@escaliers
var a = 1L
var b = 1L
repeat(n) {
    val t = a + b
    a = b
    b = t
}
return a
@chemins
val dp = LongArray(colonnes) { 1L }
for (i in 1 until lignes) for (j in 1 until colonnes) dp[j] += dp[j - 1]
return dp.last()
@voleur
var avant = 0
var cur = 0
for (x in nums) {
    val t = maxOf(cur, avant + x)
    avant = cur
    cur = t
}
return cur
@monnaie
val infini = montant + 1
val dp = IntArray(montant + 1) { if (it == 0) 0 else infini }
for (m in 1..montant) for (p in pieces) if (p <= m) dp[m] = minOf(dp[m], dp[m - p] + 1)
return if (dp[montant] == infini) -1 else dp[montant]
@lcs
val dp = Array(a.length + 1) { IntArray(b.length + 1) }
for (i in 1..a.length) for (j in 1..b.length)
    dp[i][j] = if (a[i - 1] == b[j - 1]) dp[i - 1][j - 1] + 1 else maxOf(dp[i - 1][j], dp[i][j - 1])
return dp[a.length][b.length]
@sac
val dp = IntArray(capacite + 1)
for ((p, v) in poids.zip(valeurs)) for (c in capacite downTo p) dp[c] = maxOf(dp[c], dp[c - p] + v)
return dp[capacite]
@lis
val dp = IntArray(nums.size) { 1 }
for (i in nums.indices) for (j in 0 until i) if (nums[j] < nums[i]) dp[i] = maxOf(dp[i], dp[j] + 1)
return dp.maxOrNull() ?: 0
@levenshtein
val dp = Array(a.length + 1) { i -> IntArray(b.length + 1) { j -> if (i == 0) j else if (j == 0) i else 0 } }
for (i in 1..a.length) for (j in 1..b.length) {
    val cout = if (a[i - 1] == b[j - 1]) 0 else 1
    dp[i][j] = minOf(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cout)
}
return dp[a.length][b.length]
`);
