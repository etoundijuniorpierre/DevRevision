/* Angular : signaux, services, RxJS, formulaires, routage, gabarits, architecture. */
(function () {
  const R = String.raw;
  const { q, t, ck } = RD.dsl;
  const CORE = (n) => `import { ${n} } from '@angular/core';\n`;
  const RX = (a, b) => (a ? `import { ${a} } from 'rxjs';\n` : '') + (b ? `import { ${b} } from 'rxjs/operators';\n` : '');
  const RXP = "const rx = require('rxjs');\n";
  /** Collecte tout ce qu'émet un flux terminé. */
  const TOUT = RXP + 'const tout = (f: any) => { const l: any[] = []; f.subscribe({ next: (v: any) => l.push(v), error: (e: any) => l.push("ERREUR " + (e.message || e)) }); return l; };\n';
  const ng = (group, id, lvl, title, desc, tete, vide, sol, checks, explain) => ck(id, lvl, title, 'angular', desc, `${tete}\n${vide.replace(/^\n/, '')}\n`, `${tete}\n${sol.replace(/^\n/, '')}\n`, checks, explain, { group });
  const SIG = 'Signaux', SER = 'Services et HTTP', FLU = 'RxJS', FOR = 'Formulaires', ROU = 'Routage', PIP = 'Pipes', GAB = { group: 'Gabarits et outils' };

  RD.extend('angular', [
    // ===== Pipes
    ng(PIP, 'pipe-duree', 1, 'Pipe durée', '`transform(secondes)` renvoie `h:mm:ss` au-delà d\'une heure, sinon `m:ss`. `75` → `1:15`, `3661` → `1:01:01`.', CORE('Pipe, PipeTransform'), R`
@Pipe({ name: 'duree' })
export class DureePipe implements PipeTransform {
  transform(secondes: number): string {
    return '';
  }
}`, R`
@Pipe({ name: 'duree' })
export class DureePipe implements PipeTransform {
  transform(secondes: number): string {
    const p = (n: number) => String(n).padStart(2, '0');
    const h = Math.floor(secondes / 3600), m = Math.floor(secondes / 60) % 60, s = secondes % 60;
    return h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
  }
}`, [['new DureePipe().transform(75)', '1:15'], ['new DureePipe().transform(3661)', '1:01:01'], ['new DureePipe().transform(5)', '0:05'], ['new DureePipe().transform(7200)', '2:00:00']], 'Dans le gabarit : `{{ film.duree | duree }}`. Un pipe pur n\'est rappelé que si sa valeur d\'entrée change.'),
    ng(PIP, 'pipe-depuis', 2, 'Pipe « il y a »', '`transform(minutes)` : moins de 1 → `à l\'instant`, moins de 60 → `il y a N min`, moins de 1440 → `il y a N h`, sinon `il y a N j`.', CORE('Pipe, PipeTransform'), R`
@Pipe({ name: 'depuis' })
export class DepuisPipe implements PipeTransform {
  transform(minutes: number): string {
    return '';
  }
}`, R`
@Pipe({ name: 'depuis' })
export class DepuisPipe implements PipeTransform {
  transform(minutes: number): string {
    if (minutes < 1) return "à l'instant";
    if (minutes < 60) return 'il y a ' + Math.floor(minutes) + ' min';
    if (minutes < 1440) return 'il y a ' + Math.floor(minutes / 60) + ' h';
    return 'il y a ' + Math.floor(minutes / 1440) + ' j';
  }
}`, [['new DepuisPipe().transform(0)', "à l'instant"], ['new DepuisPipe().transform(59)', 'il y a 59 min'], ['new DepuisPipe().transform(150)', 'il y a 2 h'], ['new DepuisPipe().transform(3000)', 'il y a 2 j']], 'Le texte ne se met pas à jour seul avec le temps qui passe : il faut que l\'entrée change.'),
    ng(PIP, 'pipe-surligner', 3, 'Pipe découper pour surligner', '`transform(texte, mot)` renvoie des morceaux `{ t, fort }` : `fort` est vrai pour la partie égale à `mot` (première occurrence, casse ignorée). Les morceaux vides sont retirés.', CORE('Pipe, PipeTransform'), R`
@Pipe({ name: 'morceaux' })
export class MorceauxPipe implements PipeTransform {
  transform(texte: string, mot: string): { t: string; fort: boolean }[] {
    return [];
  }
}`, R`
@Pipe({ name: 'morceaux' })
export class MorceauxPipe implements PipeTransform {
  transform(texte: string, mot: string): { t: string; fort: boolean }[] {
    const i = mot ? texte.toLowerCase().indexOf(mot.toLowerCase()) : -1;
    if (i < 0) return texte ? [{ t: texte, fort: false }] : [];
    const j = i + mot.length;
    return [
      { t: texte.slice(0, i), fort: false },
      { t: texte.slice(i, j), fort: true },
      { t: texte.slice(j), fort: false },
    ].filter((m) => m.t);
  }
}`, [["new MorceauxPipe().transform('Bonjour Awa', 'awa')", [{ t: 'Bonjour ', fort: false }, { t: 'Awa', fort: true }]], ["new MorceauxPipe().transform('abc', '')", [{ t: 'abc', fort: false }]], ["new MorceauxPipe().transform('abc', 'z')", [{ t: 'abc', fort: false }]]], 'Avec `@for` et `<mark>`, on surligne sans `innerHTML`, donc sans risque d\'injection.'),

    // ===== Signaux
    ng(SIG, 'sig-panier', 2, 'Un total calculé', '`Panier` : signal `lignes` (`{ prix, qte }[]`), `total` calculé (somme des prix × quantités) et `livraison` calculée (0 dès 50, sinon 5).', CORE('signal, computed'), R`
export class Panier {
  lignes = signal<{ prix: number; qte: number }[]>([]);
  total = computed(() => 0);
  livraison = computed(() => 0);
}`, R`
export class Panier {
  lignes = signal<{ prix: number; qte: number }[]>([]);
  total = computed(() => this.lignes().reduce((s, l) => s + l.prix * l.qte, 0));
  livraison = computed(() => (this.total() >= 50 ? 0 : 5));
}`, [['[p.total(), p.livraison()]', [0, 5], { p: 'const p = new Panier();' }], ['[p.total(), p.livraison()]', [60, 0], { p: 'const p = new Panier(); p.lignes.set([{ prix: 10, qte: 2 }, { prix: 40, qte: 1 }]);' }]], 'Un `computed` peut dépendre d\'un autre. Il est **paresseux** : calculé seulement si quelqu\'un le lit, puis gardé en mémoire.'),
    ng(SIG, 'sig-maj', 2, 'Modifier un élément', '`Taches` : signal `liste` (`{ id, fait }[]`). `basculer(id)` inverse `fait` **sans** modifier l\'ancien tableau ; `restantes` calcule le nombre de tâches à faire.', CORE('signal, computed'), R`
export class Taches {
  liste = signal([{ id: 1, fait: false }, { id: 2, fait: true }]);
  restantes = computed(() => 0);
  basculer(id: number) {}
}`, R`
export class Taches {
  liste = signal([{ id: 1, fait: false }, { id: 2, fait: true }]);
  restantes = computed(() => this.liste().filter((x) => !x.fait).length);
  basculer(id: number) {
    this.liste.update((l) => l.map((x) => (x.id === id ? { ...x, fait: !x.fait } : x)));
  }
}`, [['[t.restantes(), (t.basculer(1), t.restantes())]', [1, 0], { p: 'const t = new Taches();' }], ['[avant[0].fait, t.liste() !== avant]', [false, true], { p: 'const t = new Taches(); const avant = t.liste(); t.basculer(1);', label: 'nouveau tableau' }]], 'Un signal compare avec `Object.is` : modifier l\'objet sur place ne prévient personne.'),
    ng(SIG, 'sig-lecture', 2, 'Exposer en lecture seule', '`CompteStore` garde un signal **privé** `_solde`. Exposez `solde` en lecture seule, et `deposer(m)` qui ignore les montants négatifs ou nuls.', CORE('signal, computed, Injectable'), R`
@Injectable({ providedIn: 'root' })
export class CompteStore {
  private _solde = signal(0);
  solde: any = this._solde;
  deposer(m: number) {}
}`, R`
@Injectable({ providedIn: 'root' })
export class CompteStore {
  private _solde = signal(0);
  solde: any = computed(() => this._solde());
  deposer(m: number) {
    if (m > 0) this._solde.update((s) => s + m);
  }
}`, [['(c.deposer(20), c.deposer(-5), c.solde())', 20, { p: 'const c = new CompteStore();' }], ['typeof c.solde.set', 'undefined', { p: 'const c = new CompteStore();', label: 'pas de `set` à l\'extérieur' }]], 'Un seul endroit modifie l\'état : facile à relire et à déboguer. Angular fournit aussi `_solde.asReadonly()`.'),
    ng(SIG, 'sig-filtre', 3, 'Filtre, tri et page', '`Table` a les signaux `lignes` (nombres), `min` et `page` (1 au départ), et `taille = 2`. `visibles` calcule : valeurs ≥ `min`, triées, puis la page demandée. `filtrer(m)` change `min` **et** revient à la page 1.', CORE('signal, computed'), R`
export class Table {
  taille = 2;
  lignes = signal([5, 1, 4, 2, 3]);
  min = signal(0);
  page = signal(1);
  visibles = computed<number[]>(() => []);
  filtrer(m: number) {}
}`, R`
export class Table {
  taille = 2;
  lignes = signal([5, 1, 4, 2, 3]);
  min = signal(0);
  page = signal(1);
  visibles = computed<number[]>(() => {
    const d = (this.page() - 1) * this.taille;
    return this.lignes().filter((x) => x >= this.min()).sort((a, b) => a - b).slice(d, d + this.taille);
  });
  filtrer(m: number) {
    this.min.set(m);
    this.page.set(1);
  }
}`, [['(t.page.set(2), t.visibles())', [3, 4], { p: 'const t = new Table();' }], ['(t.page.set(3), t.filtrer(4), t.visibles())', [4, 5], { p: 'const t = new Table();' }], ['(t.visibles(), t.lignes())', [5, 1, 4, 2, 3], { p: 'const t = new Table();', label: 'données d\'origine intactes' }]], 'Oublier de revenir à la page 1 après un filtre : le bug classique du tableau « vide ».'),
    ng(SIG, 'sig-historique', 3, 'Annuler avec un signal', '`Editeur` : `texte` calculé (dernière version, `\'\'` au départ), `ecrire(t)`, `annuler()`, et `peutAnnuler` calculé.', CORE('signal, computed'), R`
export class Editeur {
  private versions = signal<string[]>(['']);
  texte = computed(() => '');
  peutAnnuler = computed(() => false);
  ecrire(t: string) {}
  annuler() {}
}`, R`
export class Editeur {
  private versions = signal<string[]>(['']);
  texte = computed(() => this.versions()[this.versions().length - 1]);
  peutAnnuler = computed(() => this.versions().length > 1);
  ecrire(t: string) { this.versions.update((v) => [...v, t]); }
  annuler() { if (this.peutAnnuler()) this.versions.update((v) => v.slice(0, -1)); }
}`, [["(e.ecrire('a'), e.ecrire('ab'), e.annuler(), e.texte())", 'a', { p: 'const e = new Editeur();' }], ['(e.annuler(), e.annuler(), [e.texte(), e.peutAnnuler()])', ['', false], { p: 'const e = new Editeur();' }]], 'Tout se déduit d\'une seule source : la liste des versions.'),

    // ===== Services
    ng(SER, 'srv-cache', 2, 'Ne charger qu\'une fois', '`PaysService.lister()` renvoie un flux. L\'appel `http.get(\'/pays\')` ne doit partir qu\'**une** fois, même avec trois abonnés : utilisez `shareReplay(1)`.', CORE('Injectable') + RX('Observable', 'shareReplay'), R`
@Injectable({ providedIn: 'root' })
export class PaysService {
  constructor(private http: { get(url: string): Observable<string[]> }) {}
  lister(): Observable<string[]> {
    return this.http.get('/pays');
  }
}`, R`
@Injectable({ providedIn: 'root' })
export class PaysService {
  private pays$?: Observable<string[]>;
  constructor(private http: { get(url: string): Observable<string[]> }) {}
  lister(): Observable<string[]> {
    this.pays$ ??= this.http.get('/pays').pipe(shareReplay(1));
    return this.pays$;
  }
}`, [['(s.lister().subscribe(), s.lister().subscribe(), s.lister().subscribe(), n)', 1, { p: RXP + "let n = 0; const s = new PaysService({ get: () => rx.defer(() => { n++; return rx.of(['CM']); }) } as any);" }], ['r', ['CM'], { p: RXP + "let r: any; const s = new PaysService({ get: () => rx.of(['CM']) } as any); s.lister().subscribe(); s.lister().subscribe((v: any) => r = v);" }]], 'Un flux HTTP est **froid** : chaque abonnement renvoie la requête. `shareReplay` partage et rejoue la dernière valeur.'),
    ng(SER, 'srv-erreur', 2, 'Traduire les erreurs', '`message(status)` renvoie un texte pour l\'utilisateur : `0` → `Connexion impossible`, `401` → `Reconnectez-vous`, `404` → `Introuvable`, 500 et plus → `Service indisponible`, sinon `Erreur inattendue`.', CORE('Injectable'), R`
@Injectable({ providedIn: 'root' })
export class ErreurService {
  message(status: number): string {
    return '';
  }
}`, R`
@Injectable({ providedIn: 'root' })
export class ErreurService {
  message(status: number): string {
    if (status >= 500) return 'Service indisponible';
    return ({ 0: 'Connexion impossible', 401: 'Reconnectez-vous', 404: 'Introuvable' } as Record<number, string>)[status] ?? 'Erreur inattendue';
  }
}`, [['[0, 401, 404, 503, 418].map((s) => new ErreurService().message(s))', ['Connexion impossible', 'Reconnectez-vous', 'Introuvable', 'Service indisponible', 'Erreur inattendue']]], '`status` vaut 0 quand la requête n\'a pas abouti : serveur éteint, CORS refusé, pas de réseau.'),
    ng(SER, 'srv-crud', 3, 'Une liste synchronisée', '`NotesStore` : `notes$` (liste courante), `charger()` (GET `/notes`), `ajouter(texte)` (POST `/notes`, puis ajoute la note **renvoyée**), `supprimer(id)` (DELETE `/notes/<id>`, puis la retire).', CORE('Injectable') + RX('BehaviorSubject, Observable'), R`
interface Note { id: number; texte: string }

@Injectable({ providedIn: 'root' })
export class NotesStore {
  private etat = new BehaviorSubject<Note[]>([]);
  notes$ = this.etat.asObservable();
  constructor(private http: any) {}
  charger() {}
  ajouter(texte: string) {}
  supprimer(id: number) {}
}`, R`
interface Note { id: number; texte: string }

@Injectable({ providedIn: 'root' })
export class NotesStore {
  private etat = new BehaviorSubject<Note[]>([]);
  notes$ = this.etat.asObservable();
  constructor(private http: any) {}
  charger() {
    this.http.get('/notes').subscribe((l: Note[]) => this.etat.next(l));
  }
  ajouter(texte: string) {
    this.http.post('/notes', { texte }).subscribe((n: Note) => this.etat.next([...this.etat.value, n]));
  }
  supprimer(id: number) {
    this.http.delete('/notes/' + id).subscribe(() => this.etat.next(this.etat.value.filter((n) => n.id !== id)));
  }
}`, [['(s.charger(), s.ajouter("b"), vu)', [{ id: 1, texte: 'a' }, { id: 2, texte: 'b' }], { p: RXP + 'const http = { get: () => rx.of([{ id: 1, texte: "a" }]), post: (u: string, c: any) => rx.of({ id: 2, ...c }), delete: (u: string) => { url = u; return rx.of(null); } };\nlet url = ""; const s = new NotesStore(http); let vu: any; s.notes$.subscribe((v: any) => vu = v);' }], ['(s.charger(), s.supprimer(1), [vu, url])', [[], '/notes/1'], { p: RXP + 'const http = { get: () => rx.of([{ id: 1, texte: "a" }]), delete: (u: string) => { url = u; return rx.of(null); } };\nlet url = ""; const s = new NotesStore(http); let vu: any; s.notes$.subscribe((v: any) => vu = v);' }]], 'On ajoute la note **renvoyée par le serveur**, car elle contient l\'identifiant.'),
    ng(SER, 'srv-optimiste', 3, 'Mise à jour optimiste', '`aimer()` augmente `likes` **immédiatement**, puis envoie la requête. Si elle échoue, l\'ancienne valeur revient.', CORE('signal') + RX('Observable'), R`
export class Article {
  likes = signal(10);
  constructor(private envoyer: () => Observable<unknown>) {}
  aimer() {}
}`, R`
export class Article {
  likes = signal(10);
  constructor(private envoyer: () => Observable<unknown>) {}
  aimer() {
    const avant = this.likes();
    this.likes.set(avant + 1);
    this.envoyer().subscribe({ error: () => this.likes.set(avant) });
  }
}`, [['(a.aimer(), a.likes())', 11, { p: RXP + 'const a = new Article(() => rx.NEVER);', label: 'visible tout de suite' }], ['(a.aimer(), a.likes())', 10, { p: RXP + 'const a = new Article(() => rx.throwError(() => new Error("503")));', label: 'annulé en cas d\'échec' }]], 'L\'interface paraît instantanée. À réserver aux actions sans gravité : pas pour un paiement.'),

    // ===== RxJS
    ng(FLU, 'rx-distinct', 1, 'Ignorer les répétitions', '`sansRepetition(source$)` retire les valeurs égales à la **précédente**.', RX('Observable', 'distinctUntilChanged'), R`
export function sansRepetition(source$: Observable<number>): Observable<number> {
  return source$;
}`, R`
export function sansRepetition(source$: Observable<number>): Observable<number> {
  return source$.pipe(distinctUntilChanged());
}`, [['tout(sansRepetition(rx.of(1, 1, 2, 2, 1)))', [1, 2, 1], { p: TOUT }]], '`distinct()` retirerait toutes les valeurs déjà vues, en les gardant toutes en mémoire.'),
    ng(FLU, 'rx-tap', 2, 'Observer sans modifier', '`journaliser(source$, journal)` ajoute chaque valeur au tableau `journal`, et laisse passer le flux **tel quel**.', RX('Observable', 'tap'), R`
export function journaliser<T>(source$: Observable<T>, journal: T[]): Observable<T> {
  return source$;
}`, R`
export function journaliser<T>(source$: Observable<T>, journal: T[]): Observable<T> {
  return source$.pipe(tap((v) => { journal.push(v); }));
}`, [['[tout(journaliser(rx.of(1, 2), j)), j]', [[1, 2], [1, 2]], { p: TOUT + 'const j: number[] = [];' }], ['j', [], { p: TOUT + 'const j: number[] = []; journaliser(rx.of(1, 2), j);', label: 'rien sans abonnement' }]], '`tap` est l\'endroit des effets de bord : journal, indicateur de chargement. Sans abonné, rien ne s\'exécute.'),
    ng(FLU, 'rx-reduce', 1, 'Un seul résultat à la fin', '`somme(source$)` émet **une** fois la somme, quand le flux se termine.', RX('Observable', 'reduce'), R`
export function somme(source$: Observable<number>): Observable<number> {
  return source$;
}`, R`
export function somme(source$: Observable<number>): Observable<number> {
  return source$.pipe(reduce((a, b) => a + b, 0));
}`, [['tout(somme(rx.of(1, 2, 3)))', [6], { p: TOUT }], ['tout(somme(rx.EMPTY))', [0], { p: TOUT }]], '`scan` émet chaque étape, `reduce` seulement la dernière. Sur un flux qui ne finit jamais, `reduce` n\'émet rien.'),
    ng(FLU, 'rx-fork', 2, 'Attendre plusieurs requêtes', '`profil(user$, commandes$)` émet `{ nom, nb }` quand les **deux** requêtes sont terminées.', RX('Observable, forkJoin', 'map'), R`
export function profil(user$: Observable<{ nom: string }>, commandes$: Observable<unknown[]>): Observable<{ nom: string; nb: number }> {
  return new Observable();
}`, R`
export function profil(user$: Observable<{ nom: string }>, commandes$: Observable<unknown[]>): Observable<{ nom: string; nb: number }> {
  return forkJoin({ u: user$, c: commandes$ }).pipe(map(({ u, c }) => ({ nom: u.nom, nb: c.length })));
}`, [["tout(profil(rx.of({ nom: 'Awa' }), rx.of([1, 2])))", [{ nom: 'Awa', nb: 2 }], { p: TOUT }], ["tout(profil(rx.of({ nom: 'Awa' }), rx.throwError(() => new Error('500'))))", ['ERREUR 500'], { p: TOUT }]], 'L\'équivalent de `Promise.all`. Si une source échoue, tout échoue : ajoutez un `catchError` sur celles qui sont facultatives.'),
    ng(FLU, 'rx-concat', 3, 'L\'un après l\'autre', '`envoyerTous(fichiers$, envoyer)` envoie les fichiers dans l\'ordre, en attendant la fin de chaque envoi avant le suivant.', RX('Observable', 'concatMap'), R`
export function envoyerTous(fichiers$: Observable<string>, envoyer: (f: string) => Observable<string>): Observable<string> {
  return new Observable();
}`, R`
export function envoyerTous(fichiers$: Observable<string>, envoyer: (f: string) => Observable<string>): Observable<string> {
  return fichiers$.pipe(concatMap((f) => envoyer(f)));
}`, [['r', ['a', 'b'], { p: RXP + "const r: string[] = [];\nawait new Promise<void>((ok) => envoyerTous(rx.of('a', 'b'), (f) => rx.timer(f === 'a' ? 30 : 1).pipe(rx.map(() => f))).subscribe({ next: (v) => r.push(v), complete: () => ok() }));" }], ['max', 1, { p: RXP + "let n = 0, max = 0;\nawait new Promise<void>((ok) => envoyerTous(rx.of('a', 'b', 'c'), () => rx.defer(() => { n++; max = Math.max(max, n); return rx.timer(5).pipe(rx.map(() => { n--; return 'x'; })); })).subscribe({ complete: () => ok() }));", label: 'un seul envoi à la fois' }]], '`switchMap` annule le précédent (recherche), `concatMap` attend (ordre), `mergeMap` lance tout (vitesse), `exhaustMap` ignore les nouveaux (double clic).'),
    ng(FLU, 'rx-exhaust', 3, 'Le double clic', '`connexions(clics$, appel)` lance `appel()` à chaque clic, mais **ignore** les clics tant que l\'appel en cours n\'est pas fini.', RX('Observable', 'exhaustMap'), R`
export function connexions(clics$: Observable<unknown>, appel: () => Observable<string>): Observable<string> {
  return new Observable();
}`, R`
export function connexions(clics$: Observable<unknown>, appel: () => Observable<string>): Observable<string> {
  return clics$.pipe(exhaustMap(() => appel()));
}`, [['n', 1, { p: RXP + "let n = 0; const c = new rx.Subject<number>();\nconnexions(c, () => rx.defer(() => { n++; return rx.timer(20).pipe(rx.map(() => 'ok')); })).subscribe();\nc.next(1); c.next(2); c.next(3);" }], ['n', 2, { p: RXP + "let n = 0; const c = new rx.Subject<number>();\nconnexions(c, () => rx.defer(() => { n++; return rx.timer(5).pipe(rx.map(() => 'ok')); })).subscribe();\nc.next(1); await new Promise((r) => setTimeout(r, 40)); c.next(2);" }]], 'La solution propre au formulaire envoyé deux fois. Désactivez aussi le bouton.'),
    ng(FLU, 'rx-debounce', 2, 'Attendre une pause', '`recherche(saisie$, ms)` : retire les espaces autour, attend une pause de `ms`, ignore les répétitions et les textes de moins de 2 caractères.', RX('Observable', 'debounceTime, distinctUntilChanged, filter, map'), R`
export function recherche(saisie$: Observable<string>, ms: number): Observable<string> {
  return saisie$;
}`, R`
export function recherche(saisie$: Observable<string>, ms: number): Observable<string> {
  return saisie$.pipe(map((s) => s.trim()), debounceTime(ms), filter((s) => s.length >= 2), distinctUntilChanged());
}`, [['r', ['abc'], { p: RXP + "const r: string[] = []; const s = new rx.Subject<string>(); recherche(s, 15).subscribe((v) => r.push(v));\ns.next('a'); s.next('ab'); s.next(' abc ');\nawait new Promise((k) => setTimeout(k, 60));" }], ['r', ['ab'], { p: RXP + "const r: string[] = []; const s = new rx.Subject<string>(); recherche(s, 10).subscribe((v) => r.push(v));\ns.next('ab'); await new Promise((k) => setTimeout(k, 50)); s.next('ab '); await new Promise((k) => setTimeout(k, 50)); s.next('x'); await new Promise((k) => setTimeout(k, 50));" }]], 'Suivi d\'un `switchMap`, c\'est la recherche en direct de tous les sites.'),
    ng(FLU, 'rx-until', 2, 'Se désabonner proprement', '`jusqua(source$, fin$)` laisse passer les valeurs jusqu\'à ce que `fin$` émette, puis **termine** le flux.', RX('Observable', 'takeUntil'), R`
export function jusqua<T>(source$: Observable<T>, fin$: Observable<unknown>): Observable<T> {
  return source$;
}`, R`
export function jusqua<T>(source$: Observable<T>, fin$: Observable<unknown>): Observable<T> {
  return source$.pipe(takeUntil(fin$));
}`, [['r', [1, 'fini'], { p: RXP + "const r: any[] = []; const s = new rx.Subject<number>(), f = new rx.Subject<void>();\njusqua(s, f).subscribe({ next: (v) => r.push(v), complete: () => r.push('fini') });\ns.next(1); f.next(); s.next(2);" }]], 'Depuis Angular 16, `takeUntilDestroyed()` fait cela automatiquement à la destruction du composant.'),
    ng(FLU, 'rx-debut', 1, 'Une valeur avant la réponse', '`avecChargement(donnees$)` émet d\'abord `\'chargement\'`, puis les données.', RX('Observable', 'startWith'), R`
export function avecChargement(donnees$: Observable<string>): Observable<string> {
  return donnees$;
}`, R`
export function avecChargement(donnees$: Observable<string>): Observable<string> {
  return donnees$.pipe(startWith('chargement'));
}`, [["tout(avecChargement(rx.of('ok')))", ['chargement', 'ok'], { p: TOUT }], ['tout(avecChargement(rx.NEVER))', ['chargement'], { p: TOUT }]], 'Le gabarit a toujours quelque chose à afficher.'),
    ng(FLU, 'rx-etat', 3, 'Chargement, données ou erreur', '`etat(source$)` émet `{ statut: \'chargement\' }`, puis `{ statut: \'ok\', data }` ou `{ statut: \'erreur\', message }`. Le flux ne doit jamais échouer.', RX('Observable, of', 'map, startWith, catchError'), R`
export function etat<T>(source$: Observable<T>): Observable<any> {
  return source$;
}`, R`
export function etat<T>(source$: Observable<T>): Observable<any> {
  return source$.pipe(
    map((data) => ({ statut: 'ok', data }) as any),
    startWith({ statut: 'chargement' }),
    catchError((e) => of({ statut: 'erreur', message: e.message })),
  );
}`, [['tout(etat(rx.of(1)))', [{ statut: 'chargement' }, { statut: 'ok', data: 1 }], { p: TOUT }], ["tout(etat(rx.throwError(() => new Error('404'))))", [{ statut: 'chargement' }, { statut: 'erreur', message: '404' }], { p: TOUT }]], 'Un seul objet décrit l\'écran : impossible d\'afficher à la fois l\'erreur et les données.'),
    ng(FLU, 'rx-partage', 3, 'Chaud ou froid', '`compter(source$)` renvoie un flux **partagé** : l\'abonnement à `source$` ne se fait qu\'une fois, tant qu\'il reste des abonnés.', RX('Observable', 'share'), R`
export function compter<T>(source$: Observable<T>): Observable<T> {
  return source$;
}`, R`
export function compter<T>(source$: Observable<T>): Observable<T> {
  return source$.pipe(share());
}`, [['n', 1, { p: RXP + 'let n = 0; const s = new rx.Subject<number>(); const f = compter(rx.defer(() => { n++; return s; })); f.subscribe(); f.subscribe();' }]], 'Sans partage, deux `| async` sur le même flux HTTP font deux requêtes.'),

    // ===== Formulaires
    ng(FOR, 'val-interdit', 1, 'Validateur : mots interdits', 'Écrivez `motsInterdits(mots)` : fabrique un validateur qui renvoie `{ interdit: mot }` pour le premier mot trouvé (casse ignorée), sinon `null`.', '', R`
export function motsInterdits(mots: string[]) {
  return (c: { value: string }) => null as null | { interdit: string };
}`, R`
export function motsInterdits(mots: string[]) {
  return (c: { value: string }) => {
    const v = (c.value || '').toLowerCase();
    const trouve = mots.find((m) => v.includes(m));
    return trouve ? { interdit: trouve } : null;
  };
}`, [["motsInterdits(['admin', 'root'])({ value: 'SuperAdmin' })", { interdit: 'admin' }], ["motsInterdits(['admin'])({ value: 'awa' })", null], ["motsInterdits(['admin'])({ value: '' })", null]], '`null` signifie « valide ». L\'objet renvoyé sert à choisir le message dans le gabarit.'),
    ng(FOR, 'val-dates', 2, 'Validateur : dates cohérentes', '`periodeValide(groupe)` lit `groupe.value.debut` et `fin` (`AAAA-MM-JJ`) : `{ ordre: true }` si la fin précède le début ; `null` si c\'est correct ou si un champ est vide.', '', R`
export function periodeValide(groupe: { value: { debut: string; fin: string } }) {
  return null as null | { ordre: true };
}`, R`
export function periodeValide(groupe: { value: { debut: string; fin: string } }) {
  const { debut, fin } = groupe.value;
  return debut && fin && fin < debut ? { ordre: true } : null;
}`, [["periodeValide({ value: { debut: '2026-05-02', fin: '2026-05-01' } })", { ordre: true }], ["periodeValide({ value: { debut: '2026-05-02', fin: '' } })", null], ["periodeValide({ value: { debut: '2026-05-02', fin: '2026-05-02' } })", null]], 'Les dates ISO se comparent comme du texte. Un champ vide est l\'affaire de `Validators.required`, pas de ce validateur.'),
    ng(FOR, 'val-async', 3, 'Validateur asynchrone', '`emailLibre(existe)` renvoie un validateur qui émet `{ pris: true }` si `existe(email)` émet vrai, sinon `null`. Un champ vide émet `null` **sans** appeler le serveur.', RX('Observable, of', 'map'), R`
export function emailLibre(existe: (e: string) => Observable<boolean>) {
  return (c: { value: string }): Observable<null | { pris: true }> => of(null);
}`, R`
export function emailLibre(existe: (e: string) => Observable<boolean>) {
  return (c: { value: string }): Observable<null | { pris: true }> =>
    c.value ? existe(c.value).pipe(map((v) => (v ? { pris: true as const } : null))) : of(null);
}`, [["tout(emailLibre(() => rx.of(true))({ value: 'a@b' }))", [{ pris: true }], { p: TOUT }], ["tout(emailLibre(() => rx.of(false))({ value: 'a@b' }))", [null], { p: TOUT }], ["(tout(emailLibre(() => { n++; return rx.of(true); })({ value: '' })), n)", 0, { p: TOUT + 'let n = 0;' }]], 'Le serveur vérifiera **encore** à l\'inscription : quelqu\'un peut prendre l\'adresse entre-temps.'),
    ng(FOR, 'form-messages', 2, 'Des messages clairs', '`messageErreur(erreurs)` traduit la **première** erreur : `required` → `Champ obligatoire`, `email` → `Adresse invalide`, `minlength` → `N caractères minimum` (`requiredLength`). Autre erreur : `Valeur invalide`. `null` → `\'\'`.', '', R`
export function messageErreur(erreurs: Record<string, any> | null): string {
  return '';
}`, R`
export function messageErreur(erreurs: Record<string, any> | null): string {
  if (!erreurs) return '';
  const [cle, detail] = Object.entries(erreurs)[0];
  if (cle === 'required') return 'Champ obligatoire';
  if (cle === 'email') return 'Adresse invalide';
  if (cle === 'minlength') return detail.requiredLength + ' caractères minimum';
  return 'Valeur invalide';
}`, [['messageErreur({ required: true })', 'Champ obligatoire'], ['messageErreur({ minlength: { requiredLength: 8, actualLength: 3 } })', '8 caractères minimum'], ['messageErreur(null)', ''], ['messageErreur({ zut: 1 })', 'Valeur invalide']], 'Une seule fonction pour tous les formulaires. On affiche le message après `touched`, pas dès l\'ouverture.'),

    // ===== Routage
    ng(ROU, 'guard-quitter', 2, 'Quitter sans enregistrer', 'Le guard `quitterGuard(composant, demander)` laisse passer si `composant.modifie` est faux, sinon il renvoie la réponse de `demander(\'Quitter sans enregistrer ?\')`.', '', R`
export function quitterGuard(composant: { modifie: boolean }, demander: (m: string) => boolean): boolean {
  return true;
}`, R`
export function quitterGuard(composant: { modifie: boolean }, demander: (m: string) => boolean): boolean {
  return !composant.modifie || demander('Quitter sans enregistrer ?');
}`, [['[quitterGuard({ modifie: false }, () => false), quitterGuard({ modifie: true }, () => false), quitterGuard({ modifie: true }, () => true)]', [true, false, true]], ['(quitterGuard({ modifie: true }, (m) => { vu = m; return true; }), vu)', 'Quitter sans enregistrer ?', { p: 'let vu = "";' }]], 'À déclarer dans `canDeactivate`. La fermeture de l\'onglet demande en plus un écouteur `beforeunload`.'),
    ng(ROU, 'guard-retour', 2, 'Revenir après la connexion', '`redirection(connecte, url)` renvoie `true` si l\'on est connecté, sinon l\'adresse `/connexion?retour=<url encodée>`.', '', R`
export function redirection(connecte: boolean, url: string): true | string {
  return true;
}`, R`
export function redirection(connecte: boolean, url: string): true | string {
  return connecte || '/connexion?retour=' + encodeURIComponent(url);
}`, [["redirection(true, '/a')", true], ["redirection(false, '/produits?page=2')", '/connexion?retour=%2Fproduits%3Fpage%3D2']], 'Dans un vrai guard : `inject(Router).createUrlTree([\'/connexion\'], { queryParams: { retour: url } })`. Un guard n\'est qu\'un confort : c\'est le **serveur** qui protège les données.'),
    ng(ROU, 'fil', 2, 'Fil d\'Ariane', '`fil(url)` transforme `/produits/12/avis` en `[{ nom, lien }]`, chaque lien cumulant les précédents.', '', R`
export function fil(url: string): { nom: string; lien: string }[] {
  return [];
}`, R`
export function fil(url: string): { nom: string; lien: string }[] {
  const m = url.split('/').filter(Boolean);
  return m.map((nom, i) => ({ nom, lien: '/' + m.slice(0, i + 1).join('/') }));
}`, [["fil('/produits/12')", [{ nom: 'produits', lien: '/produits' }, { nom: '12', lien: '/produits/12' }]], ["fil('/')", []]], 'Dans une vraie application, le nom affiché vient de `data` dans la route (`data: { titre: \'Produits\' }`).'),

    // ===== Gabarits et outils
    q('if-else', 1, 'Afficher sous condition', 'Quelle syntaxe est la bonne depuis Angular 17 ?', ['`@if (connecte) { … } @else { … }`', '`{{ if connecte }} … {{ end }}`', '`<if condition="connecte"> … </if>`', '`[if]="connecte ? … : …"`'], 'L\'ancienne écriture `*ngIf` fonctionne encore. Commande de conversion : `ng generate @angular/core:control-flow`.', GAB),
    q('for-empty', 1, 'Une liste vide', 'Dans `@for (p of produits; track p.id) { … }`, comment afficher « Aucun produit » ?', ['Avec un bloc `@empty { … }`', 'Avec `@else { … }`', 'Avec `track null`', 'Avec un second `@for`'], '`@empty` suit directement le bloc `@for`.', GAB),
    q('defer', 2, 'Charger plus tard', 'Que fait `@defer (on viewport) { <app-carte /> }` ?', ['Il charge le composant quand on arrive dessus', 'Il masque le composant sur les petits écrans', 'Il affiche le composant après une seconde', 'Il recharge le composant à chaque défilement'], 'Le code du composant est dans un fichier à part. Ajoutez `@placeholder` pour réserver la place.', GAB),
    q('nullinjector', 2, 'NullInjectorError', '`NullInjectorError: No provider for HttpClient!` Que manque-t-il ?', ['`provideHttpClient()` dans la configuration', '`import HttpClient` dans le gabarit HTML', '`npm install http-client`', '`@Input()` devant le service'], 'Dans `app.config.ts`, tableau `providers`. Avec les anciens modules : `HttpClientModule`.', GAB),
    q('unknown-element', 1, 'Un composant inconnu', '`\'app-carte\' is not a known element`. Que faire ?', ['Ajouter `CarteComponent` aux `imports`', 'Renommer le sélecteur en `carte`', 'Placer la balise dans un `<div>`', 'Relancer `npm install`'], 'Un composant autonome déclare lui-même ce qu\'il utilise.', GAB),
    q('ngmodel', 1, 'Can\'t bind to ngModel', '`Can\'t bind to \'ngModel\' since it isn\'t a known property of \'input\'`. Que manque-t-il ?', ['`FormsModule` dans les `imports`', 'Un attribut `type` sur le champ', 'Un `<form>` autour du champ', 'Un signal à la place de la variable'], 'Pour `[formGroup]`, c\'est `ReactiveFormsModule`.', GAB),
    q('expression-changed', 3, 'ExpressionChangedAfterItHasBeenChecked', 'D\'où vient cette erreur ?', ['Une valeur affichée a changé pendant la vérification', 'Un composant est utilisé deux fois sur la page', 'Le serveur a répondu avec un autre format', 'Une route pointe vers un composant supprimé'], 'Seulement en développement. Souvent un enfant qui modifie son parent dans `ngAfterViewInit`. Les signaux évitent la plupart des cas.', GAB),
    q('methode-gabarit', 2, 'Une méthode dans le gabarit', 'Pourquoi éviter `{{ calculerTotal() }}` avec un calcul lourd ?', ['Elle est rappelée à chaque vérification', 'Le gabarit n\'accepte pas les méthodes', 'Le résultat s\'affiche toujours en retard', 'Le total serait arrondi à l\'entier'], 'Préférez `computed` ou un pipe pur, qui gardent leur résultat.', GAB),
    q('zone', 3, 'Sans zone.js', 'Que change `provideZonelessChangeDetection()` ?', ['L\'affichage suit les signaux, plus zone.js', 'Les composants ne sont plus jamais mis à jour', 'Les requêtes HTTP deviennent synchrones', 'Le projet n\'a plus besoin de TypeScript'], 'Application plus légère et plus prévisible. C\'est le choix par défaut des nouveaux projets depuis Angular 21.', GAB),
    q('viewchild', 2, 'Trop tôt', '`viewChild` est `undefined` dans `ngOnInit`. Où le lire ?', ['Dans `ngAfterViewInit`', 'Dans le constructeur', 'Dans `ngOnChanges`', 'Dans `ngDoCheck`'], 'La vue n\'existe pas encore pendant `ngOnInit`.', GAB),
    q('content-projection', 2, 'Contenu projeté', 'Comment un composant `<app-carte>` affiche-t-il ce qu\'on écrit entre ses balises ?', ['Avec `<ng-content />`', 'Avec `<ng-template />`', 'Avec `{{ children }}`', 'Avec `<router-outlet />`'], '`<ng-content select="[pied]" />` crée plusieurs emplacements.', GAB),
    q('ng-generate', 1, 'Créer un composant', 'Quelle commande crée le composant `carte` ?', ['`ng generate component carte`', '`ng new carte`', '`ng add component carte`', '`npm create component carte`'], 'Abrégé : `ng g c carte`. De même `ng g s` (service), `ng g p` (pipe), `ng g guard`.', GAB),
    q('intercepteur-ordre', 3, 'Ordre des intercepteurs', '`withInterceptors([a, b])` : dans quel ordre sont traitées requête et réponse ?', ['Requête : a puis b ; réponse : b puis a', 'Requête : b puis a ; réponse : b puis a', 'Requête : a puis b ; réponse : a puis b', 'L\'ordre change à chaque requête'], 'Le même modèle en poupées russes que les middlewares d\'un serveur.', GAB),
    q('refresh', 3, 'Renouveler le jeton', 'Cinq requêtes reçoivent un `401` en même temps. Que doit faire l\'intercepteur ?', ['Un seul renouvellement, puis rejouer les cinq', 'Un renouvellement par requête refusée', 'Déconnecter aussitôt l\'utilisateur', 'Rejouer les requêtes sans rien changer'], 'Les suivantes attendent un `BehaviorSubject` qui recevra le nouveau jeton. Et jamais de renouvellement pour la route de renouvellement elle-même.', GAB),
    q('jeton-stockage', 3, 'Où garder le jeton ?', 'Quel stockage résiste le mieux au vol par XSS ?', ['Un cookie `HttpOnly`', '`localStorage`', '`sessionStorage`', 'Une variable CSS'], 'JavaScript ne peut pas le lire. Il faut alors se protéger du CSRF (`SameSite`, jeton anti-CSRF, géré par `HttpClient`).', GAB),
    q('sanitizer', 2, 'bypassSecurityTrustHtml', 'Que faut-il vérifier avant d\'utiliser `bypassSecurityTrustHtml` ?', ['Que le contenu ne vient jamais d\'un utilisateur', 'Que le contenu tient sur une seule ligne', 'Que le composant est en mode `OnPush`', 'Que le HTML contient des balises fermées'], 'Angular nettoie `[innerHTML]` par défaut. Cette méthode retire la protection.', GAB),
    q('budget', 2, 'Budget dépassé', '`bundle initial exceeded maximum budget`. Quelle est la meilleure réaction ?', ['Charger des routes à la demande', 'Augmenter la limite sans rien regarder', 'Supprimer les commentaires du code', 'Désactiver la vérification des types'], '`loadComponent` et `loadChildren` découpent l\'application. `ng build --stats-json` montre ce qui pèse.', GAB),
    q('test-service', 2, 'Tester un service HTTP', 'Comment tester un service sans vrai serveur ?', ['Avec `provideHttpClientTesting()`', 'En lançant le serveur de production', 'En retirant les appels HTTP du service', 'En testant seulement le composant'], '`HttpTestingController` vérifie l\'URL appelée et fournit la réponse.', GAB),
    q('service-ou-composant', 1, 'Où placer ce code ?', 'Le calcul du prix avec remise sert dans trois écrans. Où l\'écrire ?', ['Dans un service', 'Dans chaque composant', 'Dans le fichier de styles', 'Dans `index.html`'], 'Un composant s\'occupe de l\'affichage. La logique partagée va dans un service ou une simple fonction : plus facile à tester.', GAB),
    q('any', 1, 'Le type any', 'Pourquoi éviter `any` pour la réponse d\'une API ?', ['Les fautes de frappe ne sont plus signalées', 'Le code devient plus lent dans le navigateur', '`HttpClient` refuse ce type de réponse', 'Le compilateur ajoute du code inutile'], '`http.get<Produit[]>(…)` : attention, c\'est une **promesse** faite au compilateur, pas une vérification. Zod vérifie réellement.', GAB),
    t('binding-event', 1, 'Écouter un clic', 'Complétez : `<button ____="ajouter()">Ajouter</button>`', ['(click)'], 'Parenthèses : de la vue vers la classe. Crochets : de la classe vers la vue.', GAB),
    t('two-way', 1, 'Dans les deux sens', 'Quelle écriture lie un champ à `nom` dans les deux sens ? `<input ____="nom">`', ['[(ngModel)]'], 'Surnommée « banane dans une boîte ». C\'est un raccourci pour `[ngModel]` et `(ngModelChange)`.', GAB),
    t('serve', 1, 'Lancer le projet', 'Quelle commande Angular lance le serveur de développement et ouvre le navigateur ?', ['ng serve --open', 'ng serve -o', 'ng s -o', 'ng s --open'], 'Le site est sur http://localhost:4200.', GAB),
    t('build', 1, 'Construire pour la production', 'Quelle commande produit les fichiers à mettre en ligne ?', ['ng build'], 'Résultat dans `dist/`. Le serveur doit renvoyer `index.html` pour toute adresse inconnue, sinon un rechargement donne une erreur 404.', GAB),
    t('update', 2, 'Changer de version', 'Quelle commande met à jour Angular et adapte le code ? `ng ____ @angular/core @angular/cli`', ['update', 'ng update'], 'Une version majeure à la fois, après un commit propre.', GAB),
  ]);
})();
