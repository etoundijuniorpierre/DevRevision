(function () {
  const R = String.raw;
  const IMP = "import { useState } from 'react';\n\n";

  RD.module({
    id: 'react', track: 'frontend', title: 'React — Composants, état, hooks', lang: 'react',
    intro: 'Les composants sont rendus et testés dans le navigateur avec **react-test-renderer** (React 18). Les tests cliquent sur les boutons, saisissent dans les champs et lisent le texte affiché, comme le ferait un utilisateur.',
    cours: R`
## Composant
Une fonction qui reçoit des **props** et renvoie du JSX. Le nom commence par une majuscule.
´´´tsx
function Salut({ nom }: { nom: string }) {
  return <h1>Bonjour, {nom} !</h1>;
}
´´´
- Les props sont en **lecture seule**. ´className´ au lieu de ´class´. Une seule racine (ou fragment ´<>…</>´).
- Listes : ´{items.map((it) => <li key={it.id}>{it.nom}</li>)}´ — la ´key´ doit être stable et unique.
- Rendu conditionnel : ´{cond && <p>…</p>}´, ´{cond ? <A /> : <B />}´.

## État : useState
´´´tsx
const [n, setN] = useState(0);
setN(n + 1);              // ou, si on dépend de l'ancienne valeur :
setN((ancien) => ancien + 1);
´´´
Ne **jamais** modifier l'état directement : créez une nouvelle valeur (´[...liste, x]´, ´{ ...obj, champ: v }´).

## Effets : useEffect
´´´tsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);       // nettoyage (démontage ou avant le prochain effet)
}, [dependance]);                       // [] = une seule fois au montage
´´´

## Autres hooks
| Hook | Rôle |
|---|---|
| ´useReducer´ | état complexe géré par une fonction pure ´(etat, action) => nouvelEtat´ |
| ´useContext´ | lire une valeur partagée sans la passer de props en props |
| ´useMemo´ / ´useCallback´ | mémoriser un calcul / une fonction entre deux rendus |
| ´useRef´ | valeur mutable qui survit aux rendus sans en provoquer (ou référence DOM) |

**Règles des hooks** : appelez-les au premier niveau du composant (pas dans un ´if´ ni une boucle), et seulement dans des composants ou des hooks personnalisés (´useXxx´).

## Formulaires contrôlés
´´´tsx
<input value={email} onChange={(e) => setEmail(e.target.value)} />
<form onSubmit={(e) => { e.preventDefault(); envoyer(); }}>
´´´

## Outils de test des exercices
´mount(<Comp />)´ renvoie un objet avec : ´text()´, ´has(texte)´, ´count('li')´, ´textOf('p', 0)´, ´texts('li')´, ´attr('input', 0, 'value')´, ´click('libellé' ou indice)´, ´type('name' ou indice, valeur)´, ´submit()´, ´update(<Comp autre />)´, ´await wait(ms)´, ´unmount()´.
`,
    exercises: [
      { title: 'Premier composant', lvl: 1, kind: 'checks',
        desc: 'Le composant `Salut` affiche un titre `<h1>` : `Bonjour, <nom> !`.',
        starter: R`function Salut({ nom }: { nom: string }) {
  return null;
}
`,
        sol: R`function Salut({ nom }: { nom: string }) {
  return <h1>Bonjour, {nom} !</h1>;
}
`,
        checks: [{ e: "mount(<Salut nom=\"Ana\" />).textOf('h1')", x: 'Bonjour, Ana !' }, { e: "mount(<Salut nom=\"Bob\" />).count('h1')", x: 1 }] },

      { title: 'Props et classes CSS', lvl: 1, kind: 'checks',
        desc: '`Badge({ actif })` affiche un `<span>` de classe `"badge vert"` et de texte `Actif` si `actif` est vrai, sinon classe `"badge gris"` et texte `Inactif`.',
        starter: R`function Badge({ actif }: { actif: boolean }) {
  return null;
}
`,
        sol: R`function Badge({ actif }: { actif: boolean }) {
  return <span className={actif ? 'badge vert' : 'badge gris'}>{actif ? 'Actif' : 'Inactif'}</span>;
}
`,
        checks: [{ e: "mount(<Badge actif={true} />).attr('span', 0, 'className')", x: 'badge vert' }, { e: 'mount(<Badge actif={false} />).text()', x: 'Inactif' }] },

      { title: 'Afficher une liste', lvl: 1, kind: 'checks',
        desc: '`ListeCourses({ articles })` affiche un `<ul>` avec un `<li>` par article (n\'oubliez pas la `key`). Si la liste est vide, affichez `<p>Liste vide</p>` à la place.',
        starter: R`function ListeCourses({ articles }: { articles: string[] }) {
  return null;
}
`,
        sol: R`function ListeCourses({ articles }: { articles: string[] }) {
  if (articles.length === 0) return <p>Liste vide</p>;
  return (
    <ul>
      {articles.map((a) => (
        <li key={a}>{a}</li>
      ))}
    </ul>
  );
}
`,
        checks: [{ e: "mount(<ListeCourses articles={['pain', 'lait']} />).texts('li')", x: ['pain', 'lait'] }, { e: 'mount(<ListeCourses articles={[]} />).text()', x: 'Liste vide' }, { e: "mount(<ListeCourses articles={[]} />).count('ul')", x: 0 }] },

      { title: 'Compteur (useState)', lvl: 1, kind: 'checks',
        desc: '`Compteur` affiche `<p>Compteur : n</p>` et trois boutons `+1`, `-1`, `Remettre à zéro`. Valeur de départ : la prop `depart` (0 par défaut).',
        starter: IMP + R`function Compteur({ depart = 0 }: { depart?: number }) {
  return null;
}
`,
        sol: IMP + R`function Compteur({ depart = 0 }: { depart?: number }) {
  const [n, setN] = useState(depart);
  return (
    <div>
      <p>Compteur : {n}</p>
      <button onClick={() => setN((v) => v + 1)}>+1</button>
      <button onClick={() => setN((v) => v - 1)}>-1</button>
      <button onClick={() => setN(depart)}>Remettre à zéro</button>
    </div>
  );
}
`,
        checks: [{ e: "mount(<Compteur />).textOf('p')", x: 'Compteur : 0' }, { e: "mount(<Compteur />).click('+1').click('+1').click('+1').textOf('p')", x: 'Compteur : 3' },
          { e: "mount(<Compteur depart={5} />).click('-1').textOf('p')", x: 'Compteur : 4' }, { e: "mount(<Compteur depart={2} />).click('+1').click('Remettre').textOf('p')", x: 'Compteur : 2' }] },

      { title: 'Compteur borné', lvl: 2, kind: 'checks',
        desc: '`CompteurBorne({ max })` : valeur entre 0 et `max`. Le bouton `-` (1er bouton) est `disabled` à 0, le bouton `+` (2e) est `disabled` à `max`. Affichez la valeur dans un `<span>`.',
        starter: IMP + R`function CompteurBorne({ max }: { max: number }) {
  return null;
}
`,
        sol: IMP + R`function CompteurBorne({ max }: { max: number }) {
  const [n, setN] = useState(0);
  return (
    <div>
      <button disabled={n <= 0} onClick={() => setN(n - 1)}>-</button>
      <span>{n}</span>
      <button disabled={n >= max} onClick={() => setN(n + 1)}>+</button>
    </div>
  );
}
`,
        checks: [{ e: "mount(<CompteurBorne max={2} />).attr('button', 0, 'disabled')", x: true }, { e: "mount(<CompteurBorne max={2} />).click(1).click(1).attr('button', 1, 'disabled')", x: true },
          { e: "mount(<CompteurBorne max={2} />).click(1).click(1).textOf('span')", x: '2' }, { e: "mount(<CompteurBorne max={3} />).click(1).attr('button', 0, 'disabled')", x: false }] },

      { title: 'Interrupteur', lvl: 1, kind: 'checks',
        desc: '`Lampe` affiche `<p>La lumière est éteinte</p>` et un bouton `Allumer`. Un clic bascule : `La lumière est allumée` et bouton `Éteindre`.',
        starter: IMP + R`function Lampe() {
  return null;
}
`,
        sol: IMP + R`function Lampe() {
  const [allumee, setAllumee] = useState(false);
  return (
    <div>
      <p>La lumière est {allumee ? 'allumée' : 'éteinte'}</p>
      <button onClick={() => setAllumee((a) => !a)}>{allumee ? 'Éteindre' : 'Allumer'}</button>
    </div>
  );
}
`,
        checks: [{ e: "mount(<Lampe />).textOf('p')", x: 'La lumière est éteinte' }, { e: "mount(<Lampe />).click('Allumer').textOf('button')", x: 'Éteindre' }, { e: "mount(<Lampe />).click(0).click(0).textOf('p')", x: 'La lumière est éteinte' }] },

      { title: 'Champ contrôlé', lvl: 1, kind: 'checks',
        desc: '`Accueil` contient un `<input>` contrôlé et affiche `<p>Bonjour, <nom></p>` en direct, ou `Bonjour, inconnu` si le champ est vide (après suppression des espaces).',
        starter: IMP + R`function Accueil() {
  return null;
}
`,
        sol: IMP + R`function Accueil() {
  const [nom, setNom] = useState('');
  return (
    <div>
      <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Votre nom" />
      <p>Bonjour, {nom.trim() || 'inconnu'}</p>
    </div>
  );
}
`,
        checks: [{ e: "mount(<Accueil />).textOf('p')", x: 'Bonjour, inconnu' }, { e: "mount(<Accueil />).type(0, 'Ana').textOf('p')", x: 'Bonjour, Ana' }, { e: "mount(<Accueil />).type(0, 'Ana').attr('input', 0, 'value')", x: 'Ana' }, { e: "mount(<Accueil />).type(0, '   ').textOf('p')", x: 'Bonjour, inconnu' }] },

      { title: 'Formulaire avec validation', lvl: 2, kind: 'checks',
        desc: '`Connexion` : un `<form>` avec deux `<input>` (`name="email"` et `name="motDePasse"`). À la soumission : si l\'e-mail ne contient pas `@`, affichez `<p>E-mail invalide</p>` ; sinon si le mot de passe fait moins de 8 caractères, `<p>Mot de passe trop court</p>` ; sinon `<p>Connecté : <email></p>`. Pensez à `preventDefault()`.',
        starter: IMP + R`function Connexion() {
  return null;
}
`,
        sol: IMP + R`function Connexion() {
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [message, setMessage] = useState('');

  function soumettre(e: { preventDefault(): void }) {
    e.preventDefault();
    if (!email.includes('@')) setMessage('E-mail invalide');
    else if (mdp.length < 8) setMessage('Mot de passe trop court');
    else setMessage('Connecté : ' + email);
  }

  return (
    <form onSubmit={soumettre}>
      <input name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input name="motDePasse" type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} />
      <button type="submit">Se connecter</button>
      {message && <p>{message}</p>}
    </form>
  );
}
`,
        checks: [{ e: "mount(<Connexion />).type('email', 'ana').submit().textOf('p')", x: 'E-mail invalide' }, { e: "mount(<Connexion />).type('email', 'ana@x.fr').type('motDePasse', '123').submit().textOf('p')", x: 'Mot de passe trop court' },
          { e: "mount(<Connexion />).type('email', 'ana@x.fr').type('motDePasse', 'secret123').submit().textOf('p')", x: 'Connecté : ana@x.fr' }, { e: "mount(<Connexion />).count('p')", x: 0, label: 'aucun message avant soumission' }] },

      { title: 'Liste de tâches', lvl: 2, kind: 'checks',
        desc: '`Taches` : un `<input>`, un bouton `Ajouter` (ignore les saisies vides, vide le champ après ajout) et une liste `<li>` où chaque tâche a un bouton `×` qui la supprime. Le texte du `<li>` est `<tâche>×`.',
        hint: 'Gardez un compteur pour générer des `id` uniques à utiliser comme `key`.',
        starter: IMP + R`function Taches() {
  return null;
}
`,
        sol: IMP + R`function Taches() {
  const [saisie, setSaisie] = useState('');
  const [taches, setTaches] = useState<{ id: number; texte: string }[]>([]);
  const [prochainId, setProchainId] = useState(1);

  function ajouter() {
    const t = saisie.trim();
    if (!t) return;
    setTaches([...taches, { id: prochainId, texte: t }]);
    setProchainId(prochainId + 1);
    setSaisie('');
  }

  return (
    <div>
      <input value={saisie} onChange={(e) => setSaisie(e.target.value)} />
      <button onClick={ajouter}>Ajouter</button>
      <ul>
        {taches.map((t) => (
          <li key={t.id}>
            {t.texte}
            <button onClick={() => setTaches(taches.filter((x) => x.id !== t.id))}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
        checks: [{ e: "mount(<Taches />).type(0, 'Courses').click('Ajouter').type(0, 'Sport').click('Ajouter').texts('li')", x: ['Courses×', 'Sport×'] },
          { e: "mount(<Taches />).type(0, '   ').click('Ajouter').count('li')", x: 0 }, { e: "mount(<Taches />).type(0, 'A').click('Ajouter').attr('input', 0, 'value')", x: '' },
          { e: "mount(<Taches />).type(0, 'A').click('Ajouter').type(0, 'B').click('Ajouter').click('×').texts('li')", x: ['B×'] }] },

      { title: 'Filtrer une liste', lvl: 1, kind: 'checks',
        desc: '`RechercheFruits({ fruits })` : un `<input>` de recherche filtre les `<li>` (insensible à la casse). Si rien ne correspond : `<p>Aucun résultat</p>`.',
        starter: IMP + R`function RechercheFruits({ fruits }: { fruits: string[] }) {
  return null;
}
`,
        sol: IMP + R`function RechercheFruits({ fruits }: { fruits: string[] }) {
  const [q, setQ] = useState('');
  const visibles = fruits.filter((f) => f.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} />
      {visibles.length === 0 ? (
        <p>Aucun résultat</p>
      ) : (
        <ul>{visibles.map((f) => <li key={f}>{f}</li>)}</ul>
      )}
    </div>
  );
}
`,
        checks: [{ p: "const F = ['Pomme', 'Poire', 'Banane'];", e: "mount(<RechercheFruits fruits={F} />).count('li')", x: 3 }, { p: "const F = ['Pomme', 'Poire', 'Banane'];", e: "mount(<RechercheFruits fruits={F} />).type(0, 'po').texts('li')", x: ['Pomme', 'Poire'] },
          { p: "const F = ['Pomme'];", e: "mount(<RechercheFruits fruits={F} />).type(0, 'kiwi').text()", x: 'Aucun résultat' }] },

      { title: 'Remonter l\'état (lifting state up)', lvl: 2, kind: 'checks',
        desc: 'Le parent `SelecteurCouleur({ couleurs })` garde la couleur choisie et affiche `<p>Couleur choisie : <c></p>` (ou `aucune`). Il rend un `BoutonCouleur` par couleur : composant enfant qui reçoit `couleur`, `active` et `onChoisir`, et rend un `<button>` dont le texte est la couleur, avec `className="actif"` s\'il est actif.',
        starter: IMP + R`function BoutonCouleur(props: { couleur: string; active: boolean; onChoisir: (c: string) => void }) {
  return null;
}

function SelecteurCouleur({ couleurs }: { couleurs: string[] }) {
  return null;
}
`,
        sol: IMP + R`function BoutonCouleur(props: { couleur: string; active: boolean; onChoisir: (c: string) => void }) {
  return (
    <button className={props.active ? 'actif' : ''} onClick={() => props.onChoisir(props.couleur)}>
      {props.couleur}
    </button>
  );
}

function SelecteurCouleur({ couleurs }: { couleurs: string[] }) {
  const [choix, setChoix] = useState<string | null>(null);
  return (
    <div>
      <p>Couleur choisie : {choix ?? 'aucune'}</p>
      {couleurs.map((c) => (
        <BoutonCouleur key={c} couleur={c} active={c === choix} onChoisir={setChoix} />
      ))}
    </div>
  );
}
`,
        checks: [{ e: "mount(<SelecteurCouleur couleurs={['rouge', 'vert']} />).textOf('p')", x: 'Couleur choisie : aucune' }, { e: "mount(<SelecteurCouleur couleurs={['rouge', 'vert']} />).click('vert').textOf('p')", x: 'Couleur choisie : vert' },
          { e: "mount(<SelecteurCouleur couleurs={['rouge', 'vert']} />).click('rouge').attr('button', 0, 'className')", x: 'actif' }] },

      { title: 'Composition avec children', lvl: 1, kind: 'checks',
        desc: '`Carte({ titre, children })` rend `<div className="carte"><h2>titre</h2><div className="contenu">children</div></div>`.',
        starter: R`function Carte({ titre, children }: { titre: string; children?: any }) {
  return null;
}
`,
        sol: R`function Carte({ titre, children }: { titre: string; children?: any }) {
  return (
    <div className="carte">
      <h2>{titre}</h2>
      <div className="contenu">{children}</div>
    </div>
  );
}
`,
        checks: [{ e: "mount(<Carte titre=\"Profil\"><p>Ana</p></Carte>).textOf('h2')", x: 'Profil' }, { e: "mount(<Carte titre=\"X\"><p>Ana</p><p>Bob</p></Carte>).texts('p')", x: ['Ana', 'Bob'] }, { e: "mount(<Carte titre=\"X\" />).attr('div', 0, 'className')", x: 'carte' }] },

      { title: 'Rendu conditionnel', lvl: 1, kind: 'checks',
        desc: '`Notification({ messages })` : rien du tout (`null`) s\'il n\'y a aucun message ; sinon `<p>Vous avez 1 message</p>` ou `<p>Vous avez N messages</p>` (accord au pluriel).',
        starter: R`function Notification({ messages }: { messages: string[] }) {
  return null;
}
`,
        sol: R`function Notification({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  const n = messages.length;
  return <p>Vous avez {n} message{n > 1 ? 's' : ''}</p>;
}
`,
        checks: [{ e: 'mount(<Notification messages={[]} />).text()', x: '' }, { e: "mount(<Notification messages={['a']} />).text()", x: 'Vous avez 1 message' }, { e: "mount(<Notification messages={['a', 'b', 'c']} />).text()", x: 'Vous avez 3 messages' }] },

      { title: 'Onglets', lvl: 2, kind: 'checks',
        desc: '`Onglets({ onglets })` (tableau de `{ titre, contenu }`) : un bouton par titre ; le contenu de l\'onglet actif (le premier au départ) est affiché dans un `<section>`. Le bouton actif a `aria-selected={true}`.',
        starter: IMP + R`function Onglets({ onglets }: { onglets: { titre: string; contenu: string }[] }) {
  return null;
}
`,
        sol: IMP + R`function Onglets({ onglets }: { onglets: { titre: string; contenu: string }[] }) {
  const [actif, setActif] = useState(0);
  return (
    <div>
      {onglets.map((o, i) => (
        <button key={o.titre} aria-selected={i === actif} onClick={() => setActif(i)}>
          {o.titre}
        </button>
      ))}
      <section>{onglets[actif]?.contenu}</section>
    </div>
  );
}
`,
        checks: [{ p: "const O = [{ titre: 'Infos', contenu: 'Texte 1' }, { titre: 'Avis', contenu: 'Texte 2' }];", e: "mount(<Onglets onglets={O} />).textOf('section')", x: 'Texte 1' },
          { p: "const O = [{ titre: 'Infos', contenu: 'Texte 1' }, { titre: 'Avis', contenu: 'Texte 2' }];", e: "mount(<Onglets onglets={O} />).click('Avis').textOf('section')", x: 'Texte 2' },
          { p: "const O = [{ titre: 'Infos', contenu: 'Texte 1' }, { titre: 'Avis', contenu: 'Texte 2' }];", e: "mount(<Onglets onglets={O} />).click('Avis').attr('button', 1, 'aria-selected')", x: true }] },

      { title: 'Pagination', lvl: 2, kind: 'checks',
        desc: '`Pagination({ elements, parPage })` affiche les éléments de la page courante en `<li>`, un `<span>Page p / total</span>` et des boutons `Précédent` / `Suivant` désactivés aux extrémités.',
        starter: IMP + R`function Pagination({ elements, parPage }: { elements: string[]; parPage: number }) {
  return null;
}
`,
        sol: IMP + R`function Pagination({ elements, parPage }: { elements: string[]; parPage: number }) {
  const [page, setPage] = useState(1);
  const total = Math.max(1, Math.ceil(elements.length / parPage));
  const visibles = elements.slice((page - 1) * parPage, page * parPage);
  return (
    <div>
      <ul>{visibles.map((e) => <li key={e}>{e}</li>)}</ul>
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Précédent</button>
      <span>Page {page} / {total}</span>
      <button disabled={page === total} onClick={() => setPage(page + 1)}>Suivant</button>
    </div>
  );
}
`,
        checks: [{ p: "const E = ['a', 'b', 'c', 'd', 'e'];", e: "mount(<Pagination elements={E} parPage={2} />).textOf('span')", x: 'Page 1 / 3' },
          { p: "const E = ['a', 'b', 'c', 'd', 'e'];", e: "mount(<Pagination elements={E} parPage={2} />).click('Suivant').click('Suivant').texts('li')", x: ['e'] },
          { p: "const E = ['a', 'b', 'c'];", e: "mount(<Pagination elements={E} parPage={2} />).attr('button', 0, 'disabled')", x: true }] },

      { title: 'useEffect et nettoyage', lvl: 3, kind: 'checks',
        desc: '`Minuteur({ intervalle, onTick })` démarre un `setInterval` au montage : à chaque tick, il incrémente un compteur affiché `<p>Secondes : n</p>` et appelle `onTick()` s\'il est fourni. Au **démontage**, l\'intervalle doit être arrêté (fonction de nettoyage).',
        starter: "import { useState, useEffect } from 'react';\n\n" + R`function Minuteur({ intervalle = 1000, onTick }: { intervalle?: number; onTick?: () => void }) {
  return null;
}
`,
        sol: "import { useState, useEffect } from 'react';\n\n" + R`function Minuteur({ intervalle = 1000, onTick }: { intervalle?: number; onTick?: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setN((v) => v + 1);
      if (onTick) onTick();
    }, intervalle);
    return () => clearInterval(id);
  }, [intervalle]);
  return <p>Secondes : {n}</p>;
}
`,
        checks: [{ e: "mount(<Minuteur intervalle={20} />).textOf('p')", x: 'Secondes : 0' }, { p: 'const ui = mount(<Minuteur intervalle={10} />);\nawait ui.wait(300);\nconst n = Number(ui.textOf(\'p\').split(\': \')[1]);\nui.unmount();', e: 'n >= 3', x: true },
          { p: 'let ticks = 0;\nconst ui = mount(<Minuteur intervalle={10} onTick={() => { ticks++; }} />);\nawait ui.wait(200);\nui.unmount();\nconst avant = ticks;\nawait sleep(60);', e: 'ticks === avant && avant >= 2', x: true, label: 'intervalle arrêté au démontage' }] },

      { title: 'Charger des données (async)', lvl: 3, kind: 'checks',
        desc: '`ListeUtilisateurs({ charger })` : `charger()` renvoie une promesse de noms. Affichez `<p>Chargement…</p>` pendant l\'attente, puis les noms en `<li>`, ou `<p>Erreur de chargement</p>` si la promesse échoue.',
        starter: "import { useState, useEffect } from 'react';\n\n" + R`function ListeUtilisateurs({ charger }: { charger: () => Promise<string[]> }) {
  return null;
}
`,
        sol: "import { useState, useEffect } from 'react';\n\n" + R`function ListeUtilisateurs({ charger }: { charger: () => Promise<string[]> }) {
  const [etat, setEtat] = useState<{ statut: string; noms: string[] }>({ statut: 'chargement', noms: [] });
  useEffect(() => {
    let actif = true;
    charger()
      .then((noms) => { if (actif) setEtat({ statut: 'ok', noms }); })
      .catch(() => { if (actif) setEtat({ statut: 'erreur', noms: [] }); });
    return () => { actif = false; };
  }, [charger]);
  if (etat.statut === 'chargement') return <p>Chargement…</p>;
  if (etat.statut === 'erreur') return <p>Erreur de chargement</p>;
  return <ul>{etat.noms.map((n) => <li key={n}>{n}</li>)}</ul>;
}
`,
        checks: [{ p: "const charger = () => new Promise<string[]>((r) => setTimeout(() => r(['Ana', 'Bob']), 20));", e: 'mount(<ListeUtilisateurs charger={charger} />).text()', x: 'Chargement…' },
          { p: "const charger = () => new Promise<string[]>((r) => setTimeout(() => r(['Ana', 'Bob']), 20));\nconst ui = mount(<ListeUtilisateurs charger={charger} />);\nawait ui.wait(60);", e: "ui.texts('li')", x: ['Ana', 'Bob'] },
          { p: "const charger = () => Promise.reject(new Error('500'));\nconst ui = mount(<ListeUtilisateurs charger={charger} />);\nawait ui.wait(20);", e: 'ui.text()', x: 'Erreur de chargement' }] },

      { title: 'useReducer : reducer pur', lvl: 2, kind: 'checks',
        desc: 'Écrivez le reducer **pur** `panierReducer(etat, action)` pour un panier `{ articles: { id, nom, qte }[] }`. Actions : `{ type: \'ajouter\', id, nom }` (qte +1 si déjà présent), `{ type: \'retirer\', id }` (qte -1, supprimé à 0), `{ type: \'vider\' }`. Ne modifiez jamais l\'état reçu.',
        starter: R`type Article = { id: number; nom: string; qte: number };
type Etat = { articles: Article[] };

function panierReducer(etat: Etat, action: any): Etat {
  return etat;
}
`,
        sol: R`type Article = { id: number; nom: string; qte: number };
type Etat = { articles: Article[] };

function panierReducer(etat: Etat, action: any): Etat {
  switch (action.type) {
    case 'ajouter': {
      const existe = etat.articles.find((a) => a.id === action.id);
      if (existe) {
        return { articles: etat.articles.map((a) => (a.id === action.id ? { ...a, qte: a.qte + 1 } : a)) };
      }
      return { articles: [...etat.articles, { id: action.id, nom: action.nom, qte: 1 }] };
    }
    case 'retirer':
      return {
        articles: etat.articles
          .map((a) => (a.id === action.id ? { ...a, qte: a.qte - 1 } : a))
          .filter((a) => a.qte > 0),
      };
    case 'vider':
      return { articles: [] };
    default:
      return etat;
  }
}
`,
        checks: [{ p: "let s = { articles: [] as Article[] };\ns = panierReducer(s, { type: 'ajouter', id: 1, nom: 'pomme' });\ns = panierReducer(s, { type: 'ajouter', id: 1, nom: 'pomme' });", e: 's.articles', x: [{ id: 1, nom: 'pomme', qte: 2 }] },
          { p: "const s0 = { articles: [{ id: 1, nom: 'a', qte: 1 }] };\nconst s1 = panierReducer(s0, { type: 'retirer', id: 1 });", e: '[s1.articles.length, s0.articles[0].qte]', x: [0, 1], label: 'supprimé à 0 et état d\'origine intact' },
          { e: "panierReducer({ articles: [{ id: 1, nom: 'a', qte: 3 }] }, { type: 'vider' }).articles", x: [] }] },

      { title: 'useReducer dans un composant', lvl: 2, kind: 'checks',
        desc: 'Composant `Feu` (feu tricolore) basé sur `useReducer` : état `"vert"` → action `suivant` → `"orange"` → `"rouge"` → `"vert"`. Affichez `<p>Feu : <couleur></p>` et un bouton `Suivant`. Bouton `Panne` : passe à `"orange clignotant"` ; depuis la panne, `Suivant` revient au `"rouge"`.',
        starter: "import { useReducer } from 'react';\n\n" + R`function Feu() {
  return null;
}
`,
        sol: "import { useReducer } from 'react';\n\n" + R`function feuReducer(etat: string, action: string): string {
  if (action === 'panne') return 'orange clignotant';
  if (action === 'suivant') {
    const ordre: Record<string, string> = { vert: 'orange', orange: 'rouge', rouge: 'vert', 'orange clignotant': 'rouge' };
    return ordre[etat];
  }
  return etat;
}

function Feu() {
  const [couleur, dispatch] = useReducer(feuReducer, 'vert');
  return (
    <div>
      <p>Feu : {couleur}</p>
      <button onClick={() => dispatch('suivant')}>Suivant</button>
      <button onClick={() => dispatch('panne')}>Panne</button>
    </div>
  );
}
`,
        checks: [{ e: "mount(<Feu />).textOf('p')", x: 'Feu : vert' }, { e: "mount(<Feu />).click('Suivant').click('Suivant').textOf('p')", x: 'Feu : rouge' }, { e: "mount(<Feu />).click('Suivant').click('Suivant').click('Suivant').textOf('p')", x: 'Feu : vert' },
          { e: "mount(<Feu />).click('Panne').click('Suivant').textOf('p')", x: 'Feu : rouge' }] },

      { title: 'Hook personnalisé useCompteur', lvl: 2, kind: 'checks',
        desc: 'Écrivez `useCompteur(initial = 0, pas = 1)` qui renvoie `{ valeur, incrementer, decrementer, reinitialiser }`. Les tests l\'utilisent dans de petits composants.',
        starter: IMP + R`function useCompteur(initial = 0, pas = 1) {
}
`,
        sol: IMP + R`function useCompteur(initial = 0, pas = 1) {
  const [valeur, setValeur] = useState(initial);
  return {
    valeur,
    incrementer: () => setValeur((v) => v + pas),
    decrementer: () => setValeur((v) => v - pas),
    reinitialiser: () => setValeur(initial),
  };
}
`,
        checks: [{ p: 'function T() { const c = useCompteur(5); return <button onClick={c.incrementer}>{c.valeur}</button>; }', e: 'mount(<T />).click(0).click(0).text()', x: '7' },
          { p: 'function T() { const c = useCompteur(0, 10); return <button onClick={c.decrementer}>{c.valeur}</button>; }', e: 'mount(<T />).click(0).text()', x: '-10' },
          { p: 'function T() { const c = useCompteur(3); return <div><button onClick={c.incrementer}>+</button><button onClick={c.reinitialiser}>r</button><p>{c.valeur}</p></div>; }', e: "mount(<T />).click('+').click('r').textOf('p')", x: '3' }] },

      { title: 'Hook personnalisé useBascule', lvl: 1, kind: 'checks',
        desc: '`useBascule(initial = false)` renvoie un tuple `[valeur, basculer]`.',
        starter: IMP + R`function useBascule(initial = false): [boolean, () => void] {
}
`,
        sol: IMP + R`function useBascule(initial = false): [boolean, () => void] {
  const [v, setV] = useState(initial);
  return [v, () => setV((x) => !x)];
}
`,
        checks: [{ p: "function T() { const [ouvert, basculer] = useBascule(); return <button onClick={basculer}>{ouvert ? 'ouvert' : 'fermé'}</button>; }", e: 'mount(<T />).click(0).text()', x: 'ouvert' },
          { p: "function T() { const [v, b] = useBascule(true); return <button onClick={b}>{String(v)}</button>; }", e: 'mount(<T />).click(0).click(0).click(0).text()', x: 'false' }] },

      { title: 'useContext : thème', lvl: 2, kind: 'checks',
        desc: 'Créez `ThemeContext`, un composant `ThemeProvider` (état `"clair"`/`"sombre"`, fournit `{ theme, basculer }`) et `BoutonTheme` qui lit le contexte et affiche un bouton `Thème : <theme>` qui bascule au clic.',
        starter: "import { createContext, useContext, useState } from 'react';\n\n" + R`function ThemeProvider({ children }: { children?: any }) {
  return null;
}

function BoutonTheme() {
  return null;
}
`,
        sol: "import { createContext, useContext, useState } from 'react';\n\n" + R`const ThemeContext = createContext({ theme: 'clair', basculer: () => {} });

function ThemeProvider({ children }: { children?: any }) {
  const [theme, setTheme] = useState('clair');
  const basculer = () => setTheme((t) => (t === 'clair' ? 'sombre' : 'clair'));
  return <ThemeContext.Provider value={{ theme, basculer }}>{children}</ThemeContext.Provider>;
}

function BoutonTheme() {
  const { theme, basculer } = useContext(ThemeContext);
  return <button onClick={basculer}>Thème : {theme}</button>;
}
`,
        checks: [{ e: 'mount(<ThemeProvider><BoutonTheme /></ThemeProvider>).text()', x: 'Thème : clair' }, { e: 'mount(<ThemeProvider><BoutonTheme /></ThemeProvider>).click(0).text()', x: 'Thème : sombre' },
          { e: "mount(<ThemeProvider><BoutonTheme /><BoutonTheme /></ThemeProvider>).click(0).texts('button')", x: ['Thème : sombre', 'Thème : sombre'], label: 'tous les consommateurs voient la même valeur' }] },

      { title: 'useRef : valeur précédente', lvl: 3, kind: 'checks',
        desc: '`ValeurPrecedente({ valeur })` affiche `<p>Actuelle : v, précédente : p</p>` (`aucune` au premier rendu). Utilisez `useRef` + `useEffect` (un ref ne déclenche pas de nouveau rendu).',
        starter: "import { useRef, useEffect } from 'react';\n\n" + R`function ValeurPrecedente({ valeur }: { valeur: number }) {
  return null;
}
`,
        sol: "import { useRef, useEffect } from 'react';\n\n" + R`function ValeurPrecedente({ valeur }: { valeur: number }) {
  const precedente = useRef<number | null>(null);
  useEffect(() => {
    precedente.current = valeur;
  }, [valeur]);
  return <p>Actuelle : {valeur}, précédente : {precedente.current ?? 'aucune'}</p>;
}
`,
        checks: [{ e: 'mount(<ValeurPrecedente valeur={3} />).text()', x: 'Actuelle : 3, précédente : aucune' }, { e: 'mount(<ValeurPrecedente valeur={3} />).update(<ValeurPrecedente valeur={5} />).text()', x: 'Actuelle : 5, précédente : 3' }] },

      { title: 'useMemo : liste triée', lvl: 2, kind: 'checks',
        desc: '`Classement({ joueurs, ordre })` (`joueurs` : `{ nom, score }[]`, `ordre` : `"asc"` ou `"desc"`) affiche les `<li>` `nom (score)` triés par score. Calculez la liste triée avec `useMemo` **sans muter** la prop.',
        starter: "import { useMemo } from 'react';\n\n" + R`function Classement({ joueurs, ordre }: { joueurs: { nom: string; score: number }[]; ordre: 'asc' | 'desc' }) {
  return null;
}
`,
        sol: "import { useMemo } from 'react';\n\n" + R`function Classement({ joueurs, ordre }: { joueurs: { nom: string; score: number }[]; ordre: 'asc' | 'desc' }) {
  const tries = useMemo(
    () => [...joueurs].sort((a, b) => (ordre === 'asc' ? a.score - b.score : b.score - a.score)),
    [joueurs, ordre]
  );
  return <ol>{tries.map((j) => <li key={j.nom}>{j.nom} ({j.score})</li>)}</ol>;
}
`,
        checks: [{ p: "const J = [{ nom: 'A', score: 5 }, { nom: 'B', score: 9 }, { nom: 'C', score: 1 }];", e: "mount(<Classement joueurs={J} ordre=\"desc\" />).texts('li')", x: ['B (9)', 'A (5)', 'C (1)'] },
          { p: "const J = [{ nom: 'A', score: 5 }, { nom: 'B', score: 9 }];\nmount(<Classement joueurs={J} ordre=\"asc\" />);", e: 'J.map((j) => j.nom)', x: ['A', 'B'], label: 'la prop n\'est pas modifiée' }] },

      { title: 'Sélection et total', lvl: 2, kind: 'checks',
        desc: '`Commande({ produits })` : une case à cocher `<input type="checkbox">` par produit ; `<p>Total : X €</p>` affiche la somme des prix cochés (2 décimales).',
        starter: IMP + R`function Commande({ produits }: { produits: { nom: string; prix: number }[] }) {
  return null;
}
`,
        sol: IMP + R`function Commande({ produits }: { produits: { nom: string; prix: number }[] }) {
  const [coches, setCoches] = useState<string[]>([]);
  const basculer = (nom: string, ok: boolean) =>
    setCoches((c) => (ok ? [...c, nom] : c.filter((x) => x !== nom)));
  const total = produits.filter((p) => coches.includes(p.nom)).reduce((s, p) => s + p.prix, 0);
  return (
    <div>
      {produits.map((p) => (
        <label key={p.nom}>
          <input type="checkbox" checked={coches.includes(p.nom)} onChange={(e) => basculer(p.nom, e.target.checked)} />
          {p.nom}
        </label>
      ))}
      <p>Total : {total.toFixed(2)} €</p>
    </div>
  );
}
`,
        checks: [{ p: "const P = [{ nom: 'pain', prix: 1.2 }, { nom: 'lait', prix: 0.95 }];", e: "mount(<Commande produits={P} />).textOf('p')", x: 'Total : 0.00 €' },
          { p: "const P = [{ nom: 'pain', prix: 1.2 }, { nom: 'lait', prix: 0.95 }];", e: "mount(<Commande produits={P} />).type(0, true).type(1, true).textOf('p')", x: 'Total : 2.15 €' },
          { p: "const P = [{ nom: 'pain', prix: 1.2 }, { nom: 'lait', prix: 0.95 }];", e: "mount(<Commande produits={P} />).type(0, true).type(0, false).textOf('p')", x: 'Total : 0.00 €' }] },

      { title: 'Le rôle de key', lvl: 1, q: 'À quoi sert la prop `key` dans une liste rendue avec `map` ?', opts: ['À styliser les éléments', 'À permettre à React d\'identifier chaque élément entre deux rendus pour mettre à jour le DOM efficacement', 'À trier la liste', 'À rendre l\'élément cliquable'], ans: 1,
        explain: 'Utilisez un identifiant **stable** (id métier). L\'indice du tableau pose problème si la liste est réordonnée ou filtrée (l\'état local des éléments se mélange).' },
      { title: 'Muter l\'état', lvl: 1, q: 'Pourquoi `liste.push(x); setListe(liste);` ne provoque-t-il pas de nouveau rendu ?', opts: ['push est interdit en React', 'C\'est la même référence de tableau : React compare les références et considère que rien n\'a changé', 'setListe est asynchrone', 'Il faut un useEffect'], ans: 1,
        explain: 'Créez une nouvelle valeur : `setListe([...liste, x])`.' },
      { title: 'Dépendances de useEffect', lvl: 2, q: 'Quand s\'exécute `useEffect(f, [])` ?', opts: ['À chaque rendu', 'Une seule fois, après le premier rendu (montage)', 'Jamais', 'Avant chaque rendu'], ans: 1,
        explain: 'Sans tableau : après chaque rendu. Avec `[a, b]` : quand a ou b change. La fonction renvoyée est appelée au démontage (et avant la ré-exécution).' },
      { title: 'Règles des hooks', lvl: 1, q: 'Lequel de ces usages est **interdit** ?', opts: ['Appeler useState au début du composant', 'Appeler useState à l\'intérieur d\'un `if`', 'Appeler un hook dans un hook personnalisé', 'Appeler plusieurs useState'], ans: 1,
        explain: 'React identifie les hooks par leur **ordre d\'appel** : il doit être identique à chaque rendu.' },
      { title: 'Props ou état', lvl: 1, q: 'Quelle différence entre props et état (state) ?', opts: ['Aucune', 'Les props viennent du parent et sont en lecture seule ; l\'état est interne au composant et modifiable via son setter', 'L\'état vient du parent', 'Les props ne peuvent contenir que des chaînes'], ans: 1,
        explain: 'Le flux de données est **descendant** : le parent passe des props, l\'enfant remonte des événements via des callbacks.' },
      { title: 'Virtual DOM', lvl: 2, q: 'Que fait React quand l\'état change ?', opts: ['Il recharge la page', 'Il relance le composant, compare le nouvel arbre virtuel avec l\'ancien (réconciliation) et n\'applique au DOM que les différences', 'Il remplace tout le DOM', 'Il envoie une requête au serveur'], ans: 1,
        explain: 'C\'est la **réconciliation**. Les mises à jour d\'état sont regroupées (batching) pour limiter les rendus.' },
      { title: 'Valeur obsolète', lvl: 3, kind: 'text', q: 'Le compteur vaut 0. On clique une fois sur ce bouton. Quelle valeur affiche-t-il ensuite ?', code: "<button onClick={() => { setN(n + 1); setN(n + 1); setN(n + 1); }}>{n}</button>", codeLang: 'tsx',
        ans: ['1'], explain: '`n` vaut 0 pendant tout le gestionnaire (valeur capturée au rendu) : les trois appels demandent `setN(1)`. Avec la forme fonctionnelle `setN((v) => v + 1)`, on obtiendrait 3.' },
    ],
  });
})();
