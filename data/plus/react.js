/* React : composants testés par un vrai rendu, pièges fréquents, architecture. */
(function () {
  const R = String.raw;
  const { q, t, out, ck } = RD.dsl;
  const imp = (h) => (h ? `import { ${h} } from 'react';\n\n` : '');
  /** Composant : la signature est donnée, le corps est à écrire. avant = code fourni au-dessus. */
  const rc = (id, lvl, title, desc, hooks, sig, body, checks, explain, avant) => ck(id, lvl, title, 'react', desc,
    `${imp(hooks)}${avant ? avant.trim() + '\n\n' : ''}${sig} {\n  return null;\n}\n`,
    `${imp(hooks)}${avant ? avant.trim() + '\n\n' : ''}${sig} {\n${body.replace(/^\n/, '').replace(/\s+$/, '')}\n}\n`, checks, explain);
  /** Hook ou fonction : même principe, avec un corps de départ différent. */
  const fx = (id, lvl, title, desc, hooks, sig, body, vide, checks, explain, avant) => ck(id, lvl, title, 'react', desc,
    `${imp(hooks)}${avant ? avant.trim() + '\n\n' : ''}${sig} {\n  ${vide}\n}\n`,
    `${imp(hooks)}${avant ? avant.trim() + '\n\n' : ''}${sig} {\n${body.replace(/^\n/, '').replace(/\s+$/, '')}\n}\n`, checks, explain);

  const MEMO = imp('useState, useCallback, memo') + R`const rendus = { n: 0 };
function Ligne({ onChoisir }: { onChoisir: () => void }) {
  rendus.n++;
  return <li onClick={onChoisir}>ligne</li>;
}

`;

  RD.extend('react', [
    // ===== Affichage
    rc('prix', 1, 'Un prix bien écrit', '`Prix({ montant })` affiche `<strong>12.50 €</strong>` : deux décimales, puis ` €`.', '', 'function Prix({ montant }: { montant: number })', R`
  return <strong>{montant.toFixed(2)} €</strong>;`, [["mount(<Prix montant={12.5} />).textOf('strong')", '12.50 €'], ['mount(<Prix montant={3} />).text()', '3.00 €']], 'Tout ce qui est entre accolades est du JavaScript ordinaire.'),
    rc('avatar', 1, 'Une image ou des initiales', '`Avatar({ nom, photo })` : si `photo` existe, une `<img>` avec `src` et `alt` = nom ; sinon un `<span>` avec la première lettre du nom.', '', 'function Avatar({ nom, photo }: { nom: string; photo?: string })', R`
  if (photo) return <img src={photo} alt={nom} />;
  return <span>{nom[0]}</span>;`, [["mount(<Avatar nom=\"Awa\" photo=\"a.png\" />).attr('img', 0, 'alt')", 'Awa'], ["mount(<Avatar nom=\"Awa\" />).textOf('span')", 'A'], ["mount(<Avatar nom=\"Awa\" />).count('img')", 0]], 'Un composant peut renvoyer un affichage différent dès le début : plus lisible qu\'un long ternaire.'),
    rc('zero', 2, 'Le zéro qui s\'affiche', '`Panier({ nb })` affiche `<p>n article(s)</p>` seulement si `nb > 0`. Avec 0, **rien** ne doit apparaître, pas même le chiffre 0.', '', 'function Panier({ nb }: { nb: number })', R`
  return <div>{nb > 0 && <p>{nb} article(s)</p>}</div>;`, [['mount(<Panier nb={0} />).text()', ''], ['mount(<Panier nb={3} />).text()', '3 article(s)'], ["mount(<Panier nb={0} />).count('div')", 1]], 'Écrire `{nb && …}` affiche `0` : React n\'ignore que `false`, `null` et `undefined`. Une chaîne vide ne se voit pas non plus.'),
    rc('fragment', 1, 'Sans balise en trop', '`Ligne({ cle, valeur })` rend un `<dt>` puis un `<dd>`, **sans** élément autour.', '', 'function Ligne({ cle, valeur }: { cle: string; valeur: string })', R`
  return (
    <>
      <dt>{cle}</dt>
      <dd>{valeur}</dd>
    </>
  );`, [["mount(<Ligne cle=\"Ville\" valeur=\"Lyon\" />).textOf('dt')", 'Ville'], ["mount(<Ligne cle=\"Ville\" valeur=\"Lyon\" />).textOf('dd')", 'Lyon'], ["mount(<Ligne cle=\"a\" valeur=\"b\" />).count('div')", 0]], 'Un composant renvoie un seul nœud. Le fragment `<>…</>` regroupe sans rien ajouter à la page.'),
    rc('tableau', 2, 'Un tableau de données', '`Tableau({ colonnes, lignes })` : une cellule `<th>` par colonne, une ligne `<tr>` par objet dans le `<tbody>`, et une `<td>` par colonne (`ligne[colonne]`).', '', 'function Tableau({ colonnes, lignes }: { colonnes: string[]; lignes: Record<string, string | number>[] })', R`
  return (
    <table>
      <thead><tr>{colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>
        {lignes.map((l, i) => (
          <tr key={i}>{colonnes.map((c) => <td key={c}>{l[c]}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );`, [["mount(<Tableau colonnes={['nom', 'age']} lignes={[{ nom: 'Awa', age: 30 }, { nom: 'Bob', age: 25 }]} />).texts('td')", ['Awa', '30', 'Bob', '25']], ["mount(<Tableau colonnes={['nom', 'age']} lignes={[]} />).texts('th')", ['nom', 'age']]], 'L\'indice comme `key` est acceptable ici : les lignes n\'ont pas d\'état. Avec un vrai identifiant, préférez-le.'),
    rc('etoiles', 1, 'Une note en étoiles', '`Etoiles({ note })` affiche 5 caractères : `★` pour chaque point, `☆` pour le reste.', '', 'function Etoiles({ note }: { note: number })', R`
  return <span>{'★'.repeat(note) + '☆'.repeat(5 - note)}</span>;`, [['mount(<Etoiles note={3} />).text()', '★★★☆☆'], ['mount(<Etoiles note={0} />).text()', '☆☆☆☆☆'], ['mount(<Etoiles note={5} />).text()', '★★★★★']], 'Ajoutez `aria-label="3 sur 5"` : lu tel quel, « étoile étoile étoile » n\'aide personne.'),
    rc('style', 1, 'Un style calculé', '`Barre({ pourcent })` rend un `<div>` dont le style a une largeur de `<pourcent>%`, sans jamais dépasser 100 %.', '', 'function Barre({ pourcent }: { pourcent: number })', R`
  return <div style={{ width: Math.min(pourcent, 100) + '%' }} />;`, [["mount(<Barre pourcent={40} />).attr('div', 0, 'style').width", '40%'], ["mount(<Barre pourcent={140} />).attr('div', 0, 'style').width", '100%']], 'Doubles accolades : les premières pour le JavaScript, les secondes pour l\'objet. Les propriétés s\'écrivent en camelCase (`backgroundColor`).'),
    rc('spread', 2, 'Un bouton réutilisable', '`Bouton({ variante, ...reste })` rend un `<button>` de classe `btn btn-<variante>` (`primaire` par défaut) et transmet **toutes** les autres props.', '', 'function Bouton({ variante = \'primaire\', ...reste }: { variante?: string; [k: string]: any })', R`
  return <button className={'btn btn-' + variante} {...reste} />;`, [["mount(<Bouton>OK</Bouton>).attr('button', 0, 'className')", 'btn btn-primaire'], ["mount(<Bouton variante=\"danger\" disabled>Non</Bouton>).attr('button', 0, 'disabled')", true], ['mount(<Bouton title="x">Envoyer</Bouton>).text()', 'Envoyer']], '`children` fait partie de `reste`. C\'est la base d\'une bibliothèque de composants.'),
    rc('groupes', 3, 'Regrouper avant d\'afficher', '`Annuaire({ noms })` : pour chaque initiale (dans l\'ordre alphabétique), un `<h2>` avec la lettre puis les `<li>` triés.', '', 'function Annuaire({ noms }: { noms: string[] })', R`
  const groupes: Record<string, string[]> = {};
  for (const n of [...noms].sort()) (groupes[n[0]] ||= []).push(n);
  return (
    <div>
      {Object.entries(groupes).map(([lettre, liste]) => (
        <section key={lettre}>
          <h2>{lettre}</h2>
          <ul>{liste.map((n) => <li key={n}>{n}</li>)}</ul>
        </section>
      ))}
    </div>
  );`, [["mount(<Annuaire noms={['Bob', 'Awa', 'Ana', 'Chen']} />).texts('h2')", ['A', 'B', 'C']], ["mount(<Annuaire noms={['Bob', 'Awa', 'Ana', 'Chen']} />).texts('li')", ['Ana', 'Awa', 'Bob', 'Chen']]], 'On copie avant de trier : `sort` modifie le tableau reçu en prop, ce qui est interdit.'),
    rc('recursif', 3, 'Un arbre de dossiers', '`Dossier({ nom, enfants })` affiche un `<li>` contenant le nom, puis, s\'il y a des enfants, un `<ul>` de `Dossier`.', '', 'function Dossier({ nom, enfants = [] }: { nom: string; enfants?: any[] })', R`
  return (
    <li>
      {nom}
      {enfants.length > 0 && <ul>{enfants.map((e) => <Dossier key={e.nom} {...e} />)}</ul>}
    </li>
  );`, [["mount(<Dossier nom=\"src\" enfants={[{ nom: 'a' }, { nom: 'b', enfants: [{ nom: 'c' }] }]} />).count('li')", 4], ["mount(<Dossier nom=\"src\" enfants={[{ nom: 'a' }, { nom: 'b', enfants: [{ nom: 'c' }] }]} />).count('ul')", 2], ['mount(<Dossier nom="seul" />).text()', 'seul']], 'Un composant peut s\'utiliser lui-même : commentaires imbriqués, menus, arborescences.'),
    rc('slots', 2, 'Plusieurs emplacements', '`Carte({ titre, pied, children })` : un `<h3>` avec le titre, un `<div>` avec les enfants, et un `<footer>` **seulement** si `pied` est fourni.', '', 'function Carte({ titre, pied, children }: { titre: any; pied?: any; children?: any })', R`
  return (
    <article>
      <h3>{titre}</h3>
      <div>{children}</div>
      {pied && <footer>{pied}</footer>}
    </article>
  );`, [["mount(<Carte titre=\"T\">corps</Carte>).count('footer')", 0], ["mount(<Carte titre=\"T\" pied={<b>fin</b>}>corps</Carte>).textOf('footer')", 'fin'], ["mount(<Carte titre=\"T\">corps</Carte>).textOf('div')", 'corps']], 'Une prop peut contenir du JSX : cela évite des composants à vingt options.'),

    // ===== État
    rc('objet', 2, 'Modifier un champ d\'un objet', '`Fiche` garde `{ nom: \'Awa\', ville: \'Lyon\' }` et affiche `<p>nom - ville</p>`. Le bouton `Déménager` met la ville à `Paris` en **gardant** le nom.', 'useState', 'function Fiche()', R`
  const [f, setF] = useState({ nom: 'Awa', ville: 'Lyon' });
  return (
    <div>
      <p>{f.nom} - {f.ville}</p>
      <button onClick={() => setF({ ...f, ville: 'Paris' })}>Déménager</button>
    </div>
  );`, [["mount(<Fiche />).textOf('p')", 'Awa - Lyon'], ["mount(<Fiche />).click('Déménager').textOf('p')", 'Awa - Paris']], '`setF({ ville: \'Paris\' })` effacerait le nom : l\'état est **remplacé**, pas fusionné.'),
    rc('modifier-liste', 2, 'Modifier un élément d\'une liste', '`Taches({ initiales })` (objets `{ id, texte, fait }`) : un `<button>` par tâche, de texte `texte ✓` si elle est faite, sinon `texte`. Un clic inverse `fait`.', 'useState', 'function Taches({ initiales }: { initiales: { id: number; texte: string; fait: boolean }[] })', R`
  const [liste, setListe] = useState(initiales);
  const basculer = (id: number) => setListe((l) => l.map((x) => (x.id === id ? { ...x, fait: !x.fait } : x)));
  return (
    <div>
      {liste.map((x) => <button key={x.id} onClick={() => basculer(x.id)}>{x.texte}{x.fait ? ' ✓' : ''}</button>)}
    </div>
  );`, [["mount(<Taches initiales={[{ id: 1, texte: 'A', fait: false }, { id: 2, texte: 'B', fait: true }]} />).texts('button')", ['A', 'B ✓']], ["mount(<Taches initiales={[{ id: 1, texte: 'A', fait: false }, { id: 2, texte: 'B', fait: true }]} />).click(0).click(1).texts('button')", ['A ✓', 'B']]], '`map` pour modifier, `filter` pour supprimer, `[...l, x]` pour ajouter. Jamais `push` ni `l[0].fait = true`.'),
    rc('derive', 2, 'Ne pas dupliquer l\'état', '`Commande({ prix })` : un bouton `+` augmente la quantité (1 au départ). Affichez `<p>quantité × prix = total</p>`, par exemple `2 × 5 = 10`. **Un seul** `useState`.', 'useState', 'function Commande({ prix }: { prix: number })', R`
  const [n, setN] = useState(1);
  return (
    <div>
      <p>{n} × {prix} = {n * prix}</p>
      <button onClick={() => setN(n + 1)}>+</button>
    </div>
  );`, [["mount(<Commande prix={5} />).click('+').textOf('p')", '2 × 5 = 10'], ["mount(<Commande prix={5} />).update(<Commande prix={7} />).textOf('p')", '1 × 7 = 7']], 'Le total se **calcule** à chaque rendu. Le mettre dans un état oblige à le tenir à jour à la main, et on finit par oublier un cas.'),
    rc('select', 1, 'Une liste déroulante contrôlée', '`Tri` : un `<select>` (options `nom` et `prix`), `nom` au départ, et `<p>Tri : …</p>` qui suit le choix.', 'useState', 'function Tri()', R`
  const [tri, setTri] = useState('nom');
  return (
    <div>
      <select value={tri} onChange={(e) => setTri(e.target.value)}>
        <option value="nom">Nom</option>
        <option value="prix">Prix</option>
      </select>
      <p>Tri : {tri}</p>
    </div>
  );`, [["mount(<Tri />).attr('select', 0, 'value')", 'nom'], ["mount(<Tri />).type(0, 'prix').textOf('p')", 'Tri : prix']], 'Contrôlé = la valeur vient de l\'état. On écrit `value` sur le `<select>`, pas `selected` sur l\'option.'),
    rc('champs', 2, 'Un seul gestionnaire pour trois champs', '`Profil` a les champs `prenom` et `ville` (attribut `name`), un **seul** état objet et un seul gestionnaire. Affichez `<p>prenom (ville)</p>`.', 'useState', 'function Profil()', R`
  const [f, setF] = useState({ prenom: '', ville: '' });
  const changer = (e: any) => setF({ ...f, [e.target.name]: e.target.value });
  return (
    <div>
      <input name="prenom" value={f.prenom} onChange={changer} />
      <input name="ville" value={f.ville} onChange={changer} />
      <p>{f.prenom} ({f.ville})</p>
    </div>
  );`, [["mount(<Profil />).type('prenom', 'Awa').type('ville', 'Lyon').textOf('p')", 'Awa (Lyon)'], ["mount(<Profil />).type('ville', 'Lyon').attr('input', 0, 'value')", '']], '`[e.target.name]` est une clé calculée. Au-delà de cinq champs, une bibliothèque comme React Hook Form devient utile.'),
    rc('annuler', 3, 'Annuler et rétablir', '`Dessin` : le bouton `Trait` ajoute 1 au nombre affiché dans `<p>`, `Annuler` revient en arrière, `Rétablir` refait. Les boutons sans effet sont désactivés.', 'useState', 'function Dessin()', R`
  const [h, setH] = useState({ passe: [] as number[], present: 0, futur: [] as number[] });
  const trait = () => setH({ passe: [...h.passe, h.present], present: h.present + 1, futur: [] });
  const annuler = () => setH({ passe: h.passe.slice(0, -1), present: h.passe[h.passe.length - 1], futur: [h.present, ...h.futur] });
  const retablir = () => setH({ passe: [...h.passe, h.present], present: h.futur[0], futur: h.futur.slice(1) });
  return (
    <div>
      <p>{h.present}</p>
      <button onClick={trait}>Trait</button>
      <button onClick={annuler} disabled={!h.passe.length}>Annuler</button>
      <button onClick={retablir} disabled={!h.futur.length}>Rétablir</button>
    </div>
  );`, [["mount(<Dessin />).click('Trait').click('Trait').click('Annuler').textOf('p')", '1'], ["mount(<Dessin />).click('Trait').click('Trait').click('Annuler').click('Rétablir').textOf('p')", '2'], ["mount(<Dessin />).attr('button', 1, 'disabled')", true], ["mount(<Dessin />).click('Trait').click('Annuler').click('Trait').attr('button', 2, 'disabled')", true]], 'Trois piles : passé, présent, futur. Possible parce que l\'état n\'est **jamais** modifié sur place.'),
    rc('panier', 3, 'Un panier complet', '`Panier({ produits })` (`{ id, nom, prix }`) : un bouton `Ajouter <nom>` par produit, puis un `<li>` par ligne `nom x quantité`, et `<p>Total : n</p>`. Ajouter deux fois augmente la quantité.', 'useState', 'function Panier({ produits }: { produits: { id: number; nom: string; prix: number }[] })', R`
  const [q, setQ] = useState<Record<number, number>>({});
  const lignes = produits.filter((p) => q[p.id]);
  const total = lignes.reduce((s, p) => s + p.prix * q[p.id], 0);
  return (
    <div>
      {produits.map((p) => (
        <button key={p.id} onClick={() => setQ((v) => ({ ...v, [p.id]: (v[p.id] || 0) + 1 }))}>Ajouter {p.nom}</button>
      ))}
      <ul>{lignes.map((p) => <li key={p.id}>{p.nom} x {q[p.id]}</li>)}</ul>
      <p>Total : {total}</p>
    </div>
  );`, [["mount(<Panier produits={P} />).click('Ajouter Café').click('Ajouter Café').click('Ajouter Thé').texts('li')", ['Café x 2', 'Thé x 1'], { p: "const P = [{ id: 1, nom: 'Café', prix: 3 }, { id: 2, nom: 'Thé', prix: 2 }];" }], ["mount(<Panier produits={P} />).click('Ajouter Café').click('Ajouter Café').click('Ajouter Thé').textOf('p')", 'Total : 8', { p: "const P = [{ id: 1, nom: 'Café', prix: 3 }, { id: 2, nom: 'Thé', prix: 2 }];" }], ["mount(<Panier produits={P} />).textOf('p')", 'Total : 0', { p: "const P = [{ id: 1, nom: 'Café', prix: 3 }];" }]], 'L\'état ne contient que les **quantités** par identifiant : le nom et le prix restent à un seul endroit.'),
    rc('etapes', 2, 'Un formulaire en étapes', '`Assistant({ etapes })` affiche `<h2>` avec l\'étape courante, `Précédent` (désactivé au début) et `Suivant`, qui devient `Terminer` à la dernière. Après `Terminer` : `<p>Merci</p>` seul.', 'useState', 'function Assistant({ etapes }: { etapes: string[] })', R`
  const [i, setI] = useState(0);
  if (i === etapes.length) return <p>Merci</p>;
  return (
    <div>
      <h2>{etapes[i]}</h2>
      <button disabled={i === 0} onClick={() => setI(i - 1)}>Précédent</button>
      <button onClick={() => setI(i + 1)}>{i === etapes.length - 1 ? 'Terminer' : 'Suivant'}</button>
    </div>
  );`, [["mount(<Assistant etapes={['Nom', 'Adresse']} />).click('Suivant').textOf('h2')", 'Adresse'], ["mount(<Assistant etapes={['Nom', 'Adresse']} />).attr('button', 0, 'disabled')", true], ["mount(<Assistant etapes={['Nom', 'Adresse']} />).click('Suivant').click('Terminer').text()", 'Merci']], 'Un seul nombre suffit à décrire tout l\'écran.'),
    rc('key-reset', 3, 'Remettre un composant à zéro', '`Editeur` garde son propre brouillon. Écrivez `Page({ client })` qui rend `<Editeur nom={client} />` et **repart de zéro** quand `client` change.', 'useState', 'function Page({ client }: { client: string })', R`
  return <Editeur key={client} nom={client} />;`, [["mount(<Page client=\"Awa\" />).type(0, 'modifié').update(<Page client=\"Bob\" />).attr('input', 0, 'value')", 'Bob'], ["mount(<Page client=\"Awa\" />).type(0, 'modifié').attr('input', 0, 'value')", 'modifié']], 'Changer la `key` détruit l\'ancien composant et en crée un nouveau. Bien plus sûr qu\'un `useEffect` qui recopie la prop.', R`
function Editeur({ nom }: { nom: string }) {
  const [v, setV] = useState(nom);
  return <input value={v} onChange={(e) => setV(e.target.value)} />;
}`),

    // ===== Hooks
    fx('use-historique', 2, 'Hook : liste bornée', 'Écrivez `useHistorique(max)` : renvoie `[liste, ajouter]`. `ajouter(x)` place `x` en tête, et la liste ne garde que les `max` derniers.', 'useState', 'function useHistorique(max: number): [string[], (x: string) => void]', R`
  const [liste, setListe] = useState<string[]>([]);
  const ajouter = (x: string) => setListe((l) => [x, ...l].slice(0, max));
  return [liste, ajouter];`, 'return [[], () => {}];', [["mount(<Demo />).click('a').click('b').click('c').textOf('p')", 'c,b', { p: "function Demo() { const [l, aj] = useHistorique(2); return <div><p>{l.join()}</p>{['a', 'b', 'c'].map((x) => <button key={x} onClick={() => aj(x)}>{x}</button>)}</div>; }" }]], 'Un hook personnalisé est une fonction dont le nom commence par `use` et qui utilise d\'autres hooks. Chaque composant qui l\'appelle a son **propre** état.'),
    fx('use-champ', 2, 'Hook : un champ de formulaire', '`useChamp(depart)` renvoie `{ value, onChange, vider }`, à utiliser ainsi : `<input value={c.value} onChange={c.onChange} />`.', 'useState', 'function useChamp(depart: string)', R`
  const [value, setValue] = useState(depart);
  return { value, onChange: (e: any) => setValue(e.target.value), vider: () => setValue('') };`, 'return { value: depart, onChange: (e: any) => {}, vider: () => {} };', [["mount(<Demo />).type(0, 'abc').textOf('p')", 'abc', { p: 'function Demo() { const c = useChamp("x"); return <div><input value={c.value} onChange={c.onChange} /><p>{c.value}</p><button onClick={c.vider}>v</button></div>; }' }], ["mount(<Demo />).type(0, 'abc').click('v').textOf('p')", '', { p: 'function Demo() { const c = useChamp("x"); return <div><input value={c.value} onChange={c.onChange} /><p>{c.value}</p><button onClick={c.vider}>v</button></div>; }' }]], 'Extraire la logique, pas l\'affichage : chaque écran garde ses propres balises.'),
    fx('use-debounce', 3, 'Hook : attendre la fin de la frappe', '`useDebounce(valeur, ms)` renvoie la valeur, mais seulement après `ms` millisecondes **sans changement**.', 'useState, useEffect', 'function useDebounce<T>(valeur: T, ms: number): T', R`
  const [stable, setStable] = useState(valeur);
  useEffect(() => {
    const id = setTimeout(() => setStable(valeur), ms);
    return () => clearTimeout(id);
  }, [valeur, ms]);
  return stable;`, 'return valeur;', [["m.text()", 'a', { p: 'function Demo({ v }: { v: string }) { return <p>{useDebounce(v, 40)}</p>; }\nconst m = mount(<Demo v="a" />); m.update(<Demo v="ab" />); m.update(<Demo v="abc" />);' }], ["(await m.wait(90), m.text())", 'abc', { p: 'function Demo({ v }: { v: string }) { return <p>{useDebounce(v, 40)}</p>; }\nconst m = mount(<Demo v="a" />); m.update(<Demo v="abc" />);' }]], 'Le nettoyage annule le minuteur précédent à chaque frappe. Une recherche passe ainsi de dix requêtes à une.'),
    rc('minuteur', 2, 'Un compte à rebours', '`Rebours({ depart, pas })` affiche `<p>n</p>`, diminue de 1 toutes les `pas` millisecondes et s\'arrête à 0.', 'useState, useEffect', 'function Rebours({ depart, pas }: { depart: number; pas: number })', R`
  const [n, setN] = useState(depart);
  useEffect(() => {
    if (n === 0) return;
    const id = setTimeout(() => setN(n - 1), pas);
    return () => clearTimeout(id);
  }, [n, pas]);
  return <p>{n}</p>;`, [['mount(<Rebours depart={3} pas={10} />).text()', '3'], ['(await m.wait(150), m.text())', '0', { p: 'const m = mount(<Rebours depart={3} pas={10} />);' }]], 'Sans nettoyage, le minuteur continue après la disparition du composant.'),
    rc('course', 3, 'La réponse arrivée trop tard', '`Fiche({ id, charger })` : `charger(id)` renvoie une promesse de nom. Affichez `…` pendant l\'attente puis le nom. Une réponse **périmée** (ancien `id`) doit être ignorée.', 'useState, useEffect', 'function Fiche({ id, charger }: { id: number; charger: (id: number) => Promise<string> })', R`
  const [nom, setNom] = useState<string | null>(null);
  useEffect(() => {
    let actuel = true;
    setNom(null);
    charger(id).then((n) => { if (actuel) setNom(n); });
    return () => { actuel = false; };
  }, [id]);
  return <p>{nom ?? '…'}</p>;`, [['(await m.wait(120), m.text())', 'client 2', { p: "const charger = (id: number) => new Promise<string>((r) => setTimeout(() => r('client ' + id), id === 1 ? 60 : 10));\nconst m = mount(<Fiche id={1} charger={charger} />); m.update(<Fiche id={2} charger={charger} />);" }], ['m.text()', '…', { p: "const charger = (id: number) => new Promise<string>((r) => setTimeout(() => r('x'), 30));\nconst m = mount(<Fiche id={1} charger={charger} />);" }]], 'Sans le drapeau, la réponse lente du client 1 remplace celle du client 2. TanStack Query règle ce problème, plus le cache et les nouvelles tentatives.'),
    rc('erreur-chargement', 2, 'Trois états d\'un chargement', '`Liste({ charger })` : `Chargement…`, puis un `<li>` par élément, ou `<p role="alert">Erreur : message</p>` si la promesse échoue.', 'useState, useEffect', 'function Liste({ charger }: { charger: () => Promise<string[]> })', R`
  const [data, setData] = useState<string[] | null>(null);
  const [erreur, setErreur] = useState('');
  useEffect(() => {
    charger().then(setData, (e) => setErreur(e.message));
  }, []);
  if (erreur) return <p role="alert">Erreur : {erreur}</p>;
  if (!data) return <p>Chargement…</p>;
  return <ul>{data.map((x) => <li key={x}>{x}</li>)}</ul>;`, [['mount(<Liste charger={() => new Promise(() => {})} />).text()', 'Chargement…'], ["(await m.wait(20), m.texts('li'))", ['a', 'b'], { p: "const m = mount(<Liste charger={() => Promise.resolve(['a', 'b'])} />);" }], ['(await m.wait(20), m.text())', 'Erreur : 503', { p: "const m = mount(<Liste charger={() => Promise.reject(new Error('503'))} />);" }]], 'Il existe un quatrième état, souvent oublié : la liste **vide**.'),
    rc('ref-focus', 2, 'Compter sans réafficher', '`Clics` : chaque clic sur `Cliquer` augmente un compteur dans une **ref** (l\'écran ne change pas). `Afficher` met ce nombre dans `<p>` (vide au départ).', 'useRef, useState', 'function Clics()', R`
  const n = useRef(0);
  const [vu, setVu] = useState<number | null>(null);
  return (
    <div>
      <button onClick={() => { n.current++; }}>Cliquer</button>
      <button onClick={() => setVu(n.current)}>Afficher</button>
      <p>{vu}</p>
    </div>
  );`, [["mount(<Clics />).click('Cliquer').click('Cliquer').textOf('p')", ''], ["mount(<Clics />).click('Cliquer').click('Cliquer').click('Afficher').textOf('p')", '2']], 'Une ref garde une valeur entre les rendus **sans** en déclencher : minuteurs, éléments du DOM, dernière valeur envoyée.'),
    fx('reducer-panier', 3, 'Un reducer de panier', 'Écrivez le reducer pur. État : `{ [id]: quantité }`. Actions : `{ type: \'ajouter\', id }`, `{ type: \'retirer\', id }` (la clé disparaît à 0), `{ type: \'vider\' }`. Action inconnue : même état.', '', 'function reducer(etat: Record<string, number>, action: { type: string; id?: string }): Record<string, number>', R`
  const id = action.id || '';
  switch (action.type) {
    case 'ajouter': return { ...etat, [id]: (etat[id] || 0) + 1 };
    case 'retirer': {
      const { [id]: n, ...reste } = etat;
      return n > 1 ? { ...reste, [id]: n - 1 } : reste;
    }
    case 'vider': return {};
    default: return etat;
  }`, 'return etat;', [["reducer({ a: 1 }, { type: 'ajouter', id: 'a' })", { a: 2 }], ["reducer({}, { type: 'ajouter', id: 'b' })", { b: 1 }], ["reducer({ a: 1, b: 2 }, { type: 'retirer', id: 'a' })", { b: 2 }], ["reducer({ a: 1 }, { type: 'vider' })", {}], ["(reducer(e, { type: 'ajouter', id: 'a' }), e)", { a: 1 }, { p: 'const e = { a: 1 };', label: 'l\'ancien état n\'est pas modifié' }]], 'Un reducer est une fonction pure : facile à tester, sans rien afficher. Redux et Zustand reposent sur la même idée.'),
    rc('contexte', 3, 'Un contexte et son hook', 'Créez `Panier` : un contexte, un `PanierProvider` qui garde un nombre, et `usePanier()` qui renvoie `{ n, ajouter }`. Écrivez `Entete` (`<p>n</p>`) et `Produit` (bouton `Acheter`) dans `App`.', 'useState, useContext, createContext', 'function App()', R`
  return (
    <PanierProvider>
      <Entete />
      <Produit />
    </PanierProvider>
  );
}

const Ctx = createContext({ n: 0, ajouter: () => {} });
const usePanier = () => useContext(Ctx);

function PanierProvider({ children }: { children: any }) {
  const [n, setN] = useState(0);
  return <Ctx.Provider value={{ n, ajouter: () => setN((v) => v + 1) }}>{children}</Ctx.Provider>;
}

function Entete() {
  return <p>{usePanier().n}</p>;
}

function Produit() {
  const { ajouter } = usePanier();
  return <button onClick={ajouter}>Acheter</button>;`, [["mount(<App />).textOf('p')", '0'], ["mount(<App />).click('Acheter').click('Acheter').textOf('p')", '2']], 'Le contexte évite de faire passer une prop par dix composants. Il ne remplace pas un gestionnaire d\'état : tout consommateur se réaffiche à chaque changement.'),
    ck('memo', 3, 'Éviter un rendu inutile', 'react', 'Le composant `Ligne` compte ses rendus. Faites que `App` ne le réaffiche **pas** quand on clique sur `+1` : utilisez `memo` et `useCallback`.', MEMO + R`function App() {
  const [n, setN] = useState(0);
  return (
    <div>
      <button onClick={() => setN(n + 1)}>+1</button>
      <p>{n}</p>
      <Ligne onChoisir={() => {}} />
    </div>
  );
}
`, MEMO + R`const LigneMemo = memo(Ligne);

function App() {
  const [n, setN] = useState(0);
  const choisir = useCallback(() => {}, []);
  return (
    <div>
      <button onClick={() => setN(n + 1)}>+1</button>
      <p>{n}</p>
      <LigneMemo onChoisir={choisir} />
    </div>
  );
}
`, [["(m.click('+1').click('+1'), [m.textOf('p'), rendus.n - avant])", ['2', 0], { p: 'const m = mount(<App />); const avant = rendus.n;' }], ["mount(<App />).count('li')", 1]], '`memo` compare les props : une fonction recréée à chaque rendu suffit à l\'annuler, d\'où `useCallback`. Mesurez avant d\'optimiser ; le compilateur React le fait de plus en plus à votre place.'),
    rc('confirmer', 2, 'Demander confirmation', '`Supprimer({ onConfirmer })` : un bouton `Supprimer`. Au clic, il laisse place à `Oui` et `Non`. `Oui` appelle `onConfirmer` puis revient au départ, `Non` revient seulement.', 'useState', 'function Supprimer({ onConfirmer }: { onConfirmer: () => void })', R`
  const [demande, setDemande] = useState(false);
  if (!demande) return <button onClick={() => setDemande(true)}>Supprimer</button>;
  return (
    <span>
      <button onClick={() => { onConfirmer(); setDemande(false); }}>Oui</button>
      <button onClick={() => setDemande(false)}>Non</button>
    </span>
  );`, [["(mount(<Supprimer onConfirmer={() => { n++; }} />).click('Supprimer').click('Oui'), n)", 1, { p: 'let n = 0;' }], ["(mount(<Supprimer onConfirmer={() => { n++; }} />).click('Supprimer').click('Non'), n)", 0, { p: 'let n = 0;' }], ["mount(<Supprimer onConfirmer={() => {}} />).click('Supprimer').texts('button')", ['Oui', 'Non']]], 'Le composant ne sait pas **ce** qu\'on supprime : il prévient son parent. Il sera donc réutilisable partout.'),
    rc('infini', 2, 'Afficher plus', '`Liste({ articles, pas })` montre les `pas` premiers `<li>`, puis un bouton `Voir plus` en ajoute `pas` à chaque clic. Le bouton disparaît quand tout est affiché.', 'useState', 'function Liste({ articles, pas }: { articles: string[]; pas: number })', R`
  const [n, setN] = useState(pas);
  return (
    <div>
      <ul>{articles.slice(0, n).map((a) => <li key={a}>{a}</li>)}</ul>
      {n < articles.length && <button onClick={() => setN(n + pas)}>Voir plus</button>}
    </div>
  );`, [["mount(<Liste articles={['a', 'b', 'c', 'd', 'e']} pas={2} />).texts('li')", ['a', 'b']], ["mount(<Liste articles={['a', 'b', 'c', 'd', 'e']} pas={2} />).click('Voir plus').click('Voir plus').count('button')", 0], ["mount(<Liste articles={['a', 'b', 'c', 'd', 'e']} pas={2} />).click('Voir plus').count('li')", 4]], 'Au-delà de quelques centaines d\'éléments, on n\'affiche que la partie visible (virtualisation).'),
    rc('memo-filtre', 2, 'Recherche et tri ensemble', '`Catalogue({ produits })` (`{ nom, prix }`) : un `<input>` filtre par nom (casse ignorée) et un bouton `Prix` alterne tri croissant puis décroissant. Affichez un `<li>` par nom.', 'useState', 'function Catalogue({ produits }: { produits: { nom: string; prix: number }[] })', R`
  const [q, setQ] = useState('');
  const [sens, setSens] = useState(0);
  const vus = produits
    .filter((p) => p.nom.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sens * (a.prix - b.prix));
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} />
      <button onClick={() => setSens(sens === 1 ? -1 : 1)}>Prix</button>
      <ul>{vus.map((p) => <li key={p.nom}>{p.nom}</li>)}</ul>
    </div>
  );`, [["mount(<Catalogue produits={P} />).click('Prix').texts('li')", ['Thé', 'Café', 'Tasse'], { p: "const P = [{ nom: 'Café', prix: 5 }, { nom: 'Tasse', prix: 9 }, { nom: 'Thé', prix: 3 }];" }], ["mount(<Catalogue produits={P} />).type(0, 't').click('Prix').click('Prix').texts('li')", ['Tasse', 'Thé'], { p: "const P = [{ nom: 'Café', prix: 5 }, { nom: 'Tasse', prix: 9 }, { nom: 'Thé', prix: 3 }];" }], ["mount(<Catalogue produits={P} />).texts('li')", ['Café', 'Tasse', 'Thé'], { p: "const P = [{ nom: 'Café', prix: 5 }, { nom: 'Tasse', prix: 9 }, { nom: 'Thé', prix: 3 }];" }]], '`filter` crée un nouveau tableau : le `sort` qui suit ne touche donc pas aux props.'),

    rc('compte-mots', 1, 'Compter les mots', '`Redaction` : une `<textarea>` et `<p>n mot(s)</p>` qui suit la frappe. Les espaces en trop ne comptent pas.', 'useState', 'function Redaction()', R`
  const [texte, setTexte] = useState('');
  const n = texte.split(/\s+/).filter(Boolean).length;
  return (
    <div>
      <textarea value={texte} onChange={(e) => setTexte(e.target.value)} />
      <p>{n} mot(s)</p>
    </div>
  );`, [["mount(<Redaction />).textOf('p')", '0 mot(s)'], ["mount(<Redaction />).type(0, '  deux   mots ').textOf('p')", '2 mot(s)']], 'Encore une valeur calculée : pas de second état.'),
    rc('coche', 1, 'Accepter pour continuer', '`Conditions` : une case à cocher et un bouton `Continuer`, désactivé tant que la case n\'est pas cochée.', 'useState', 'function Conditions()', R`
  const [ok, setOk] = useState(false);
  return (
    <div>
      <label><input type="checkbox" checked={ok} onChange={() => setOk(!ok)} /> J'accepte</label>
      <button disabled={!ok}>Continuer</button>
    </div>
  );`, [["mount(<Conditions />).attr('button', 0, 'disabled')", true], ["mount(<Conditions />).attr('input', 0, 'checked')", false]], 'Une case utilise `checked`, pas `value`.'),
    rc('menu-accordeon', 2, 'Un seul panneau ouvert', '`Accordeon({ sections })` (`{ titre, texte }`) : un `<button>` par titre. Cliquer ouvre son `<p>` et ferme les autres ; recliquer le ferme.', 'useState', 'function Accordeon({ sections }: { sections: { titre: string; texte: string }[] })', R`
  const [ouvert, setOuvert] = useState<string | null>(null);
  return (
    <div>
      {sections.map((s) => (
        <div key={s.titre}>
          <button aria-expanded={ouvert === s.titre} onClick={() => setOuvert(ouvert === s.titre ? null : s.titre)}>{s.titre}</button>
          {ouvert === s.titre && <p>{s.texte}</p>}
        </div>
      ))}
    </div>
  );`, [["mount(<Accordeon sections={S} />).click('A').click('B').texts('p')", ['bb'], { p: "const S = [{ titre: 'A', texte: 'aa' }, { titre: 'B', texte: 'bb' }];" }], ["mount(<Accordeon sections={S} />).click('A').click('A').count('p')", 0, { p: "const S = [{ titre: 'A', texte: 'aa' }, { titre: 'B', texte: 'bb' }];" }]], 'Un seul état dans le **parent** garantit qu\'un seul panneau est ouvert. Un booléen par panneau ne le pourrait pas.'),
    rc('meilleur', 2, 'Tout cocher', '`Selection({ noms })` : un bouton `Tout` sélectionne tout, ou désélectionne tout si tout l\'est déjà ; un bouton par nom inverse sa sélection. Affichez `<p>n sur total</p>`.', 'useState', 'function Selection({ noms }: { noms: string[] })', R`
  const [choix, setChoix] = useState<string[]>([]);
  const tout = choix.length === noms.length;
  const inverser = (n: string) => setChoix(choix.includes(n) ? choix.filter((x) => x !== n) : [...choix, n]);
  return (
    <div>
      <button onClick={() => setChoix(tout ? [] : noms)}>Tout</button>
      {noms.map((n) => <button key={n} onClick={() => inverser(n)}>{n}</button>)}
      <p>{choix.length} sur {noms.length}</p>
    </div>
  );`, [["mount(<Selection noms={['a', 'b', 'c']} />).click('Tout').textOf('p')", '3 sur 3'], ["mount(<Selection noms={['a', 'b', 'c']} />).click('Tout').click('b').textOf('p')", '2 sur 3'], ["mount(<Selection noms={['a', 'b']} />).click('Tout').click('Tout').textOf('p')", '0 sur 2']], '« Tout est coché » se **déduit** de la sélection : inutile d\'en faire un état.'),

    // ===== Questions
    q('fetch-effet', 2, 'Un effet asynchrone', 'Pourquoi `useEffect(async () => { … })` est-il refusé ?', ['Un effet doit renvoyer un nettoyage, pas une promesse', 'Les effets ne peuvent pas appeler le réseau', '`async` n\'existe pas dans un fichier JSX', 'Le composant doit lui aussi être asynchrone'], 'Déclarez une fonction `async` **dans** l\'effet, puis appelez-la.'),
    q('mutation-props', 2, 'Trier une prop', 'Un composant fait `articles.sort()` sur sa prop. Quel est le problème ?', ['Il modifie le tableau du parent', '`sort` ne fonctionne pas sur une prop', 'Le tri est perdu au rendu suivant', 'React refuse les tableaux en prop'], 'Les props sont en lecture seule : `[...articles].sort()` ou `articles.toSorted()`.'),
    q('lien-routeur', 1, 'Un lien qui recharge tout', 'Avec React Router, pourquoi écrire `<Link to="/a">` et non `<a href="/a">` ?', ['`<a>` recharge la page et perd l\'état', '`<a>` est interdit dans du JSX', '`<Link>` ouvre un nouvel onglet', '`<a>` ne peut pas recevoir de style'], 'Pour un site **externe**, gardez `<a>`.'),
    q('batch', 2, 'Trois fois +1', 'Avec `n = 0`, un clic exécute `setN(n + 1); setN(n + 1); setN(n + 1);`. Que vaut `n` ensuite ?', ['1', '3', '0', '2'], 'Les trois appels lisent la même valeur figée. Avec `setN((v) => v + 1)` trois fois, on obtient 3.'),
    q('apres-set', 2, 'La valeur juste après', 'On écrit `setNom(\'Awa\'); console.log(nom);`. Qu\'affiche la console ?', ['L\'ancienne valeur', '`Awa`', '`undefined`', 'Une erreur de rendu'], '`setNom` prépare le **prochain** rendu. La variable de celui-ci ne change jamais.'),
    q('boucle-rendu', 2, 'Too many re-renders', 'Quelle ligne provoque `Too many re-renders` ?', ['`<button onClick={setN(n + 1)}>`', '`<button onClick={() => setN(n + 1)}>`', '`<button onClick={ajouter}>`', '`<button onClick={(e) => ajouter(e)}>`'], 'Les parenthèses **appellent** la fonction pendant le rendu, ce qui relance un rendu, sans fin.'),
    q('effet-objet', 3, 'Un effet qui tourne en boucle', 'L\'effet `useEffect(() => { charger(filtre).then(setData) }, [filtre])` s\'exécute sans arrêt. `filtre` vaut `{ ville }`, créé dans le composant. Pourquoi ?', ['L\'objet est recréé à chaque rendu', '`setData` est interdit dans un effet', 'La promesse renvoie toujours la même donnée', 'Le tableau de dépendances est trop court'], 'React compare avec `Object.is` : deux objets identiques sont différents. Dépendez de `ville`, une simple chaîne.'),
    q('effet-inutile', 2, 'Un effet de trop', 'Quand **n\'a-t-on pas** besoin d\'un `useEffect` ?', ['Pour calculer une valeur à partir des props', 'Pour s\'abonner à un WebSocket', 'Pour lancer un minuteur', 'Pour relier une bibliothèque de cartes'], 'Un effet synchronise avec l\'**extérieur**. Un calcul se fait pendant le rendu, une réaction à un clic dans son gestionnaire.'),
    q('strict', 2, 'Deux appels au démarrage', 'En développement, un effet s\'exécute deux fois au montage. Pourquoi ?', ['`StrictMode` vérifie le nettoyage', 'Le composant est importé deux fois', 'Le navigateur recharge la page', 'Un état est mal initialisé'], 'Seulement en développement. Si le double appel casse quelque chose, il manque un nettoyage.'),
    q('key-index', 2, 'L\'indice comme key', 'Une liste de champs de saisie utilise l\'indice comme `key`. On supprime le premier élément. Que voit-on ?', ['Les textes saisis se décalent d\'une ligne', 'Rien, l\'affichage reste correct', 'Une erreur bloque toute la page', 'La liste entière est vidée'], 'L\'élément d\'indice 0 existe toujours pour React : il garde son état. Utilisez un identifiant stable.'),
    q('random-key', 2, 'key={Math.random()}', 'Quel est l\'effet de `key={Math.random()}` ?', ['Chaque élément est recréé à chaque rendu', 'Les éléments s\'affichent dans un ordre aléatoire', 'React affiche plus vite les longues listes', 'Les doublons sont supprimés automatiquement'], 'Focus perdu, état perdu, animations relancées : le pire choix.'),
    q('composant-dedans', 3, 'Un composant dans un composant', 'Un champ perd le focus à chaque frappe. Son composant est déclaré **à l\'intérieur** d\'un autre. Pourquoi ?', ['C\'est un nouveau type à chaque rendu', 'Le champ n\'a pas d\'attribut `name`', 'Le parent contient trop d\'états', 'La prop `value` est obligatoire'], 'React voit un composant différent, détruit l\'ancien et recrée tout. Déclarez toujours les composants au niveau du fichier.'),
    q('html-danger', 2, 'dangerouslySetInnerHTML', 'React protège-t-il du XSS ?', ['Oui, sauf avec `dangerouslySetInnerHTML`', 'Non, il faut échapper chaque texte à la main', 'Oui, dans tous les cas sans exception', 'Seulement si la page est servie en HTTPS'], 'Tout texte entre accolades est échappé. Restent `dangerouslySetInnerHTML` (à nettoyer avec DOMPurify) et les liens `javascript:`.'),
    q('server', 3, 'Composants serveur', 'Que ne peut **pas** faire un composant serveur (React Server Component) ?', ['Utiliser `useState`', 'Lire directement la base de données', 'Afficher un composant client', 'Être asynchrone'], 'Il s\'exécute sur le serveur et n\'envoie pas de JavaScript. L\'interactivité demande `\'use client\'` en tête de fichier.'),
    q('ssr', 2, 'Hydratation', 'L\'erreur `Hydration failed` apparaît avec Next.js. Quelle cause est la plus fréquente ?', ['Le serveur et le navigateur n\'affichent pas pareil', 'Le serveur manque de mémoire vive', 'Le composant a trop de props', 'La page contient plusieurs formulaires'], 'Exemples : `new Date()`, `Math.random()`, `localStorage` lus pendant le rendu. On les lit dans un effet.'),
    q('zustand', 2, 'Où ranger l\'état ?', 'La liste des produits vient du serveur et sert à plusieurs écrans. Quel outil convient le mieux ?', ['TanStack Query (ou SWR)', 'Un `useState` recopié dans chaque écran', 'Une variable globale dans un fichier', 'Un champ caché dans la page'], 'Les données du serveur ont besoin de cache, de fraîcheur et de relances. Un état d\'interface partagé (thème, menu) : contexte ou Zustand.'),
    q('lazy', 2, 'Charger à la demande', 'La page d\'administration pèse 800 Ko et peu de gens l\'ouvrent. Que faire ?', ['`lazy(() => import(\'./Admin\'))` avec `Suspense`', 'La placer dans un fichier CSS séparé', 'La masquer avec `display: none`', 'La charger en premier, avant le reste'], 'Le code part dans un fichier à part, téléchargé seulement à l\'ouverture de la route.'),
    q('error-boundary', 2, 'Une page blanche', 'Une erreur dans un seul composant fait disparaître **toute** l\'application. Que manque-t-il ?', ['Un `ErrorBoundary`', 'Un `try/catch` autour du JSX', 'Un second `StrictMode`', 'Une `key` sur le composant'], 'Placez-en un par grande zone. Il n\'attrape ni les erreurs des gestionnaires d\'évènements, ni celles du code asynchrone.'),
    q('tester', 2, 'Que tester ?', 'Avec Testing Library, quelle recherche d\'élément faut-il préférer ?', ['`getByRole(\'button\', { name: \'Envoyer\' })`', '`container.querySelector(\'.btn-3\')`', '`getByTestId(\'b1\')` pour tous les éléments', '`container.children[0].children[2]`'], 'On cherche comme un utilisateur. Le test survit à un changement de style, et vérifie l\'accessibilité au passage.'),
    q('vite', 1, 'Créer un projet', 'Quelle commande crée un projet React avec TypeScript ?', ['`npm create vite@latest boutique -- --template react-ts`', '`npm install react-app boutique --typescript`', '`npx react new boutique --lang ts`', '`node create react boutique`'], 'Create React App est abandonné depuis 2025. Pour un site complet avec rendu serveur : `npx create-next-app@latest`.'),
    q('env-vite', 2, 'Une clé dans le navigateur', 'Une clé secrète est dans `VITE_CLE_API`. Est-elle protégée ?', ['Non, elle est écrite dans le JavaScript livré', 'Oui, le fichier `.env` n\'est jamais lu', 'Oui, Vite la chiffre pendant la construction', 'Seulement si le site est en HTTPS'], 'Tout ce qui arrive au navigateur est public. Une clé secrète reste sur votre serveur, qui fait l\'appel.'),
    q('usecallback', 3, 'useCallback partout ?', 'Faut-il envelopper toutes les fonctions dans `useCallback` ?', ['Non, seulement si l\'identité de la fonction compte', 'Oui, chaque fonction recréée ralentit la page', 'Oui, sinon les évènements sont perdus', 'Non, car il est supprimé depuis React 18'], 'Utile pour un enfant `memo` ou une dépendance d\'effet. Ailleurs, il complique le code sans gain mesurable.'),
    q('controle', 2, 'Avertissement « uncontrolled »', '`changing an uncontrolled input to be controlled` : quelle est la cause ?', ['`value` valait `undefined` au premier rendu', 'Le champ n\'a pas d\'étiquette', '`onChange` est appelé trop souvent', 'Le formulaire contient deux boutons'], 'Initialisez avec `useState(\'\')`, ou écrivez `value={v ?? \'\'}`.'),
    q('portail', 2, 'Une fenêtre coupée', 'Une fenêtre modale est coupée par le `overflow: hidden` d\'un parent. Quelle solution React ?', ['`createPortal`', '`forwardRef`', '`useReducer`', '`Suspense`'], 'Le portail l\'affiche ailleurs dans la page, mais les évènements et le contexte suivent toujours l\'arbre React.'),
    q('transition', 3, 'Une saisie saccadée', 'Filtrer 10 000 lignes ralentit la frappe. Quel hook garde le champ réactif ?', ['`useDeferredValue`', '`useId`', '`useLayoutEffect`', '`useImperativeHandle`'], 'La frappe s\'affiche tout de suite, la liste suit quand React a le temps. `useTransition` fait la même chose pour une mise à jour d\'état.'),
    q('ts-props', 1, 'Typer une prop facultative', 'Comment déclarer une prop `titre` facultative ?', ['`titre?: string`', '`titre: optional string`', '`?titre: string`', '`titre: string = null`'], 'La valeur par défaut se donne dans les paramètres : `({ titre = \'Sans titre\' })`.'),
    q('evenement-type', 2, 'Typer un évènement', 'Quel type pour `e` dans `onChange` d\'un `<input>` ?', ['`React.ChangeEvent<HTMLInputElement>`', '`Event<string>`', '`React.InputValue`', '`HTMLInputElement`'], 'Astuce : écrivez le gestionnaire directement dans le JSX, survolez `e`, et copiez le type affiché.'),
    out('ordre-effets', 3, 'Dans quel ordre ?', 'javascript', R`// Simplification du cycle d'un composant : rendu, puis effets, puis nettoyage avant l'effet suivant.
const journal = [];
let nettoyage = null;
function rendre(n) {
  journal.push('rendu' + n);
  if (nettoyage) nettoyage();
  journal.push('effet' + n);
  nettoyage = () => journal.push('nettoyage' + n);
}
rendre(1);
rendre(2);
console.log(journal.join(' '));`, 'rendu1 effet1 rendu2 nettoyage1 effet2', 'Le nettoyage de l\'**ancien** effet passe juste avant le nouvel effet, avec les anciennes valeurs.'),
    out('object-is', 2, 'Est-ce que l\'état a changé ?', 'javascript', R`const a = { n: 1 };
const b = a;
b.n = 2;
const c = { ...a };
console.log(Object.is(a, b), Object.is(a, c));`, 'true false', 'Muter `a` garde la même référence : React croit que rien n\'a changé et n\'affiche rien. La copie `c` déclenche un rendu.'),
    t('hook-prefixe', 1, 'Nommer un hook', 'Par quel mot doit commencer le nom d\'un hook personnalisé ?', ['use'], 'Le linter s\'appuie dessus pour vérifier les règles des hooks.'),
    t('classname', 1, 'Attribut class', 'Quel attribut JSX remplace `class` ?', ['className'], 'De même, `for` devient `htmlFor` et `tabindex` devient `tabIndex`.'),
    t('props-children', 1, 'Le contenu entre les balises', 'Quelle prop contient ce qui est écrit entre `<Carte>` et `</Carte>` ?', ['children', 'props.children'], 'Son type est `React.ReactNode`.'),
  ]);
})();
