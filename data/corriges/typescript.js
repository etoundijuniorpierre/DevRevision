/* Corrigés TypeScript, là où le corps JavaScript ne passe pas le mode strict : les types y sont écrits. */
RD.corriges('ts', String.raw`
@c-chifoumi
if (a === b) return 0;
const bat: Record<string, string> = { pierre: "ciseaux", ciseaux: "feuille", feuille: "pierre" };
return bat[a] === b ? 1 : -1;
@f-duree
const deux = (x: number): string => String(x).padStart(2, "0");
return deux(Math.floor(s / 3600)) + ":" + deux(Math.floor((s % 3600) / 60)) + ":" + deux(s % 60);
@f-somme-rec
const depuis = (i: number): number => (i === nums.length ? 0 : nums[i] + depuis(i + 1));
return depuis(0);
@m-amis
const sd = (n: number): number => {
  let s = 0;
  for (let d = 1; d < n; d++) if (n % d === 0) s += d;
  return s;
};
return a !== b && sd(a) === b && sd(b) === a;
@m-romain
const table: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
let res = "";
for (const [valeur, symbole] of table) {
  while (n >= valeur) { res += symbole; n -= valeur; }
}
return res;
@m-depuis-romain
const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
let total = 0;
for (let i = 0; i < s.length; i++) {
  const x = v[s[i]], suivant = v[s[i + 1]] ?? 0;
  total += x < suivant ? -x : x;
}
return total;
@m-pgcd-liste
const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
return nums.reduce((g, x) => pgcd(g, x), 0);
@anagramme
const f = (x: string): string => [...x.replace(/ /g, "").toLowerCase()].sort().join("");
return f(a) === f(b);
@unique
const cnt: Record<string, number> = {};
for (const c of s) cnt[c] = (cnt[c] ?? 0) + 1;
for (let i = 0; i < s.length; i++) if (cnt[s[i]] === 1) return i;
return -1;
@frequences
const f: Record<string, number> = {};
for (const c of s.toLowerCase()) if (c >= "a" && c <= "z") f[c] = (f[c] ?? 0) + 1;
return f;
@majoritaire
let cand = nums[0], n = 0;
for (const x of nums) {
  if (n === 0) cand = x;
  n += x === cand ? 1 : -1;
}
return cand;
@d-mots
const compte: Record<string, number> = {};
for (const mot of s.toLowerCase().split(" ")) {
  if (mot) compte[mot] = (compte[mot] ?? 0) + 1;
}
return compte;
@d-scrabble
const groupes: [number, string][] = [[1, "aeilnorstu"], [2, "dgm"], [3, "bcp"], [4, "fhv"], [8, "jq"], [10, "kwxyz"]];
const points = new Map<string, number>();
for (const [p, lettres] of groupes) for (const l of lettres) points.set(l, p);
let total = 0;
for (const c of mot.toLowerCase()) total += points.get(c) ?? 0;
return total;
@sim-points
const points: Record<string, number> = { V: 3, N: 1, D: 0 };
return resultats.reduce((s, r) => s + points[r], 0);
@hanoi
const res: string[] = [];
const h = (k: number, depuis: string, vers: string, via: string): void => {
  if (k === 0) return;
  h(k - 1, depuis, via, vers);
  res.push(depuis + "->" + vers);
  h(k - 1, via, vers, depuis);
};
h(n, "A", "C", "B");
return res;
@permutations
const res = new Set<string>();
const gen = (pref: string, reste: string): void => {
  if (!reste) res.add(pref);
  for (let i = 0; i < reste.length; i++) gen(pref + reste[i], reste.slice(0, i) + reste.slice(i + 1));
};
gen("", s);
return [...res].sort();
@sous-ensembles
let res: number[][] = [[]];
for (const x of nums) res = res.concat(res.map((s) => [...s, x]));
return res;
@iles
const g = grille.map((r) => [...r]);
const couler = (i: number, j: number): void => {
  if (i < 0 || j < 0 || i >= g.length || j >= g[0].length || g[i][j] !== 1) return;
  g[i][j] = 0;
  couler(i + 1, j); couler(i - 1, j); couler(i, j + 1); couler(i, j - 1);
};
let n = 0;
for (let i = 0; i < g.length; i++)
  for (let j = 0; j < g[0].length; j++)
    if (g[i][j] === 1) { n++; couler(i, j); }
return n;
@parentheses
const paires: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
const pile: string[] = [];
for (const c of s) {
  if ("([{".includes(c)) pile.push(c);
  else if (c in paires && pile.pop() !== paires[c]) return false;
}
return pile.length === 0;
@rpn
const pile: number[] = [];
for (const t of tokens) {
  if (["+", "-", "*", "/"].includes(t)) {
    const b = pile.pop()!, a = pile.pop()!; // « ! » : l'expression est bien formée, la pile n'est pas vide
    pile.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b));
  } else pile.push(Number(t));
}
return pile[pile.length - 1];
@bfs
const adj: number[][] = Array.from({ length: n }, () => []);
for (const [a, b] of aretes) { adj[a].push(b); adj[b].push(a); }
const vus: boolean[] = new Array(n).fill(false);
vus[depart] = true;
const file = [depart];
for (let k = 0; k < file.length; k++) {
  for (const y of adj[file[k]].sort((a, b) => a - b)) {
    if (!vus[y]) { vus[y] = true; file.push(y); }
  }
}
return file;
@next-greater
const res: number[] = new Array(nums.length).fill(-1);
const pile: number[] = [];
nums.forEach((x, i) => {
  while (pile.length && nums[pile[pile.length - 1]] < x) res[pile.pop()!] = x;
  pile.push(i);
});
return res;
@composantes
const parent = Array.from({ length: n }, (_, i) => i);
const racine = (x: number): number => { while (parent[x] !== x) x = parent[x]; return x; };
let comp = n;
for (const [a, b] of aretes) {
  const ra = racine(a), rb = racine(b);
  if (ra !== rb) { parent[ra] = rb; comp--; }
}
return comp;
`);
