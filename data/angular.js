(function () {
  const R = String.raw;
  const CORE = "import { Component, Injectable, Pipe, PipeTransform } from '@angular/core';\n\n";
  const RX = "import { Observable, of } from 'rxjs';\nimport { map, filter, scan, catchError } from 'rxjs/operators';\n\n";
  // Dans les vérifications : rx = rxjs complet (opérateurs inclus), ng = formulaires, rt = routeur
  const RXP = "const rx = require('rxjs');\n";

  RD.module({
    id: 'angular', track: 'frontend', title: 'Angular — Composants, services, RxJS, signaux', lang: 'angular',
    intro: 'Ici on teste la **logique** des classes Angular (composants, pipes, services, gardes, validateurs, flux RxJS) : le code TypeScript est exécuté dans le navigateur avec de vrais objets RxJS et des versions simplifiées des API Angular (décorateurs, `signal`, `computed`, `inject`, `FormControl`, `FormGroup`, `Validators`, `Router`). Le rendu des templates n\'est pas testé.',
    cours: R`
## Architecture
- **Composant** = classe TypeScript + template HTML + styles. Décoré par ´@Component({ selector, template, standalone: true, imports: [...] })´.
- **Service** = classe ´@Injectable({ providedIn: 'root' })´ : logique métier, accès HTTP, état partagé. Instance **unique** pour toute l'application.
- **Injection de dépendances** : ´constructor(private http: HttpClient) {}´ ou ´private http = inject(HttpClient);´.
- **Pipe** = transformation d'affichage : ´{{ prix | currency:'EUR' }}´. Classe avec ´transform(valeur, ...args)´.
- **Directive** = comportement ajouté à un élément (´@HostListener´, ´@HostBinding´).

## Liaisons dans le template
| Syntaxe | Sens |
|---|---|
| ´{{ expr }}´ | interpolation (classe → vue) |
| ´[propriete]="expr"´ | liaison de propriété (classe → vue) |
| ´(evenement)="methode($event)"´ | liaison d'événement (vue → classe) |
| ´[(ngModel)]="champ"´ | liaison bidirectionnelle |
| ´@if (cond) { … } @else { … }´ | rendu conditionnel (Angular 17+) |
| ´@for (p of produits; track p.id) { … }´ | boucle (´track´ obligatoire) |

## Communication parent / enfant
´´´ts
@Input() note = 0;                                  // le parent passe [note]="3"
@Output() noteChange = new EventEmitter<number>();  // le parent écoute (noteChange)="maj($event)"
´´´
Version signaux (Angular 17+) : ´note = input(0)´, ´noteChange = output<number>()´.

## Cycle de vie
´constructor´ (injection seulement) → ´ngOnChanges´ (inputs modifiés) → **´ngOnInit´** (initialisation, chargement des données) → ´ngAfterViewInit´ → … → **´ngOnDestroy´** (désabonnements, timers).

## Signaux
´´´ts
compte = signal(0);
double = computed(() => this.compte() * 2);   // recalculé quand compte change
this.compte.set(5);  this.compte.update((n) => n + 1);
´´´
Les signaux sont **immuables par convention** : ´update((liste) => [...liste, x])´.

## RxJS
Un ´Observable´ est un flux **paresseux** de 0..n valeurs, annulable (´unsubscribe´).
| Opérateur | Rôle |
|---|---|
| ´map´, ´filter´ | transformer / filtrer chaque valeur |
| ´scan´ | accumuler (comme ´reduce´, mais émet chaque étape) |
| ´switchMap´ | pour chaque valeur, lancer un nouveau flux **en annulant le précédent** (recherche) |
| ´mergeMap´ / ´concatMap´ | en parallèle / l'un après l'autre |
| ´debounceTime´, ´distinctUntilChanged´ | calmer une saisie |
| ´combineLatest´ | combiner les dernières valeurs de plusieurs flux |
| ´catchError´, ´retry´ | gestion d'erreur |
´BehaviorSubject´ garde la **valeur courante** et la renvoie à chaque nouvel abonné : idéal pour un petit état partagé dans un service. Exposez-le en lecture seule avec ´asObservable()´.
Dans le template, le pipe ´async´ s'abonne et se désabonne automatiquement.

## Formulaires réactifs
´´´ts
form = new FormGroup({
  email: new FormControl('', [Validators.required, Validators.email]),
  age: new FormControl<number | null>(null, [Validators.min(18)]),
}, { validators: memesMotsDePasse });
´´´
Un **validateur** est une fonction ´(control) => ValidationErrors | null´ (´null´ = valide).

## Routage
´´´ts
const routes: Routes = [
  { path: '', component: AccueilComponent },
  { path: 'produits/:id', component: ProduitComponent },
  { path: 'admin', canActivate: [authGuard], loadComponent: () => import('./admin') },
  { path: '**', component: IntrouvableComponent },
];
´´´
Un **guard** renvoie ´true´ (accès autorisé), ´false´ ou une redirection. Un **intercepteur HTTP** modifie toutes les requêtes (ajout du jeton d'authentification…).

## Dans les exercices
Les vérifications ont accès à ´require('rxjs')´, ´require('@angular/forms')´ et ´require('@angular/router')´ (versions simplifiées).
`,
    exercises: [
      { title: 'Pipe tronquer', lvl: 1, kind: 'checks', group: 'Pipes',
        desc: 'Complétez `TronquerPipe.transform(valeur, max = 20)` : renvoie la chaîne telle quelle si elle tient en `max` caractères, sinon les `max` premiers caractères (espaces de fin retirés) suivis de `…`. `null` ou chaîne vide → `""`.',
        starter: CORE + R`@Pipe({ name: 'tronquer', standalone: true })
export class TronquerPipe implements PipeTransform {
  transform(valeur: string | null, max = 20): string {
    return '';
  }
}
`,
        sol: CORE + R`@Pipe({ name: 'tronquer', standalone: true })
export class TronquerPipe implements PipeTransform {
  transform(valeur: string | null, max = 20): string {
    if (!valeur) return '';
    if (valeur.length <= max) return valeur;
    return valeur.slice(0, max).trimEnd() + '…';
  }
}
`,
        checks: [{ e: "new TronquerPipe().transform('Bonjour le monde', 7)", x: 'Bonjour…' }, { e: "new TronquerPipe().transform('court', 10)", x: 'court' }, { e: 'new TronquerPipe().transform(null)', x: '' }, { e: "new TronquerPipe().transform('abc def ghi', 4)", x: 'abc…' }] },

      { title: 'Pipe initiales', lvl: 1, kind: 'checks', group: 'Pipes',
        desc: '`InitialesPipe.transform(nom)` renvoie les initiales en majuscules. Les mots sont séparés par des espaces ou des tirets : `"jean-paul sartre"` → `"JPS"`.',
        starter: CORE + R`@Pipe({ name: 'initiales', standalone: true })
export class InitialesPipe implements PipeTransform {
  transform(nom: string): string {
    return '';
  }
}
`,
        sol: CORE + R`@Pipe({ name: 'initiales', standalone: true })
export class InitialesPipe implements PipeTransform {
  transform(nom: string): string {
    return (nom || '')
      .split(/[\s-]+/)
      .filter((m) => m.length > 0)
      .map((m) => m[0].toUpperCase())
      .join('');
  }
}
`,
        checks: [{ e: "new InitialesPipe().transform('ada lovelace')", x: 'AL' }, { e: "new InitialesPipe().transform('  grace   hopper ')", x: 'GH' }, { e: "new InitialesPipe().transform('jean-paul sartre')", x: 'JPS' }, { e: "new InitialesPipe().transform('')", x: '' }] },

      { title: 'Pipe taille de fichier', lvl: 2, kind: 'checks', group: 'Pipes',
        desc: '`TailleFichierPipe.transform(octets)` : moins de 1024 → `"N o"` ; sinon en `Ko`, `Mo` ou `Go` (base 1024) avec **une** décimale : `1536` → `"1.5 Ko"`.',
        starter: CORE + R`@Pipe({ name: 'tailleFichier', standalone: true })
export class TailleFichierPipe implements PipeTransform {
  transform(octets: number): string {
    return '';
  }
}
`,
        sol: CORE + R`@Pipe({ name: 'tailleFichier', standalone: true })
export class TailleFichierPipe implements PipeTransform {
  transform(octets: number): string {
    if (octets < 1024) return octets + ' o';
    const unites = ['Ko', 'Mo', 'Go'];
    let v = octets / 1024;
    let i = 0;
    while (v >= 1024 && i < unites.length - 1) {
      v /= 1024;
      i++;
    }
    return v.toFixed(1) + ' ' + unites[i];
  }
}
`,
        checks: [{ e: 'new TailleFichierPipe().transform(500)', x: '500 o' }, { e: 'new TailleFichierPipe().transform(1536)', x: '1.5 Ko' }, { e: 'new TailleFichierPipe().transform(1048576)', x: '1.0 Mo' }, { e: 'new TailleFichierPipe().transform(3221225472)', x: '3.0 Go' }] },

      { title: 'Pipe prix', lvl: 2, kind: 'checks', group: 'Pipes',
        desc: '`PrixPipe.transform(valeur, devise = "€")` formate à la française : milliers séparés par une espace, virgule décimale, 2 décimales, puis la devise. `1234.5` → `"1 234,50 €"`, `-1234567.891` → `"-1 234 567,89 €"`.',
        hint: 'Partez de `Math.abs(v).toFixed(2)`, séparez entier et décimales, puis groupez les chiffres par 3 (regex `\\B(?=(\\d{3})+(?!\\d))` ou boucle).',
        starter: CORE + R`@Pipe({ name: 'prix', standalone: true })
export class PrixPipe implements PipeTransform {
  transform(valeur: number, devise = '€'): string {
    return '';
  }
}
`,
        sol: CORE + R`@Pipe({ name: 'prix', standalone: true })
export class PrixPipe implements PipeTransform {
  transform(valeur: number, devise = '€'): string {
    const signe = valeur < 0 ? '-' : '';
    const [entier, decimales] = Math.abs(valeur).toFixed(2).split('.');
    const groupes = entier.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return signe + groupes + ',' + decimales + ' ' + devise;
  }
}
`,
        checks: [{ e: 'new PrixPipe().transform(1234.5)', x: '1 234,50 €' }, { e: 'new PrixPipe().transform(0)', x: '0,00 €' }, { e: 'new PrixPipe().transform(-1234567.891)', x: '-1 234 567,89 €' }, { e: "new PrixPipe().transform(12, '$')", x: '12,00 $' }] },

      { title: 'Service panier', lvl: 1, kind: 'checks', group: 'Services',
        desc: '`PanierService` : `ajouter(nom, prix)` (quantité +1 si déjà présent), `retirer(nom)` (supprime la ligne), getters `nombreArticles` (somme des quantités) et `total`, et `getLignes()` qui renvoie une **copie** des lignes (l\'état interne ne doit pas être modifiable de l\'extérieur).',
        starter: CORE + R`export interface Ligne { nom: string; prix: number; qte: number; }

@Injectable({ providedIn: 'root' })
export class PanierService {
  private lignes: Ligne[] = [];

  ajouter(nom: string, prix: number): void {}
  retirer(nom: string): void {}
  get nombreArticles(): number { return 0; }
  get total(): number { return 0; }
  getLignes(): Ligne[] { return []; }
}
`,
        sol: CORE + R`export interface Ligne { nom: string; prix: number; qte: number; }

@Injectable({ providedIn: 'root' })
export class PanierService {
  private lignes: Ligne[] = [];

  ajouter(nom: string, prix: number): void {
    const l = this.lignes.find((x) => x.nom === nom);
    if (l) l.qte++;
    else this.lignes.push({ nom, prix, qte: 1 });
  }

  retirer(nom: string): void {
    this.lignes = this.lignes.filter((l) => l.nom !== nom);
  }

  get nombreArticles(): number {
    return this.lignes.reduce((s, l) => s + l.qte, 0);
  }

  get total(): number {
    return Math.round(this.lignes.reduce((s, l) => s + l.prix * l.qte, 0) * 100) / 100;
  }

  getLignes(): Ligne[] {
    return this.lignes.map((l) => ({ ...l }));
  }
}
`,
        checks: [{ p: "const s = new PanierService();\ns.ajouter('pomme', 0.5); s.ajouter('pomme', 0.5); s.ajouter('pain', 1.2);", e: '[s.nombreArticles, s.total]', x: [3, 2.2] },
          { p: "const s = new PanierService();\ns.ajouter('a', 1); s.ajouter('b', 2); s.retirer('a');", e: 's.getLignes()', x: [{ nom: 'b', prix: 2, qte: 1 }] },
          { p: "const s = new PanierService();\ns.ajouter('a', 1);\ns.getLignes().push({ nom: 'pirate', prix: 0, qte: 99 });\ns.getLignes()[0].qte = 50;", e: 's.nombreArticles', x: 1, label: 'getLignes renvoie une copie' }] },

      { title: 'État partagé avec BehaviorSubject', lvl: 2, kind: 'checks', group: 'Services',
        desc: '`CompteurService` garde un `BehaviorSubject<number>` privé (valeur initiale 0) et expose `valeur$` en **lecture seule** (`asObservable()`). Méthodes `incrementer()` et `reinitialiser()`.',
        starter: "import { BehaviorSubject, Observable } from 'rxjs';\n\n" + R`export class CompteurService {
  // private etat = ...
  // readonly valeur$ = ...

  incrementer(): void {}
  reinitialiser(): void {}
}
`,
        sol: "import { BehaviorSubject, Observable } from 'rxjs';\n\n" + R`export class CompteurService {
  private etat = new BehaviorSubject<number>(0);
  readonly valeur$: Observable<number> = this.etat.asObservable();

  incrementer(): void {
    this.etat.next(this.etat.value + 1);
  }

  reinitialiser(): void {
    this.etat.next(0);
  }
}
`,
        checks: [{ p: 'const s = new CompteurService();\nconst vus: number[] = [];\ns.valeur$.subscribe((v) => vus.push(v));\ns.incrementer(); s.incrementer(); s.reinitialiser();', e: 'vus', x: [0, 1, 2, 0] },
          { p: 'const s = new CompteurService();\ns.incrementer();\nlet recu = -1;\ns.valeur$.subscribe((v) => { recu = v; });', e: 'recu', x: 1, label: 'un abonné tardif reçoit la valeur courante' },
          { e: 'typeof (new CompteurService().valeur$ as any).next', x: 'undefined', label: 'valeur$ est en lecture seule' }] },

      { title: 'Service d\'état : notifications', lvl: 3, kind: 'checks', group: 'Services',
        desc: '`NotificationService` : `ajouter(message, type)` renvoie un id (1, 2, 3…) ; `supprimer(id)` ; flux `notifications$` (liste `{ id, message, type }`) et `nombre$`. Au plus **3** notifications : quand on en ajoute une 4e, la plus ancienne disparaît. Utilisez un `BehaviorSubject` et des mises à jour immuables.',
        starter: "import { BehaviorSubject, Observable } from 'rxjs';\nimport { map } from 'rxjs/operators';\n\n" + R`export interface Notif { id: number; message: string; type: 'info' | 'erreur'; }

export class NotificationService {
  ajouter(message: string, type: 'info' | 'erreur' = 'info'): number { return 0; }
  supprimer(id: number): void {}
}
`,
        sol: "import { BehaviorSubject, Observable } from 'rxjs';\nimport { map } from 'rxjs/operators';\n\n" + R`export interface Notif { id: number; message: string; type: 'info' | 'erreur'; }

export class NotificationService {
  private prochainId = 1;
  private etat = new BehaviorSubject<Notif[]>([]);
  readonly notifications$: Observable<Notif[]> = this.etat.asObservable();
  readonly nombre$: Observable<number> = this.notifications$.pipe(map((l) => l.length));

  ajouter(message: string, type: 'info' | 'erreur' = 'info'): number {
    const id = this.prochainId++;
    this.etat.next([...this.etat.value, { id, message, type }].slice(-3));
    return id;
  }

  supprimer(id: number): void {
    this.etat.next(this.etat.value.filter((n) => n.id !== id));
  }
}
`,
        checks: [{ p: RXP + "const s = new NotificationService();\nconst a = s.ajouter('Bonjour');\nconst b = s.ajouter('Oups', 'erreur');", e: '[a, b, await rx.firstValueFrom(s.nombre$)]', x: [1, 2, 2] },
          { p: RXP + "const s = new NotificationService();\nconst id = s.ajouter('a'); s.ajouter('b');\ns.supprimer(id);", e: 'await rx.firstValueFrom(s.notifications$)', x: [{ id: 2, message: 'b', type: 'info' }] },
          { p: RXP + "const s = new NotificationService();\n['a', 'b', 'c', 'd'].forEach((m) => s.ajouter(m));", e: '(await rx.firstValueFrom(s.notifications$)).map((n: any) => n.message)', x: ['b', 'c', 'd'] },
          { p: RXP + "const s = new NotificationService();\nconst avant = await rx.firstValueFrom(s.notifications$);\ns.ajouter('x');", e: 'avant.length', x: 0, label: 'liste précédente non modifiée' }] },

      { title: 'Signaux : compteur', lvl: 1, kind: 'checks', group: 'Signaux',
        desc: '`CompteurComponent` : signal `compte` (0), signaux calculés `double` et `pair`, méthodes `incrementer()` (avec `update`) et `reinitialiser()` (avec `set`).',
        starter: "import { Component, signal, computed } from '@angular/core';\n\n" + R`@Component({
  selector: 'app-compteur',
  standalone: true,
  template: '<p>{{ compte() }} (double : {{ double() }})</p><button (click)="incrementer()">+1</button>',
})
export class CompteurComponent {
  // compte = ...
  // double = ...
  // pair = ...

  incrementer(): void {}
  reinitialiser(): void {}
}
`,
        sol: "import { Component, signal, computed } from '@angular/core';\n\n" + R`@Component({
  selector: 'app-compteur',
  standalone: true,
  template: '<p>{{ compte() }} (double : {{ double() }})</p><button (click)="incrementer()">+1</button>',
})
export class CompteurComponent {
  compte = signal(0);
  double = computed(() => this.compte() * 2);
  pair = computed(() => this.compte() % 2 === 0);

  incrementer(): void {
    this.compte.update((n) => n + 1);
  }

  reinitialiser(): void {
    this.compte.set(0);
  }
}
`,
        checks: [{ e: 'new CompteurComponent().compte()', x: 0 }, { p: 'const c = new CompteurComponent();\nc.incrementer(); c.incrementer(); c.incrementer();', e: '[c.compte(), c.double(), c.pair()]', x: [3, 6, false] },
          { p: 'const c = new CompteurComponent();\nc.incrementer(); c.reinitialiser();', e: '[c.compte(), c.pair()]', x: [0, true] }] },

      { title: 'Signaux : liste de tâches', lvl: 2, kind: 'checks', group: 'Signaux',
        desc: '`TachesStore` : signal `taches` (`{ id, titre, faite }[]`), calculé `restantes` (nombre non faites), `ajouter(titre)` (ignore les titres vides après `trim`, ids 1, 2, 3…), `basculer(id)`, `supprimerFaites()`. Toujours **créer un nouveau tableau** (et de nouveaux objets modifiés).',
        starter: "import { signal, computed } from '@angular/core';\n\n" + R`export interface Tache { id: number; titre: string; faite: boolean; }

export class TachesStore {
  ajouter(titre: string): void {}
  basculer(id: number): void {}
  supprimerFaites(): void {}
}
`,
        sol: "import { signal, computed } from '@angular/core';\n\n" + R`export interface Tache { id: number; titre: string; faite: boolean; }

export class TachesStore {
  private prochainId = 1;
  readonly taches = signal<Tache[]>([]);
  readonly restantes = computed(() => this.taches().filter((t) => !t.faite).length);

  ajouter(titre: string): void {
    const t = titre.trim();
    if (!t) return;
    const id = this.prochainId++;
    this.taches.update((l) => [...l, { id, titre: t, faite: false }]);
  }

  basculer(id: number): void {
    this.taches.update((l) => l.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t)));
  }

  supprimerFaites(): void {
    this.taches.update((l) => l.filter((t) => !t.faite));
  }
}
`,
        checks: [{ p: "const s = new TachesStore();\ns.ajouter('A'); s.ajouter('  '); s.ajouter(' B ');", e: 's.taches()', x: [{ id: 1, titre: 'A', faite: false }, { id: 2, titre: 'B', faite: false }] },
          { p: "const s = new TachesStore();\ns.ajouter('A'); s.ajouter('B'); s.basculer(1);", e: 's.restantes()', x: 1 },
          { p: "const s = new TachesStore();\ns.ajouter('A');\nconst avant = s.taches();\ns.basculer(1);", e: '[avant[0].faite, avant !== s.taches()]', x: [false, true], label: 'mise à jour immuable' },
          { p: "const s = new TachesStore();\ns.ajouter('A'); s.ajouter('B'); s.basculer(1); s.supprimerFaites();", e: 's.taches().map((t: any) => t.titre)', x: ['B'] }] },

      { title: 'Signaux : recherche', lvl: 2, kind: 'checks', group: 'Signaux',
        desc: '`RechercheStore(elements)` : signal `terme` (""), signal `elements` (initialisé avec le paramètre), calculé `resultats` (éléments contenant le terme, sans tenir compte de la casse ni des espaces autour du terme) et calculé `message` : `"Aucun résultat"`, `"1 résultat"` ou `"N résultats"`.',
        starter: "import { signal, computed } from '@angular/core';\n\n" + R`export class RechercheStore {
  constructor(initiaux: string[]) {}
}
`,
        sol: "import { signal, computed } from '@angular/core';\n\n" + R`export class RechercheStore {
  readonly terme = signal('');
  readonly elements = signal<string[]>([]);
  readonly resultats = computed(() => {
    const t = this.terme().trim().toLowerCase();
    return this.elements().filter((e) => e.toLowerCase().includes(t));
  });
  readonly message = computed(() => {
    const n = this.resultats().length;
    if (n === 0) return 'Aucun résultat';
    return n === 1 ? '1 résultat' : n + ' résultats';
  });

  constructor(initiaux: string[]) {
    this.elements.set(initiaux);
  }
}
`,
        checks: [{ p: "const s = new RechercheStore(['Angular', 'React', 'Vue']);", e: '[s.resultats().length, s.message()]', x: [3, '3 résultats'] },
          { p: "const s = new RechercheStore(['Angular', 'React', 'Vue']);\ns.terme.set('  RE ');", e: '[s.resultats(), s.message()]', x: [['React'], '1 résultat'] },
          { p: "const s = new RechercheStore(['Angular']);\ns.terme.set('svelte');", e: 's.message()', x: 'Aucun résultat' },
          { p: "const s = new RechercheStore(['Angular']);\ns.elements.update((l) => [...l, 'Ember']);\ns.terme.set('e');", e: 's.resultats()', x: ['Ember'] }] },

      { title: '@Input et @Output', lvl: 2, kind: 'checks', group: 'Composants',
        desc: '`NoteEtoilesComponent` : inputs `note` (0) et `max` (5), output `noteChange`. Getter `etoiles` : tableau de `max` booléens (`true` pour les étoiles pleines). `choisir(n)` met à jour la note et émet la nouvelle valeur, **sauf** si `n` est hors de `1..max` ou égal à la note actuelle.',
        starter: "import { Component, Input, Output, EventEmitter } from '@angular/core';\n\n" + R`@Component({ selector: 'app-note-etoiles', standalone: true, template: '...' })
export class NoteEtoilesComponent {
  @Input() note = 0;
  @Input() max = 5;
  @Output() noteChange = new EventEmitter<number>();

  get etoiles(): boolean[] { return []; }

  choisir(n: number): void {}
}
`,
        sol: "import { Component, Input, Output, EventEmitter } from '@angular/core';\n\n" + R`@Component({ selector: 'app-note-etoiles', standalone: true, template: '...' })
export class NoteEtoilesComponent {
  @Input() note = 0;
  @Input() max = 5;
  @Output() noteChange = new EventEmitter<number>();

  get etoiles(): boolean[] {
    return Array.from({ length: this.max }, (_, i) => i < this.note);
  }

  choisir(n: number): void {
    if (n < 1 || n > this.max || n === this.note) return;
    this.note = n;
    this.noteChange.emit(n);
  }
}
`,
        checks: [{ p: 'const c = new NoteEtoilesComponent();\nc.note = 2;', e: 'c.etoiles', x: [true, true, false, false, false] },
          { p: 'const c = new NoteEtoilesComponent();\nconst emis: number[] = [];\nc.noteChange.subscribe((v) => emis.push(v));\nc.choisir(4); c.choisir(9); c.choisir(4); c.choisir(0); c.choisir(1);', e: '[emis, c.note]', x: [[4, 1], 1] },
          { p: 'const c = new NoteEtoilesComponent();\nc.max = 3; c.note = 3;', e: 'c.etoiles', x: [true, true, true] }] },

      { title: 'Composant liste : filtre et tri', lvl: 2, kind: 'checks', group: 'Composants',
        desc: '`ListeProduitsComponent` : propriétés `produits`, `filtre` (""), `tri` (`"nom"` ou `"prix"`, défaut `"nom"`). Getter `produitsAffiches` : produits dont le nom contient le filtre (casse ignorée), triés par nom (`localeCompare`) ou prix croissant, **sans modifier** `produits`.',
        starter: "import { Component } from '@angular/core';\n\n" + R`export interface Produit { nom: string; prix: number; }

@Component({ selector: 'app-liste-produits', standalone: true, template: '...' })
export class ListeProduitsComponent {
  produits: Produit[] = [];
  filtre = '';
  tri: 'nom' | 'prix' = 'nom';

  get produitsAffiches(): Produit[] {
    return [];
  }
}
`,
        sol: "import { Component } from '@angular/core';\n\n" + R`export interface Produit { nom: string; prix: number; }

@Component({ selector: 'app-liste-produits', standalone: true, template: '...' })
export class ListeProduitsComponent {
  produits: Produit[] = [];
  filtre = '';
  tri: 'nom' | 'prix' = 'nom';

  get produitsAffiches(): Produit[] {
    const f = this.filtre.trim().toLowerCase();
    return this.produits
      .filter((p) => p.nom.toLowerCase().includes(f))
      .sort((a, b) => (this.tri === 'prix' ? a.prix - b.prix : a.nom.localeCompare(b.nom)));
  }
}
`,
        checks: [{ p: "const c = new ListeProduitsComponent();\nc.produits = [{ nom: 'Stylo', prix: 2 }, { nom: 'Cahier', prix: 3 }, { nom: 'Sac', prix: 25 }];", e: 'c.produitsAffiches.map((p) => p.nom)', x: ['Cahier', 'Sac', 'Stylo'] },
          { p: "const c = new ListeProduitsComponent();\nc.produits = [{ nom: 'Stylo', prix: 2 }, { nom: 'Cahier', prix: 3 }, { nom: 'Sac', prix: 25 }];\nc.tri = 'prix'; c.filtre = 'S';", e: 'c.produitsAffiches.map((p) => p.nom)', x: ['Stylo', 'Sac'] },
          { p: "const c = new ListeProduitsComponent();\nc.produits = [{ nom: 'B', prix: 2 }, { nom: 'A', prix: 3 }];\nc.produitsAffiches;", e: 'c.produits.map((p) => p.nom)', x: ['B', 'A'], label: 'produits non modifié' }] },

      { title: 'Cycle de vie : s\'abonner et se désabonner', lvl: 2, kind: 'checks', group: 'Composants',
        desc: '`HorlogeComponent` reçoit un `Observable` dans son constructeur. Dans `ngOnInit`, abonnez-vous pour incrémenter `ticks` à chaque valeur ; dans `ngOnDestroy`, **désabonnez-vous** (sinon fuite mémoire).',
        starter: "import { Component, OnInit, OnDestroy } from '@angular/core';\nimport { Observable, Subscription } from 'rxjs';\n\n" + R`@Component({ selector: 'app-horloge', standalone: true, template: '{{ ticks }}' })
export class HorlogeComponent implements OnInit, OnDestroy {
  ticks = 0;

  constructor(private source$: Observable<number>) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {}
}
`,
        sol: "import { Component, OnInit, OnDestroy } from '@angular/core';\nimport { Observable, Subscription } from 'rxjs';\n\n" + R`@Component({ selector: 'app-horloge', standalone: true, template: '{{ ticks }}' })
export class HorlogeComponent implements OnInit, OnDestroy {
  ticks = 0;
  private abonnement?: Subscription;

  constructor(private source$: Observable<number>) {}

  ngOnInit(): void {
    this.abonnement = this.source$.subscribe(() => this.ticks++);
  }

  ngOnDestroy(): void {
    this.abonnement?.unsubscribe();
  }
}
`,
        checks: [{ p: RXP + 'const s = new rx.Subject();\nconst c = new HorlogeComponent(s);\ns.next(1);', e: 'c.ticks', x: 0, label: 'rien avant ngOnInit' },
          { p: RXP + 'const s = new rx.Subject();\nconst c = new HorlogeComponent(s);\nc.ngOnInit(); s.next(1); s.next(2);', e: 'c.ticks', x: 2 },
          { p: RXP + 'const s = new rx.Subject();\nconst c = new HorlogeComponent(s);\nc.ngOnInit(); s.next(1); c.ngOnDestroy(); s.next(2); s.next(3);', e: '[c.ticks, s.observed]', x: [1, false], label: 'désabonné après ngOnDestroy' }] },

      { title: 'Directive de surlignage', lvl: 1, kind: 'checks', group: 'Composants',
        desc: '`SurlignerDirective` : input `appSurligner` (couleur, défaut `"yellow"`), propriété `fond` liée au style (`null` au départ). `entrer()` (sur `mouseenter`) applique la couleur (ou `"yellow"` si l\'input est vide), `sortir()` (sur `mouseleave`) remet `null`.',
        starter: "import { Directive, Input, HostBinding, HostListener } from '@angular/core';\n\n" + R`@Directive({ selector: '[appSurligner]', standalone: true })
export class SurlignerDirective {
  @Input() appSurligner = 'yellow';
  @HostBinding('style.backgroundColor') fond: string | null = null;

  @HostListener('mouseenter') entrer(): void {}

  @HostListener('mouseleave') sortir(): void {}
}
`,
        sol: "import { Directive, Input, HostBinding, HostListener } from '@angular/core';\n\n" + R`@Directive({ selector: '[appSurligner]', standalone: true })
export class SurlignerDirective {
  @Input() appSurligner = 'yellow';
  @HostBinding('style.backgroundColor') fond: string | null = null;

  @HostListener('mouseenter') entrer(): void {
    this.fond = this.appSurligner || 'yellow';
  }

  @HostListener('mouseleave') sortir(): void {
    this.fond = null;
  }
}
`,
        checks: [{ p: 'const d = new SurlignerDirective();\nd.entrer();', e: 'd.fond', x: 'yellow' }, { p: "const d = new SurlignerDirective();\nd.appSurligner = 'pink'; d.entrer();", e: 'd.fond', x: 'pink' },
          { p: "const d = new SurlignerDirective();\nd.appSurligner = ''; d.entrer(); const a = d.fond; d.sortir();", e: '[a, d.fond]', x: ['yellow', null] }] },

      { title: 'inject() et singleton', lvl: 2, kind: 'checks', group: 'Services',
        desc: 'Créez `JournalService` (`providedIn: \'root\'`, tableau `messages`, méthode `log(m)`), puis deux composants qui l\'obtiennent avec `inject()` : `BoutonComponent` (méthode `cliquer()` qui journalise `"clic"`) et `HistoriqueComponent` (getter `nombre`). Ils doivent partager **la même instance**.',
        starter: "import { Injectable, inject } from '@angular/core';\n\n" + R`@Injectable({ providedIn: 'root' })
export class JournalService {
}

export class BoutonComponent {
  cliquer(): void {}
}

export class HistoriqueComponent {
  get nombre(): number { return 0; }
}
`,
        sol: "import { Injectable, inject } from '@angular/core';\n\n" + R`@Injectable({ providedIn: 'root' })
export class JournalService {
  messages: string[] = [];
  log(m: string): void {
    this.messages.push(m);
  }
}

export class BoutonComponent {
  private journal = inject(JournalService);
  cliquer(): void {
    this.journal.log('clic');
  }
}

export class HistoriqueComponent {
  private journal = inject(JournalService);
  get nombre(): number {
    return this.journal.messages.length;
  }
}
`,
        checks: [{ p: 'const b = new BoutonComponent();\nconst h = new HistoriqueComponent();\nconst avant = h.nombre;\nb.cliquer(); b.cliquer();', e: 'h.nombre - avant', x: 2 },
          { e: '(new BoutonComponent() as any).journal === (new HistoriqueComponent() as any).journal', x: true, label: 'même instance partagée' }] },

      { title: 'Service HTTP (client simulé)', lvl: 2, kind: 'checks', group: 'Services',
        desc: '`ProduitService` reçoit un client `http` avec `get(url): Observable`. `disponibles()` appelle `GET /api/produits` et émet les **noms** des produits en stock (`stock > 0`), triés par prix croissant. `parId(id)` appelle `GET /api/produits/<id>` et émet `null` en cas d\'erreur.',
        starter: RX + R`export interface Produit { id: number; nom: string; prix: number; stock: number; }
export interface ClientHttp { get<T>(url: string): Observable<T>; }

export class ProduitService {
  constructor(private http: ClientHttp) {}

  disponibles(): Observable<string[]> {
    return of([]);
  }

  parId(id: number): Observable<Produit | null> {
    return of(null);
  }
}
`,
        sol: RX + R`export interface Produit { id: number; nom: string; prix: number; stock: number; }
export interface ClientHttp { get<T>(url: string): Observable<T>; }

export class ProduitService {
  constructor(private http: ClientHttp) {}

  disponibles(): Observable<string[]> {
    return this.http.get<Produit[]>('/api/produits').pipe(
      map((ps) => ps.filter((p) => p.stock > 0).sort((a, b) => a.prix - b.prix).map((p) => p.nom))
    );
  }

  parId(id: number): Observable<Produit | null> {
    return this.http.get<Produit>('/api/produits/' + id).pipe(catchError(() => of(null)));
  }
}
`,
        checks: [{ p: RXP + "const appels: string[] = [];\nconst P = [{ id: 1, nom: 'Sac', prix: 25, stock: 2 }, { id: 2, nom: 'Stylo', prix: 2, stock: 0 }, { id: 3, nom: 'Cahier', prix: 3, stock: 5 }];\nconst http = { get: (url: string) => { appels.push(url); return rx.of(P); } } as any;\nconst r = await rx.firstValueFrom(new ProduitService(http).disponibles());", e: '[appels, r]', x: [['/api/produits'], ['Cahier', 'Sac']] },
          { p: RXP + "const appels: string[] = [];\nconst http = { get: (url: string) => { appels.push(url); return rx.throwError(() => new Error('404')); } } as any;\nconst r = await rx.firstValueFrom(new ProduitService(http).parId(7));", e: '[appels, r]', x: [['/api/produits/7'], null] },
          { p: RXP + "const http = { get: () => rx.of({ id: 7, nom: 'X', prix: 1, stock: 1 }) } as any;", e: '(await rx.firstValueFrom(new ProduitService(http).parId(7)))!.nom', x: 'X' }] },

      { title: 'RxJS : filter et map', lvl: 1, kind: 'checks', group: 'RxJS',
        desc: '`pairsAuCarre(source$)` renvoie un flux qui ne garde que les nombres pairs et émet leur carré.',
        starter: RX + R`export function pairsAuCarre(source$: Observable<number>): Observable<number> {
  return source$;
}
`,
        sol: RX + R`export function pairsAuCarre(source$: Observable<number>): Observable<number> {
  return source$.pipe(
    filter((n) => n % 2 === 0),
    map((n) => n * n)
  );
}
`,
        checks: [{ p: RXP, e: 'await rx.firstValueFrom(pairsAuCarre(rx.of(1, 2, 3, 4, 5, 6)).pipe(rx.toArray()))', x: [4, 16, 36] },
          { p: RXP, e: 'await rx.firstValueFrom(pairsAuCarre(rx.of(1, 3)).pipe(rx.toArray()))', x: [] }] },

      { title: 'RxJS : scan (solde courant)', lvl: 2, kind: 'checks', group: 'RxJS',
        desc: '`soldeCourant(operations$)` émet le solde après chaque opération (départ 0). Un débit qui rendrait le solde **négatif** est refusé : le solde reste inchangé (mais est quand même émis).',
        starter: RX + R`export function soldeCourant(operations$: Observable<number>): Observable<number> {
  return operations$;
}
`,
        sol: RX + R`export function soldeCourant(operations$: Observable<number>): Observable<number> {
  return operations$.pipe(scan((solde, op) => (solde + op < 0 ? solde : solde + op), 0));
}
`,
        checks: [{ p: RXP, e: 'await rx.firstValueFrom(soldeCourant(rx.of(100, -30, 50)).pipe(rx.toArray()))', x: [100, 70, 120] },
          { p: RXP, e: 'await rx.firstValueFrom(soldeCourant(rx.of(50, -80, 20, -70)).pipe(rx.toArray()))', x: [50, 50, 70, 0] }] },

      { title: 'RxJS : combineLatest', lvl: 2, kind: 'checks', group: 'RxJS',
        desc: '`prixTTC(prixHT$, taux$)` émet `prixHT × (1 + taux)` arrondi à 2 décimales, à chaque fois que l\'un des deux flux change (une fois que les deux ont émis).',
        starter: "import { Observable, combineLatest } from 'rxjs';\nimport { map } from 'rxjs/operators';\n\n" + R`export function prixTTC(prixHT$: Observable<number>, taux$: Observable<number>): Observable<number> {
  return prixHT$;
}
`,
        sol: "import { Observable, combineLatest } from 'rxjs';\nimport { map } from 'rxjs/operators';\n\n" + R`export function prixTTC(prixHT$: Observable<number>, taux$: Observable<number>): Observable<number> {
  return combineLatest([prixHT$, taux$]).pipe(map(([p, t]) => Math.round(p * (1 + t) * 100) / 100));
}
`,
        checks: [{ p: RXP + 'const p = new rx.BehaviorSubject(100);\nconst t = new rx.BehaviorSubject(0.2);\nconst vus: number[] = [];\nprixTTC(p, t).subscribe((v) => vus.push(v));\nt.next(0.055); p.next(10);', e: 'vus', x: [120, 105.5, 10.55] },
          { p: RXP + 'const p = new rx.Subject();\nconst t = new rx.Subject();\nconst vus: number[] = [];\nprixTTC(p, t).subscribe((v) => vus.push(v));\np.next(50);', e: 'vus', x: [], label: 'rien tant que le taux n\'est pas connu' }] },

      { title: 'RxJS : recherche avec switchMap', lvl: 3, kind: 'checks', group: 'RxJS',
        desc: '`rechercher(termes$, api)` : nettoie chaque terme (`trim`), ignore ceux de moins de 2 caractères, ignore les répétitions consécutives (`distinctUntilChanged`), puis appelle `api(terme)` en **annulant** la recherche précédente si un nouveau terme arrive (`switchMap`).',
        starter: "import { Observable } from 'rxjs';\nimport { map, filter, distinctUntilChanged, switchMap } from 'rxjs/operators';\n\n" + R`export function rechercher(termes$: Observable<string>, api: (t: string) => Observable<string[]>): Observable<string[]> {
  return termes$ as any;
}
`,
        sol: "import { Observable } from 'rxjs';\nimport { map, filter, distinctUntilChanged, switchMap } from 'rxjs/operators';\n\n" + R`export function rechercher(termes$: Observable<string>, api: (t: string) => Observable<string[]>): Observable<string[]> {
  return termes$.pipe(
    map((t) => t.trim()),
    filter((t) => t.length >= 2),
    distinctUntilChanged(),
    switchMap((t) => api(t))
  );
}
`,
        checks: [{ p: RXP + "const termes = new rx.Subject();\nconst vus: string[][] = [];\nrechercher(termes, (t) => rx.of([t.toUpperCase()])).subscribe((r) => vus.push(r));\n['a', 'an', 'an', ' an ', 'ang'].forEach((t) => termes.next(t));", e: 'vus', x: [['AN'], ['ANG']] },
          { p: RXP + "const termes = new rx.Subject();\nconst sujets: Record<string, any> = {};\nconst vus: string[][] = [];\nrechercher(termes, (t) => (sujets[t] = new rx.Subject())).subscribe((r) => vus.push(r));\ntermes.next('ab'); termes.next('abc');\nsujets['ab'].next(['vieux']); sujets['abc'].next(['neuf']);", e: 'vus', x: [['neuf']], label: 'la requête précédente est annulée' }] },

      { title: 'RxJS : retry et catchError', lvl: 2, kind: 'checks', group: 'RxJS',
        desc: '`chargerAvecRepli(source$, repli)` : réessaie **2 fois** en cas d\'erreur (3 tentatives au total), puis émet la valeur `repli` au lieu de propager l\'erreur.',
        starter: "import { Observable, of } from 'rxjs';\nimport { retry, catchError } from 'rxjs/operators';\n\n" + R`export function chargerAvecRepli<T>(source$: Observable<T>, repli: T): Observable<T> {
  return source$;
}
`,
        sol: "import { Observable, of } from 'rxjs';\nimport { retry, catchError } from 'rxjs/operators';\n\n" + R`export function chargerAvecRepli<T>(source$: Observable<T>, repli: T): Observable<T> {
  return source$.pipe(
    retry(2),
    catchError(() => of(repli))
  );
}
`,
        checks: [{ p: RXP + "let essais = 0;\nconst src = rx.defer(() => { essais++; return rx.throwError(() => new Error('réseau')); });\nconst r = await rx.firstValueFrom(chargerAvecRepli(src, 'hors ligne'));", e: '[r, essais]', x: ['hors ligne', 3] },
          { p: RXP + "let n = 0;\nconst src = rx.defer(() => (++n < 3 ? rx.throwError(() => new Error('x')) : rx.of('ok')));", e: 'await rx.firstValueFrom(chargerAvecRepli(src, \'repli\'))', x: 'ok', label: 'succès à la 3e tentative' }] },

      { title: 'Validateur : mot de passe fort', lvl: 2, kind: 'checks', group: 'Formulaires',
        desc: 'Écrivez le validateur `motDePasseFort(control)`. Valeur vide → `null` (c\'est le rôle de `Validators.required`). Sinon, renvoie un objet avec les clés manquantes parmi `longueur` (< 8 caractères), `majuscule`, `chiffre` (valeur `true`), ou `null` si tout est bon.',
        starter: "import { AbstractControl, ValidationErrors } from '@angular/forms';\n\n" + R`export function motDePasseFort(control: AbstractControl): ValidationErrors | null {
  return null;
}
`,
        sol: "import { AbstractControl, ValidationErrors } from '@angular/forms';\n\n" + R`export function motDePasseFort(control: AbstractControl): ValidationErrors | null {
  const v: string = control.value || '';
  if (!v) return null;
  const erreurs: ValidationErrors = {};
  if (v.length < 8) erreurs['longueur'] = true;
  if (!/[A-Z]/.test(v)) erreurs['majuscule'] = true;
  if (!/[0-9]/.test(v)) erreurs['chiffre'] = true;
  return Object.keys(erreurs).length ? erreurs : null;
}
`,
        checks: [{ e: "motDePasseFort({ value: 'abc' } as any)", x: { longueur: true, majuscule: true, chiffre: true } }, { e: "motDePasseFort({ value: 'Secret12' } as any)", x: null },
          { e: "motDePasseFort({ value: '' } as any)", x: null }, { e: "motDePasseFort({ value: 'secretsecret1' } as any)", x: { majuscule: true } },
          { p: "const { FormControl } = require('@angular/forms');\nconst c = new FormControl('Abcdefgh', motDePasseFort);", e: '[c.valid, c.errors]', x: [false, { chiffre: true }] }] },

      { title: 'Validateur de groupe', lvl: 2, kind: 'checks', group: 'Formulaires',
        desc: '`motsDePasseIdentiques(groupe)` : validateur à placer sur un `FormGroup` contenant `mdp` et `confirmation`. Renvoie `{ differents: true }` si les deux valeurs diffèrent, sinon `null`.',
        starter: "import { AbstractControl, ValidationErrors } from '@angular/forms';\n\n" + R`export function motsDePasseIdentiques(groupe: AbstractControl): ValidationErrors | null {
  return null;
}
`,
        sol: "import { AbstractControl, ValidationErrors } from '@angular/forms';\n\n" + R`export function motsDePasseIdentiques(groupe: AbstractControl): ValidationErrors | null {
  const mdp = groupe.get('mdp')?.value;
  const confirmation = groupe.get('confirmation')?.value;
  return mdp === confirmation ? null : { differents: true };
}
`,
        checks: [{ p: "const { FormGroup, FormControl } = require('@angular/forms');\nconst g = new FormGroup({ mdp: new FormControl('a'), confirmation: new FormControl('b') }, motsDePasseIdentiques);", e: 'g.errors', x: { differents: true } },
          { p: "const { FormGroup, FormControl } = require('@angular/forms');\nconst g = new FormGroup({ mdp: new FormControl('a'), confirmation: new FormControl('b') }, motsDePasseIdentiques);\ng.get('confirmation').setValue('a');", e: '[g.errors, g.valid]', x: [null, true] }] },

      { title: 'Fabrique de validateur', lvl: 2, kind: 'checks', group: 'Formulaires',
        desc: '`motsInterdits(liste)` **renvoie** un validateur. Celui-ci renvoie `{ interdit: mot }` pour le premier mot de la liste contenu dans la valeur (casse ignorée), sinon `null`.',
        starter: "import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';\n\n" + R`export function motsInterdits(liste: string[]): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => null;
}
`,
        sol: "import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';\n\n" + R`export function motsInterdits(liste: string[]): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const v = String(control.value || '').toLowerCase();
    const trouve = liste.find((m) => v.includes(m.toLowerCase()));
    return trouve ? { interdit: trouve } : null;
  };
}
`,
        checks: [{ e: "motsInterdits(['admin', 'root'])({ value: 'SuperAdmin' } as any)", x: { interdit: 'admin' } }, { e: "motsInterdits(['admin'])({ value: 'ana' } as any)", x: null },
          { p: "const { FormControl } = require('@angular/forms');\nconst c = new FormControl('root42', [motsInterdits(['root'])]);", e: "c.hasError('interdit')", x: true }] },

      { title: 'Formulaire d\'inscription', lvl: 2, kind: 'checks', group: 'Formulaires',
        desc: '`creerFormulaireInscription()` renvoie un `FormGroup` : `pseudo` ("" ; requis, 3 caractères min.), `email` ("" ; requis, format e-mail), `age` (`null` ; requis, minimum 18).',
        starter: "import { FormGroup, FormControl, Validators } from '@angular/forms';\n\n" + R`export function creerFormulaireInscription(): FormGroup {
  return new FormGroup({});
}
`,
        sol: "import { FormGroup, FormControl, Validators } from '@angular/forms';\n\n" + R`export function creerFormulaireInscription(): FormGroup {
  return new FormGroup({
    pseudo: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    age: new FormControl<number | null>(null, [Validators.required, Validators.min(18)]),
  });
}
`,
        checks: [{ e: 'creerFormulaireInscription().value', x: { pseudo: '', email: '', age: null } }, { e: 'creerFormulaireInscription().valid', x: false },
          { p: "const f = creerFormulaireInscription();\nf.get('pseudo')!.setValue('ana'); f.get('email')!.setValue('ana@mail.fr'); f.get('age')!.setValue(30);", e: 'f.valid', x: true },
          { p: "const f = creerFormulaireInscription();\nf.get('pseudo')!.setValue('al'); f.get('email')!.setValue('pas-un-mail'); f.get('age')!.setValue(16);", e: "[f.get('pseudo')!.hasError('minlength'), f.get('email')!.hasError('email'), f.get('age')!.hasError('min')]", x: [true, true, true] }] },

      { title: 'Guard d\'authentification et de rôle', lvl: 2, kind: 'checks', group: 'Routage',
        desc: '`RoleGuard.canActivate(rolesRequis)` : si personne n\'est connecté (`auth.utilisateur === null`), redirige vers `["/connexion"]` et renvoie `false` ; si des rôles sont requis et que l\'utilisateur n\'en a aucun, redirige vers `["/interdit"]` et renvoie `false` ; sinon `true`.',
        starter: "import { Injectable } from '@angular/core';\nimport { Router } from '@angular/router';\n\n" + R`@Injectable({ providedIn: 'root' })
export class AuthService {
  utilisateur: { nom: string; roles: string[] } | null = null;
}

@Injectable({ providedIn: 'root' })
export class RoleGuard {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(rolesRequis: string[]): boolean {
    return true;
  }
}
`,
        sol: "import { Injectable } from '@angular/core';\nimport { Router } from '@angular/router';\n\n" + R`@Injectable({ providedIn: 'root' })
export class AuthService {
  utilisateur: { nom: string; roles: string[] } | null = null;
}

@Injectable({ providedIn: 'root' })
export class RoleGuard {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(rolesRequis: string[]): boolean {
    const u = this.auth.utilisateur;
    if (!u) {
      this.router.navigate(['/connexion']);
      return false;
    }
    if (rolesRequis.length > 0 && !rolesRequis.some((r) => u.roles.includes(r))) {
      this.router.navigate(['/interdit']);
      return false;
    }
    return true;
  }
}
`,
        checks: [{ p: "const { Router } = require('@angular/router');\nconst router = new Router();\nconst g = new RoleGuard(new AuthService(), router);\nconst ok = g.canActivate([]);", e: '[ok, router.last]', x: [false, ['/connexion']] },
          { p: "const { Router } = require('@angular/router');\nconst router = new Router();\nconst auth = new AuthService();\nauth.utilisateur = { nom: 'ana', roles: ['admin'] };", e: "new RoleGuard(auth, router).canActivate(['admin', 'editeur'])", x: true },
          { p: "const { Router } = require('@angular/router');\nconst router = new Router();\nconst auth = new AuthService();\nauth.utilisateur = { nom: 'bob', roles: ['lecteur'] };\nconst ok = new RoleGuard(auth, router).canActivate(['admin']);", e: '[ok, router.last]', x: [false, ['/interdit']] },
          { p: "const { Router } = require('@angular/router');\nconst auth = new AuthService();\nauth.utilisateur = { nom: 'bob', roles: [] };", e: 'new RoleGuard(auth, new Router()).canActivate([])', x: true }] },

      { title: 'Correspondance de routes', lvl: 3, kind: 'checks', group: 'Routage',
        desc: 'Écrivez `correspondre(motif, url)` comme le fait le routeur : segments séparés par `/` (slashs de début/fin ignorés), un segment `:nom` capture la valeur. Renvoie l\'objet des paramètres ou `null` si l\'URL ne correspond pas. Le motif `**` correspond à tout (`{}`).',
        starter: R`export function correspondre(motif: string, url: string): Record<string, string> | null {
  return null;
}
`,
        sol: R`export function correspondre(motif: string, url: string): Record<string, string> | null {
  if (motif === '**') return {};
  const decouper = (s: string) => s.split('/').filter((x) => x.length > 0);
  const m = decouper(motif);
  const u = decouper(url);
  if (m.length !== u.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < m.length; i++) {
    if (m[i].startsWith(':')) params[m[i].slice(1)] = u[i];
    else if (m[i] !== u[i]) return null;
  }
  return params;
}
`,
        checks: [{ e: "correspondre('produits/:id', 'produits/42')", x: { id: '42' } }, { e: "correspondre('produits/:id', 'produits')", x: null },
          { e: "correspondre('/a/:x/b/:y/', 'a/1/b/2')", x: { x: '1', y: '2' } }, { e: "correspondre('a/:x', 'b/1')", x: null }, { e: "correspondre('**', 'nimporte/quoi')", x: {} }, { e: "correspondre('', '/')", x: {} }] },

      { title: 'Intercepteur : jeton d\'authentification', lvl: 2, kind: 'checks', group: 'Routage',
        desc: '`ajouterJeton(req, jeton)` : renvoie une **nouvelle** requête dont les `headers` contiennent `Authorization: "Bearer <jeton>"`. Si `jeton` est `null` ou si l\'URL commence par `/public`, renvoie la requête **d\'origine** sans la copier. La requête reçue ne doit jamais être modifiée (comme `req.clone()` dans Angular).',
        starter: R`export interface Requete { url: string; headers: Record<string, string>; }

export function ajouterJeton(req: Requete, jeton: string | null): Requete {
  return req;
}
`,
        sol: R`export interface Requete { url: string; headers: Record<string, string>; }

export function ajouterJeton(req: Requete, jeton: string | null): Requete {
  if (!jeton || req.url.startsWith('/public')) return req;
  return { ...req, headers: { ...req.headers, Authorization: 'Bearer ' + jeton } };
}
`,
        checks: [{ e: "ajouterJeton({ url: '/api/moi', headers: { Accept: 'json' } }, 'abc').headers", x: { Accept: 'json', Authorization: 'Bearer abc' } },
          { p: "const r = { url: '/api/moi', headers: {} as Record<string, string> };\najouterJeton(r, 'abc');", e: 'r.headers', x: {}, label: 'requête d\'origine intacte' },
          { p: "const r = { url: '/public/logo.png', headers: {} };", e: "ajouterJeton(r, 'abc') === r", x: true }, { p: "const r = { url: '/api', headers: {} };", e: 'ajouterJeton(r, null) === r', x: true }] },

      { title: 'Liaisons de données', lvl: 1, q: 'Quelle syntaxe réalise une liaison **bidirectionnelle** dans un template Angular ?', opts: ['´{{ nom }}´', '´[value]="nom"´', '´(input)="nom = $event"´', '´[(ngModel)]="nom"´'], ans: 3,
        explain: '´[(…)]´ (« banana in a box ») combine ´[propriété]´ (classe → vue) et ´(événement)´ (vue → classe).' },
      { title: 'Constructeur ou ngOnInit', lvl: 1, q: 'Où charger les données initiales d\'un composant ?', opts: ['Dans le constructeur', 'Dans ´ngOnInit´', 'Dans ´ngOnDestroy´', 'Dans le template'], ans: 1,
        explain: 'Le constructeur sert à l\'injection. Dans ´ngOnInit´, les ´@Input´ sont déjà renseignés.' },
      { title: 'providedIn: \'root\'', lvl: 1, q: 'Que signifie ´@Injectable({ providedIn: \'root\' })´ ?', opts: ['Le service n\'est accessible qu\'au composant racine', 'Une instance unique du service est partagée dans toute l\'application (et retirée du build si inutilisée)', 'Une nouvelle instance par composant', 'Le service s\'exécute côté serveur'], ans: 1,
        explain: 'Pour une instance par composant, on le déclare dans ´providers: [...]´ du composant.' },
      { title: 'Le pipe async', lvl: 1, q: 'Quel est l\'avantage de ´{{ produits$ | async }}´ dans un template ?', opts: ['Il rend la requête plus rapide', 'Il s\'abonne à l\'Observable et se désabonne automatiquement à la destruction du composant', 'Il met les données en cache sur le disque', 'Il convertit un tableau en Observable'], ans: 1,
        explain: 'Pas de ´subscribe´ manuel ni de fuite mémoire.' },
      { title: 'Observable ou Promise', lvl: 2, q: 'Quelles affirmations sont vraies pour un Observable (par opposition à une Promise) ?', opts: ['Il peut émettre plusieurs valeurs dans le temps', 'Il est paresseux : rien ne s\'exécute avant ´subscribe´', 'Il peut être annulé (´unsubscribe´)', 'Il s\'exécute immédiatement à sa création'], ans: [0, 1, 2],
        explain: 'Une Promise est « eager » (lancée à la création), résout **une** valeur et ne s\'annule pas.' },
      { title: 'Stratégie OnPush', lvl: 3, q: 'Avec ´changeDetection: ChangeDetectionStrategy.OnPush´, quand un composant est-il re-vérifié ?', opts: ['À chaque événement de l\'application', 'Quand la **référence** d\'un ´@Input´ change, sur un événement de son propre template, quand un signal lu change ou via le pipe async', 'Jamais', 'Toutes les secondes'], ans: 1,
        explain: 'D\'où l\'importance des mises à jour **immuables** : modifier un objet en place ne change pas sa référence.' },
      { title: 'track dans @for', lvl: 2, q: 'À quoi sert ´track p.id´ dans ´@for (p of produits; track p.id)´ ?', opts: ['À trier la liste', 'À identifier chaque élément pour ne recréer dans le DOM que ceux qui ont changé', 'À filtrer les doublons', 'À journaliser les clics'], ans: 1,
        explain: 'Équivalent de ´trackBy´ avec ´*ngFor´ et de ´key´ en React.' },
      { title: 'computed()', lvl: 2, q: 'Que fait ´computed(() => this.prix() * this.qte())´ ?', opts: ['Il exécute le calcul une seule fois', 'Il crée un signal en lecture seule recalculé (paresseusement, avec mémorisation) quand ´prix´ ou ´qte´ change', 'Il crée un Observable', 'Il modifie ´prix´'], ans: 1,
        explain: 'Les dépendances sont suivies automatiquement : les signaux lus pendant le calcul.' },
      { title: 'Que émet ce flux ?', lvl: 2, kind: 'text', q: 'Quelles valeurs émet ce flux ? (séparées par une espace)', code: "of(1, 2, 3).pipe(\n  map((x) => x * 10),\n  filter((x) => x > 10)\n)", codeLang: 'ts',
        ans: ['20 30', '20, 30', '20,30', '[20, 30]', '[20,30]'], explain: '´map´ donne 10, 20, 30 ; ´filter´ ne garde que 20 et 30.' },
    ],
  });
})();
