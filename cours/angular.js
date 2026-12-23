/* Leçons Angular. ${D} insère un « $ » dans les R`...`. */
(function () {
  const R = String.raw;
  const D = '$';
  RD.lessons('angular', [
    { t: 'Angular : un framework complet', md: R`
### Ce qu'apporte Angular
Là où React est une bibliothèque d'affichage qu'on complète, **Angular** est un **framework complet**, maintenu par Google, qui fournit tout : composants, routage, formulaires, client HTTP, injection de dépendances, tests, outil en ligne de commande. Il est écrit en **TypeScript** et très utilisé dans les grandes entreprises pour des applications métier.

### Le CLI
´´´bash
npm install -g @angular/cli
ng new boutique            # crée le projet
ng serve                   # serveur de développement : http://localhost:4200
ng generate component produits/carte-produit   # ou : ng g c ...
ng generate service produits/produit
ng build                   # version optimisée pour la production (dossier dist/)
ng test
´´´

### La structure d'un composant
´´´ts
import { Component, input, output } from "@angular/core";
import { CurrencyPipe } from "@angular/common";

@Component({
  selector: "app-carte-produit",          // la balise HTML : <app-carte-produit>
  standalone: true,                       // (par défaut depuis Angular 19)
  imports: [CurrencyPipe],                // ce que le gabarit utilise
  template: ´
    <div class="carte">
      <h3>{{ produit().nom }}</h3>
      <p>{{ produit().prix | currency:'EUR' }}</p>
      <button (click)="ajouter.emit(produit())">Ajouter</button>
    </div>
  ´,
  styleUrl: "./carte-produit.component.css",   // styles isolés au composant
})
export class CarteProduitComponent {
  produit = input.required<Produit>();    // donnée reçue du parent
  ajouter = output<Produit>();            // événement envoyé au parent
}
´´´
Un composant = une **classe TypeScript** (données et logique) + un **gabarit HTML** + des **styles**. Le décorateur ´@Component´ relie le tout.

>? Angular a beaucoup évolué : les versions récentes (17 à 20) utilisent des composants **standalone** (plus de ´NgModule´ obligatoire), les **signaux** et une nouvelle syntaxe de gabarit (´@if´, ´@for´). Vous croiserez encore l'ancienne syntaxe (´*ngIf´, ´@Input()´, NgModules) dans beaucoup de projets existants : les deux sont présentées ici.

>+ Angular = framework complet en TypeScript. Un composant = classe + gabarit + styles, déclaré par ´@Component´ avec un ´selector´. ´ng new / serve / generate / build´.
` },

    { t: 'Les gabarits et la liaison de données', md: R`
### Les quatre formes de liaison
| Syntaxe | Sens | Exemple |
|---|---|---|
| ´{{ expression }}´ | interpolation : afficher une valeur | ´{{ produit.nom }}´ |
| ´[propriete]="expr"´ | lier une propriété (composant → DOM) | ´[disabled]="!valide"´, ´[src]="url"´ |
| ´(evenement)="instruction"´ | écouter un événement (DOM → composant) | ´(click)="ajouter()"´ |
| ´[(ngModel)]="champ"´ | liaison **bidirectionnelle** | un champ de formulaire synchronisé |

´´´html
<input [value]="recherche()" (input)="recherche.set($event.target.value)" />
<button [class.actif]="estActif" (click)="basculer()">Filtre</button>
<img [src]="produit.image" [alt]="produit.nom" />
´´´

### Le flux de contrôle (Angular 17+)
´´´html
@if (produits().length > 0) {
  <ul>
    @for (p of produits(); track p.id) {
      <li>{{ p.nom }} — {{ p.prix | currency:'EUR' }}</li>
    } @empty {
      <li>Aucun produit</li>
    }
  </ul>
} @else {
  <p>Chargement…</p>
}

@switch (statut) {
  @case ('livrée') { <span class="ok">Livrée</span> }
  @default { <span>{{ statut }}</span> }
}
´´´
´track´ est obligatoire dans ´@for´ : il identifie chaque élément (comme les ´key´ de React) pour ne mettre à jour que ce qui change.

Ancienne syntaxe équivalente, encore très répandue :
´´´html
<li *ngFor="let p of produits; trackBy: parId">{{ p.nom }}</li>
<p *ngIf="erreur; else ok">{{ erreur }}</p>
´´´

### Les pipes : formater à l'affichage
´´´html
{{ prix | currency:'EUR' }}        {{ date | date:'dd/MM/yyyy' }}
{{ nom | uppercase }}              {{ ratio | percent:'1.0-1' }}
{{ objet | json }}                 {{ flux$ | async }}
´´´
On peut écrire ses propres pipes (´@Pipe´) : une fonction pure de transformation.

### Communication parent ↔ enfant
´´´html
<!-- parent -->
<app-carte-produit [produit]="p" (ajouter)="onAjouter($event)" />
´´´
Les données descendent par les **inputs**, les événements remontent par les **outputs** (´$event´ contient la valeur émise). Comme en React, le flux est à sens unique.

>! Les expressions de gabarit doivent rester simples et sans effet de bord : elles sont réévaluées souvent. Pas d'appel de méthode coûteuse dans ´{{ }}´ ; préférez un signal calculé (´computed´) ou un pipe.

>+ ´{{ }}´ afficher, ´[prop]´ lier une propriété, ´(event)´ écouter, ´[(ngModel)]´ bidirectionnel. ´@if / @for (track) / @switch´. Pipes pour formater. Inputs vers le bas, outputs vers le haut.
` },

    { t: 'L\'état avec les signaux', md: R`
### Un signal : une valeur qui prévient quand elle change
´´´ts
import { signal, computed, effect } from "@angular/core";

export class PanierComponent {
  lignes = signal<Ligne[]>([]);                         // état modifiable
  total = computed(() =>                                // valeur dérivée, recalculée automatiquement
    this.lignes().reduce((s, l) => s + l.prix * l.quantite, 0));
  nbArticles = computed(() => this.lignes().length);

  constructor() {
    effect(() => console.log("Total :", this.total()));   // réaction (journal, stockage local…)
  }

  ajouter(l: Ligne) {
    this.lignes.update(ls => [...ls, l]);    // nouvelle valeur à partir de l'ancienne
  }
  vider() {
    this.lignes.set([]);
  }
}
´´´
´´´html
<p>{{ nbArticles() }} articles — {{ total() | currency:'EUR' }}</p>
´´´
- **Lire** un signal = l'**appeler** : ´lignes()´.
- ´set(v)´ remplace, ´update(fn)´ calcule à partir de l'ancienne valeur.
- ´computed´ : valeur dérivée, mise en cache, recalculée seulement quand ses dépendances changent.
- ´effect´ : effet de bord quand des signaux changent (à utiliser avec parcimonie).

>! Comme avec React, ne modifiez pas un tableau ou un objet contenu dans un signal (´this.lignes().push(l)´) : Angular ne saurait pas qu'il a changé. Créez une nouvelle valeur avec ´update´.

### La détection des changements
Angular doit savoir quand remettre l'affichage à jour. Historiquement, la bibliothèque **zone.js** interceptait tous les événements asynchrones et revérifiait toute l'arborescence. Avec les signaux, Angular sait **précisément** quels composants dépendent de quelle valeur : c'est plus rapide et prévisible, et les applications récentes peuvent se passer de zone.js (mode « zoneless »).

La stratégie ´changeDetection: ChangeDetectionStrategy.OnPush´ limite les vérifications d'un composant aux changements de ses inputs, de ses signaux et à ses événements : c'est la bonne pratique par défaut.

>+ ´signal()´ pour l'état, lire en appelant ´s()´, modifier par ´set´ / ´update´ (sans muter). ´computed()´ pour les valeurs dérivées. ´effect()´ pour les effets. ´OnPush´ par défaut.
` },

    { t: 'Services et injection de dépendances', md: R`
### Pourquoi des services ?
Un composant s'occupe de l'**affichage**. Tout le reste (appels HTTP, règles métier, état partagé entre écrans, journalisation) va dans des **services** : des classes réutilisables, injectées là où on en a besoin.
´´´ts
import { Injectable, inject, signal, computed } from "@angular/core";
import { HttpClient } from "@angular/common/http";

@Injectable({ providedIn: "root" })          // une seule instance pour toute l'application
export class PanierService {
  private http = inject(HttpClient);
  private _lignes = signal<Ligne[]>([]);
  readonly lignes = this._lignes.asReadonly();   // exposé en lecture seule
  readonly total = computed(() => this._lignes().reduce((s, l) => s + l.prix * l.quantite, 0));

  ajouter(l: Ligne) { this._lignes.update(ls => [...ls, l]); }
  valider() { return this.http.post<Commande>("/api/commandes", { lignes: this._lignes() }); }
}
´´´
´´´ts
@Component({ ... })
export class EntetePanier {
  panier = inject(PanierService);          // Angular fournit l'instance
}
´´´

### L'injection de dépendances (DI)
Une classe **déclare** ce dont elle a besoin ; l'**injecteur** d'Angular crée les instances et les fournit. Avantages :
- une seule instance partagée (état commun à plusieurs composants) ;
- en test, on fournit un faux service : ´providers: [{ provide: PanierService, useValue: fauxPanier }]´ ;
- on peut changer d'implémentation sans toucher aux composants.

| Où le fournir | Portée |
|---|---|
| ´providedIn: "root"´ | une instance pour toute l'application (le cas courant) |
| ´providers: [...]´ d'un composant | une instance par instance de ce composant et ses enfants |
| ´providers´ d'une route | une instance pour cette partie de l'application |

On peut injecter avec la fonction ´inject()´ (moderne) ou par le constructeur : ´constructor(private panier: PanierService) {}´.

### Le client HTTP
´´´ts
// app.config.ts
export const appConfig = { providers: [provideHttpClient(withInterceptors([authInterceptor]))] };

// un intercepteur : ajouter le jeton à toutes les requêtes
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const jeton = inject(AuthService).jeton();
  return next(jeton ? req.clone({ setHeaders: { Authorization: ´Bearer ${D}{jeton}´ } }) : req);
};
´´´
´HttpClient´ renvoie des **Observables** (leçon suivante) ; les données JSON sont typées : ´http.get<Produit[]>("/api/produits")´.

>+ La logique et l'état partagé vont dans des services ´@Injectable({ providedIn: "root" })´. ´inject(Service)´ pour les obtenir. La DI facilite le partage et les tests. ´HttpClient´ + intercepteurs pour les appels API.
` },

    { t: 'RxJS et les Observables', md: R`
### Un flux de valeurs dans le temps
Une promesse donne **une** valeur, une fois. Un **Observable** peut émettre **plusieurs** valeurs dans le temps (frappes au clavier, messages WebSocket, minuteur), puis se terminer ou échouer. Il est **paresseux** : rien ne se passe tant que personne ne s'**abonne**.
´´´ts
import { interval, map, filter, take } from "rxjs";

interval(1000).pipe(          // 0, 1, 2, 3… chaque seconde
  filter(n => n % 2 === 0),
  map(n => n * 10),
  take(3),                    // s'arrête après 3 valeurs
).subscribe({
  next: v => console.log(v),  // 0, 20, 40
  error: e => console.error(e),
  complete: () => console.log("fini"),
});
´´´
Par convention, une variable qui contient un Observable finit par ´$´ : ´produits$´.

### Les opérateurs essentiels
| Opérateur | Rôle |
|---|---|
| ´map´, ´filter´, ´tap´ | transformer, filtrer, observer sans modifier |
| ´debounceTime(300)´ | attendre une pause dans les émissions (recherche pendant la frappe) |
| ´distinctUntilChanged()´ | ignorer une valeur identique à la précédente |
| ´switchMap´ | pour chaque valeur, lancer un nouvel Observable et **annuler le précédent** |
| ´mergeMap´, ´concatMap´, ´exhaustMap´ | en parallèle / à la suite / ignorer tant que le précédent n'est pas fini |
| ´catchError´, ´retry´ | gérer les erreurs |
| ´combineLatest´, ´forkJoin´ | combiner plusieurs flux |
| ´startWith´, ´scan´, ´shareReplay´ | valeur initiale, accumuler, partager le résultat |

### L'exemple classique : la recherche
´´´ts
resultats$ = this.recherche.valueChanges.pipe(
  debounceTime(300),                 // attend que l'utilisateur arrête de taper
  map(t => t.trim()),
  distinctUntilChanged(),            // pas de requête si le texte n'a pas changé
  switchMap(t => t.length < 2 ? of([]) : this.api.chercher(t).pipe(
    catchError(() => of([])),        // une erreur ne doit pas tuer le flux
  )),
);
´´´
´switchMap´ annule la requête précédente si l'utilisateur tape encore : on n'affiche jamais un résultat périmé arrivé en retard.

### Se désabonner
>! Un abonnement oublié continue de tourner après la destruction du composant : fuites mémoire, requêtes inutiles, effets fantômes. Solutions, de la meilleure à la plus manuelle :
- le pipe ´async´ dans le gabarit (´{{ resultats$ | async }}´), qui s'abonne et se désabonne seul ;
- ´toSignal(obs$)´ pour convertir en signal ;
- ´takeUntilDestroyed()´ dans le composant ;
- ´subscription.unsubscribe()´ dans ´ngOnDestroy´.

(Les requêtes ´HttpClient´ se terminent d'elles-mêmes après la réponse, mais les flux longs, comme ´valueChanges´ ou ´interval´, non.)

### Subjects : des Observables qu'on alimente soi-même
´BehaviorSubject´ garde la dernière valeur et la donne immédiatement à chaque nouvel abonné : c'était le moyen classique de partager un état dans un service, aujourd'hui souvent remplacé par les signaux.

### Signaux ou RxJS ?
- **Signaux** : l'**état** et les valeurs dérivées affichées.
- **RxJS** : les **événements dans le temps** et l'asynchrone complexe (debounce, annulation, combinaison de flux, WebSocket).
- Passerelles : ´toSignal()´ et ´toObservable()´.

>+ Observable = flux paresseux de valeurs, activé par ´subscribe´. ´pipe´ + opérateurs : ´map´, ´filter´, ´debounceTime´, ´distinctUntilChanged´, ´switchMap´, ´catchError´. Toujours se désabonner (pipe ´async´, ´toSignal´, ´takeUntilDestroyed´). Signaux pour l'état, RxJS pour les événements.
` },

    { t: 'Formulaires, routage et cycle de vie', md: R`
### Les formulaires réactifs
´´´ts
import { FormBuilder, Validators, ReactiveFormsModule } from "@angular/forms";

export class InscriptionComponent {
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    motDePasse: ["", [Validators.required, Validators.minLength(8)]],
    age: [18, Validators.min(16)],
  });
  envoyer() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    console.log(this.form.getRawValue());   // { email, motDePasse, age } typé
  }
}
´´´
´´´html
<form [formGroup]="form" (ngSubmit)="envoyer()">
  <input formControlName="email" type="email" />
  @if (form.controls.email.touched && form.controls.email.hasError('email')) {
    <small class="erreur">Adresse invalide</small>
  }
  <button [disabled]="form.invalid">Créer le compte</button>
</form>
´´´
Le modèle du formulaire est dans la classe : validation, valeurs et états (´valid´, ´touched´, ´dirty´) sont testables et typés. Les **formulaires pilotés par le gabarit** (´[(ngModel)]´) conviennent aux cas très simples.

### Le routage
´´´ts
export const routes: Routes = [
  { path: "", component: AccueilComponent },
  { path: "produits/:id", component: FicheProduitComponent },
  { path: "admin", canActivate: [adminGuard],
    loadComponent: () => import("./admin/admin.component").then(m => m.AdminComponent) },   // chargé à la demande
  { path: "**", component: IntrouvableComponent },
];
´´´
´´´html
<a routerLink="/produits/42" routerLinkActive="actif">Voir</a>
<router-outlet />       <!-- là où s'affiche le composant de la route -->
´´´
´´´ts
id = inject(ActivatedRoute).snapshot.paramMap.get("id");
inject(Router).navigate(["/panier"]);
export const adminGuard: CanActivateFn = () => inject(AuthService).estAdmin();
´´´
Le **chargement à la demande** (lazy loading) ne télécharge le code d'une section qu'au moment où l'utilisateur y va. Les **guards** protègent l'accès côté interface (le backend doit toujours vérifier aussi).

### Le cycle de vie d'un composant
| Méthode | Moment |
|---|---|
| ´constructor´ | création : injection seulement |
| ´ngOnInit´ | après réception des premiers inputs : initialisation, chargement |
| ´ngOnChanges´ | à chaque changement d'input |
| ´ngAfterViewInit´ | quand la vue (et les enfants) est affichée : accès au DOM via ´viewChild´ |
| ´ngOnDestroy´ | avant la destruction : nettoyage (désabonnements, minuteurs) |

### Tester
Les projets Angular utilisent ´TestBed´ pour créer un composant avec ses dépendances (souvent remplacées par des doublures), avec Jasmine/Karma historiquement ou Jest/Vitest aujourd'hui, et Playwright/Cypress pour les tests de bout en bout.

>+ Formulaires réactifs : ´FormBuilder´, ´Validators´, ´formControlName´, vérifier ´invalid´ avant d'envoyer. Routes avec paramètres, ´loadComponent´ pour le chargement à la demande, guards pour l'accès. ´ngOnInit´ pour initialiser, ´ngOnDestroy´ pour nettoyer.
` },
  ]);
})();
