/* Leçons React. ${D} insère un « $ » dans les R`...`. */
(function () {
  const R = String.raw;
  const D = '$';
  RD.lessons('react', [
    { t: 'Penser en composants', md: R`
### L'idée de React
Avec le DOM « à la main », on écrit **comment** modifier la page à chaque changement. Avec React, on décrit **à quoi doit ressembler l'interface pour un état donné** ; quand l'état change, React recalcule le rendu et met à jour le DOM au minimum nécessaire.

>? Formule à retenir : **UI = f(état)**. L'interface est une fonction de l'état. Vous ne touchez jamais directement au DOM : vous changez l'état, React fait le reste.

### Un composant = une fonction qui renvoie du JSX
´´´jsx
function CarteProduit({ nom, prix, enStock }) {
  return (
    <div className="carte">
      <h3>{nom}</h3>
      <p>{prix.toFixed(2)} €</p>
      {!enStock && <span className="badge">Rupture</span>}
    </div>
  );
}
´´´
- Le nom d'un composant commence par une **majuscule**.
- Le **JSX** ressemble à du HTML mais c'est du JavaScript : ´className´ au lieu de ´class´, ´htmlFor´ au lieu de ´for´, styles en objets (´style={{ color: "red" }}´), toutes les balises fermées (´<img />´).
- Entre ´{ }´, n'importe quelle **expression** JavaScript.
- Un composant renvoie **un seul** élément racine (ou un fragment ´<>...</>´).

### Les props : les paramètres d'un composant
´´´jsx
function Catalogue() {
  return (
    <section>
      <CarteProduit nom="Clavier" prix={49.9} enStock />
      <CarteProduit nom="Casque" prix={89} enStock={false} />
    </section>
  );
}
´´´
Les props descendent du parent vers l'enfant. Elles sont **en lecture seule** : un composant ne modifie jamais ses props.

´children´ est la prop spéciale qui contient ce qu'on place entre les balises :
´´´jsx
function Panneau({ titre, children }) {
  return <div className="panneau"><h2>{titre}</h2>{children}</div>;
}
<Panneau titre="Panier"><p>Vide pour l'instant</p></Panneau>
´´´

### Découper l'interface
Partez d'une maquette et entourez chaque zone qui a un rôle : chaque zone devient un composant (´Entete´, ´BarreRecherche´, ´ListeProduits´, ´CarteProduit´). Un bon composant fait **une** chose et se réutilise.

### Un composant doit être pur
Pour les mêmes props et le même état, il renvoie le même JSX, sans effet de bord pendant le rendu (pas d'appel réseau, pas de modification de variable extérieure). React peut appeler vos composants plusieurs fois (le mode strict de développement le fait exprès pour détecter les impuretés).

>+ UI = f(état). Un composant est une fonction à majuscule qui renvoie du JSX. Props = paramètres en lecture seule, du parent vers l'enfant ; ´children´ pour le contenu. ´className´, expressions entre ´{ }´. Rendu pur.
` },

    { t: 'L\'état et les événements', md: R`
### useState : la mémoire d'un composant
´´´jsx
import { useState } from "react";

function Compteur() {
  const [n, setN] = useState(0);        // valeur initiale 0
  return (
    <button onClick={() => setN(n + 1)}>
      Cliqué {n} fois
    </button>
  );
}
´´´
´useState´ renvoie la valeur actuelle et une fonction pour la **remplacer**. Appeler ´setN´ **redemande un rendu** : React rappelle la fonction ´Compteur´, qui lit la nouvelle valeur.

>! Une variable ordinaire (´let n = 0´) ne marche pas : elle est recréée à chaque rendu, et la modifier ne redemande pas de rendu.

### L'état est un instantané
´´´jsx
function handleClick() {
  setN(n + 1);
  setN(n + 1);     // n vaut toujours l'ancienne valeur dans ce rendu : résultat +1, pas +2
  console.log(n);  // affiche encore l'ancienne valeur
}
setN(prev => prev + 1);   // ✅ forme fonctionnelle : part de la dernière valeur
setN(prev => prev + 1);   // +2
´´´
Utilisez la **forme fonctionnelle** quand la nouvelle valeur dépend de l'ancienne.

### Ne jamais modifier l'état : le remplacer
React compare les références pour savoir ce qui a changé. Modifier un objet ou un tableau existant ne déclenche rien (ou des bugs).
´´´jsx
const [taches, setTaches] = useState([]);
taches.push(t); setTaches(taches);                       // ❌ même référence
setTaches([...taches, t]);                               // ✅ ajouter
setTaches(taches.filter(x => x.id !== id));              // ✅ retirer
setTaches(taches.map(x => x.id === id ? { ...x, fait: !x.fait } : x));   // ✅ modifier un élément
setUtilisateur({ ...utilisateur, nom: "Ana" });          // ✅ objet
´´´

### Les événements
´´´jsx
<button onClick={supprimer}>Supprimer</button>            // ✅ on passe la fonction
<button onClick={supprimer()}>Supprimer</button>          // ❌ on l'APPELLE pendant le rendu
<button onClick={() => supprimer(produit.id)}>Supprimer</button>   // ✅ avec un argument
´´´

### Formulaires contrôlés
L'état React est la **source de vérité** du champ :
´´´jsx
function Recherche({ onChercher }) {
  const [texte, setTexte] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onChercher(texte); }}>
      <input value={texte} onChange={(e) => setTexte(e.target.value)} />
      <button disabled={texte.trim() === ""}>Chercher</button>
    </form>
  );
}
´´´

### Quel état garder ?
- Le **minimum** : ne stockez pas ce qui se **calcule** à partir d'autres données (le total du panier se calcule à partir des lignes, pendant le rendu).
- Pas de doublon (ne stockez pas l'objet sélectionné **et** la liste : stockez l'**id** sélectionné).

>+ ´const [x, setX] = useState(init)´ ; ´setX´ déclenche un nouveau rendu. L'état est un instantané : ´setX(prev => ...)´ si on dépend de l'ancienne valeur. Toujours remplacer (spread, ´map´, ´filter´), jamais modifier. ´onClick={fn}´ et non ´fn()´. État minimal, le reste se calcule.
` },

    { t: 'Listes, conditions et clés', md: R`
### Afficher une liste
´´´jsx
function ListeTaches({ taches }) {
  if (taches.length === 0) return <p>Aucune tâche</p>;
  return (
    <ul>
      {taches.map(t => (
        <li key={t.id} className={t.fait ? "fait" : ""}>{t.titre}</li>
      ))}
    </ul>
  );
}
´´´

### Les clés (key)
Chaque élément d'une liste a besoin d'une ´key´ **unique et stable** parmi ses frères. React s'en sert pour savoir quel élément a été ajouté, supprimé ou déplacé, et conserver l'état de chacun.

>! N'utilisez pas l'**indice** comme clé (´key={i}´) si la liste peut être réordonnée, filtrée ou si on peut insérer au début : l'état (texte saisi, case cochée) se retrouve attaché au mauvais élément. Utilisez un identifiant de la donnée (´t.id´). Et jamais ´Math.random()´ : une nouvelle clé à chaque rendu recrée tout.

### Les conditions
´´´jsx
{estConnecte ? <Profil /> : <BoutonConnexion />}
{erreur && <p className="erreur">{erreur}</p>}
{panier.length > 0 && <Total lignes={panier} />}
´´´
>! ´{nombre && <X />}´ affiche **0** quand ´nombre´ vaut 0 (React affiche les nombres). Écrivez ´{nombre > 0 && <X />}´.

### Filtrer et trier sans état supplémentaire
´´´jsx
function Catalogue({ produits }) {
  const [filtre, setFiltre] = useState("");
  const visibles = produits
    .filter(p => p.nom.toLowerCase().includes(filtre.toLowerCase()))
    .toSorted((a, b) => a.prix - b.prix);      // calculé pendant le rendu
  return (
    <>
      <input value={filtre} onChange={e => setFiltre(e.target.value)} placeholder="Filtrer" />
      {visibles.map(p => <CarteProduit key={p.id} {...p} />)}
    </>
  );
}
´´´
´{...p}´ passe toutes les propriétés de ´p´ comme props.

>+ ´liste.map(x => <El key={x.id} />)´ ; clé unique, stable, issue des données (pas l'indice si l'ordre change). ´? :´ et ´&&´ pour les conditions (attention au 0). Les listes filtrées se calculent pendant le rendu.
` },

    { t: 'Les effets : useEffect', md: R`
### À quoi sert un effet ?
Le rendu doit être pur. Mais il faut parfois **se synchroniser avec l'extérieur** : charger des données, s'abonner à un événement du navigateur, lancer un minuteur, modifier le titre de la page. C'est le rôle de ´useEffect´, exécuté **après** l'affichage.
´´´jsx
useEffect(() => {
  document.title = ´${D}{nb} articles dans le panier´;
}, [nb]);      // relancé seulement quand nb change
´´´

### Le tableau de dépendances
| Écriture | Exécution |
|---|---|
| ´useEffect(f)´ | après **chaque** rendu |
| ´useEffect(f, [])´ | une seule fois, après le premier affichage |
| ´useEffect(f, [a, b])´ | au premier affichage, puis quand ´a´ ou ´b´ change |

>! Toutes les valeurs du composant utilisées dans l'effet doivent figurer dans les dépendances (le linter ´react-hooks/exhaustive-deps´ le vérifie). En oublier une donne un effet qui travaille avec une valeur périmée.

### Le nettoyage
La fonction renvoyée par l'effet est appelée avant le prochain effet et quand le composant disparaît :
´´´jsx
useEffect(() => {
  const id = setInterval(() => setSecondes(s => s + 1), 1000);
  return () => clearInterval(id);          // sinon le minuteur continue après la disparition
}, []);
useEffect(() => {
  const surRedim = () => setLargeur(window.innerWidth);
  window.addEventListener("resize", surRedim);
  return () => window.removeEventListener("resize", surRedim);
}, []);
´´´

### Charger des données
´´´jsx
function Produit({ id }) {
  const [etat, setEtat] = useState({ chargement: true });
  useEffect(() => {
    let annule = false;
    fetch(´/api/produits/${D}{id}´)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(p => { if (!annule) setEtat({ produit: p }); })
      .catch(e => { if (!annule) setEtat({ erreur: e.message }); });
    return () => { annule = true; };        // ignore une réponse arrivée après un changement d'id
  }, [id]);
  if (etat.chargement) return <p>Chargement…</p>;
  if (etat.erreur) return <p>Erreur : {etat.erreur}</p>;
  return <h2>{etat.produit.nom}</h2>;
}
´´´
Gérez toujours les trois états : **chargement**, **erreur**, **succès**. En pratique, on utilise souvent une bibliothèque (**TanStack Query**, SWR) ou le framework (Next.js) qui gère cache, réessais et annulation.

### Vous n'avez peut-être pas besoin d'un effet
>! Erreur très fréquente : utiliser un effet pour **calculer** une valeur à partir de l'état (´useEffect(() => setTotal(...), [lignes])´). Cela provoque un rendu de plus et des incohérences. Calculez directement pendant le rendu : ´const total = lignes.reduce(...)´. Et pour réagir à un clic, mettez le code dans le gestionnaire d'événement, pas dans un effet.

>+ ´useEffect´ = synchronisation avec l'extérieur, après l'affichage. Dépendances complètes. Nettoyage pour les abonnements et minuteurs. Chargement : gérer chargement/erreur/succès et les réponses périmées. Ne pas utiliser d'effet pour un simple calcul.
` },

    { t: 'Les autres hooks et les hooks personnalisés', md: R`
### Les règles des hooks
1. Appelez les hooks **au premier niveau** du composant : jamais dans une condition, une boucle ou une fonction imbriquée. React les identifie par leur **ordre d'appel**.
2. Appelez-les seulement dans un composant ou un autre hook (nom commençant par ´use´).

### useRef : une valeur qui survit sans provoquer de rendu
´´´jsx
function ChampAutofocus() {
  const ref = useRef(null);
  useEffect(() => { ref.current.focus(); }, []);
  return <input ref={ref} />;            // accès direct à l'élément du DOM
}
const nbRendus = useRef(0);
nbRendus.current++;                      // modifier .current ne redemande pas de rendu
´´´

### useReducer : un état complexe et ses transitions
´´´jsx
function reducer(etat, action) {
  switch (action.type) {
    case "ajouter": return { ...etat, lignes: [...etat.lignes, action.ligne] };
    case "retirer": return { ...etat, lignes: etat.lignes.filter(l => l.id !== action.id) };
    case "vider":   return { ...etat, lignes: [] };
    default: throw new Error("Action inconnue : " + action.type);
  }
}
const [panier, dispatch] = useReducer(reducer, { lignes: [] });
dispatch({ type: "ajouter", ligne });
´´´
Le réducteur est une fonction **pure** (ancien état + action → nouvel état), facile à tester seule.

### useMemo et useCallback : optimiser (seulement si nécessaire)
´´´jsx
const visibles = useMemo(() => filtrerEtTrier(produits, filtre), [produits, filtre]);   // garde le résultat
const onSupprimer = useCallback(id => setListe(l => l.filter(x => x.id !== id)), []);  // garde la fonction
´´´
Ils évitent de recalculer, ou de recréer une fonction à chaque rendu (utile avec des composants ´memo´). Mesurez avant d'en mettre partout : ils ont un coût et compliquent le code. (Le **React Compiler** les applique automatiquement dans les versions récentes.)

### Hooks personnalisés : réutiliser de la logique
´´´jsx
function useLocalStorage(cle, initial) {
  const [valeur, setValeur] = useState(() => {
    const brut = localStorage.getItem(cle);
    return brut !== null ? JSON.parse(brut) : initial;
  });
  useEffect(() => { localStorage.setItem(cle, JSON.stringify(valeur)); }, [cle, valeur]);
  return [valeur, setValeur];
}
const [theme, setTheme] = useLocalStorage("theme", "clair");
´´´
Un hook personnalisé partage de la **logique** (pas de l'état : chaque composant qui l'appelle a son propre état).

>+ Hooks au premier niveau, toujours dans le même ordre. ´useRef´ : DOM ou valeur sans rendu. ´useReducer´ : état à transitions multiples, réducteur pur. ´useMemo/useCallback´ : optimisation mesurée. Hooks personnalisés ´useXxx´ pour réutiliser de la logique.
` },

    { t: 'Partager l\'état et construire une application', md: R`
### Faire remonter l'état
Deux composants frères ont besoin de la même donnée ? On place l'état dans leur **parent commun** et on le transmet par les props ; les enfants reçoivent aussi des fonctions pour demander une modification.
´´´jsx
function Boutique() {
  const [panier, setPanier] = useState([]);
  const ajouter = (p) => setPanier(prev => [...prev, p]);
  return (
    <>
      <Catalogue onAjouter={ajouter} />
      <Panier lignes={panier} />
    </>
  );
}
´´´
>? Les données descendent (props), les événements remontent (callbacks). Ce flux **à sens unique** rend l'application prévisible : pour savoir d'où vient une valeur, on remonte les props.

### Le contexte : éviter de tout transmettre à la main
Pour une donnée utilisée partout (utilisateur connecté, thème, langue), passer la prop à travers dix niveaux est pénible (« prop drilling »). Le **contexte** la rend accessible à tous les descendants :
´´´jsx
const AuthContext = createContext(null);

function App() {
  const [utilisateur, setUtilisateur] = useState(null);
  return (
    <AuthContext.Provider value={{ utilisateur, setUtilisateur }}>
      <Routes />
    </AuthContext.Provider>
  );
}
function Entete() {
  const { utilisateur } = useContext(AuthContext);
  return <span>{utilisateur ? utilisateur.nom : "Invité"}</span>;
}
´´´
>! Chaque changement de la valeur du contexte redemande le rendu de tous ses consommateurs. Ne mettez pas tout l'état de l'application dans un seul contexte.

### Les bibliothèques d'état
- **Données serveur** (listes, détails venant d'une API) : **TanStack Query** ou SWR (cache, rechargement, synchronisation). C'est la majorité de « l'état » d'une application.
- **État client global** : Zustand, Redux Toolkit, Jotai.
- **Formulaires** : React Hook Form + validation zod.

### Routage
Une application monopage (SPA) change d'écran sans recharger : **React Router** ou le routage d'un framework.
´´´jsx
<Routes>
  <Route path="/" element={<Accueil />} />
  <Route path="/produits/:id" element={<FicheProduit />} />
</Routes>
const { id } = useParams();
´´´

### Frameworks et rendu serveur
**Next.js** (le plus utilisé), Remix/React Router, Astro ajoutent le rendu côté serveur (SEO, premier affichage rapide), le routage par fichiers, les **Server Components** (composants exécutés sur le serveur, qui peuvent lire la base directement) et le déploiement.

### Tester
´´´jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("le compteur augmente", async () => {
  render(<Compteur />);
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveTextContent("Cliqué 1 fois");
});
´´´
Testing Library encourage à tester **ce que voit l'utilisateur** (textes, rôles), pas les détails internes.

### Accessibilité
Utilisez les bons éléments (´<button>´ pour une action, ´<a>´ pour un lien, ´<label>´ associé à chaque champ), des textes alternatifs (´alt´), une navigation au clavier possible. C'est aussi ce qui rend vos tests plus simples (´getByRole´).

>+ L'état vit dans le parent commun ; données vers le bas, événements vers le haut. Contexte pour les données globales peu changeantes. TanStack Query pour les données serveur. React Router / Next.js. Testing Library : tester comme un utilisateur.
` },
  ]);
})();
