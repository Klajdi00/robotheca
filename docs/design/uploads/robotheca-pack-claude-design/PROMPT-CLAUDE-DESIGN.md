Refonte complète de robotheca.org. Les images du dossier `references/` montrent la direction à suivre : respecte-les.

## Le projet
Robotheca est la bibliothèque open source des robots physiques. Elle compte 475 robots, 808 logiciels et 79 modèles d'IA, chacun avec ses licences et son code source sur GitHub, et avec ses pièces, son code et son guide de montage quand les créateurs les publient. Chaque robot a une note de constructibilité sur 100 (« buildability »).

Le site actuel est en Next.js. Les visiteurs le trouvent « généré par IA » et trop serré, sans espace pour respirer. Le site reste en anglais.

## Le principe : une bibliothèque calme
- **Moins de choses par écran, plus grandes, avec beaucoup d'air.** Les sections sont espacées de 150 px, les cartes de 32 px.
- **Les photos des robots portent la page.** Pas de boîtes autour des cartes : la photo (arrondi 14 px) est posée sur la couleur de surface, et le texte est directement sur la page.
- **Sur une carte :**
  - en haut, le type et le niveau ;
  - le nom ;
  - une description de deux lignes ;
  - en bas, une seule ligne de données : la note et le coût.

  Tout le reste va sur la fiche du robot.
- **Les listes remplacent les boîtes :** des filets fins séparent les lignes. Jamais de boîte dans une boîte.
- **La note de constructibilité est la signature du site :** une barre de traits fins, dont la couleur d'accent remplit les traits obtenus.
  - Sur les cartes et en haut de la fiche, 20 traits pour 100 points.
  - Dans le détail de la note (fiche robot), un trait vaut un point par critère : 20/20, 13/15, etc.

## Deux thèmes, le même design : bleu, blanc, noir (l'identité actuelle de Robotheca)
**Clair (par défaut) :**
- fond `#FFFFFF`, surface (derrière les photos) `#F1F2F4` ;
- texte `#0B0B0C`, texte secondaire `#5C6068` ;
- filets `#E3E5E9`, bleu `#1F6FEB`.

**Sombre (bouton dans l'en-tête) :**
- fond `#0B0B0C`, surface `#17181B` ;
- texte `#F5F5F6`, texte secondaire `#9A9CA3` ;
- filets `#24262B`, bleu `#1F6FEB`.

**Le bleu sert** aux boutons principaux (Search, Sign up, Download, Import from GitHub), aux traits de la note, à « Ready to build » et au contour de focus. Les boutons secondaires ont un contour fin. Aucune autre couleur, sauf dans les photos. Pas de fond crème, pas d'orange.

## Typographie (rien d'autre)
- **Hubot Sans** (Google Fonts, la police du robot de GitHub) pour les grands titres : graisse 700, largeur 110 à 112 %. H1 en 76 px, interligne 1. H2 en 44 px.
  - Son zéro est barré, donc jamais de chiffres dans les titres en Hubot Sans.
- **Mona Sans** (Google Fonts, de GitHub) :
  - pour tout le texte et l'interface ;
  - et pour les noms de robots (SO-101, Koch v1.1), en graisse 700, largeur 110 %.
  - Texte courant de 17 à 20 px. **Aucun texte sous 13 px.**
- **Martian Mono** uniquement pour les nombres : notes, coûts, quantités, comptes, hash de commit.

## Pages
1. **Accueil :** voir `references/01-accueil-clair.png` et `02-accueil-sombre.png`.
   - le titre, la recherche avec trois exemples, et le robot mis en avant avec sa fiche (note, coût, niveau, pièces) ;
   - une phrase de chiffres ;
   - « Ready to build » (4 cartes) ;
   - « Browse by type » (8 types avec photo et nombre) ;
   - « Trending this week » et « New on Robotheca » en listes ;
   - les collections en liste avec leurs nombres ;
   - l'import GitHub, puis le pied de page.

   Plus de rangées de carrousels empilées.
2. **Explorer (robots, logiciels, modèles d'IA) :**
   - les filtres dans une colonne calme à gauche (type, niveau, constructibilité, coût, licence) ;
   - une grille de 3 cartes ;
   - un affichage en liste possible ;
   - une pagination simple.
3. **Fiche robot :** voir `references/03-fiche-robot.png`.
   - le grand nom, la description, l'auteur, le dépôt et le commit, les tags en texte simple ;
   - Fork et Download ;
   - la photo et l'accès à la vue 3D ;
   - la fiche technique à droite : la note, puis coût, niveau, pièces, outils et licences ;
   - puis la liste des pièces en tableau, « Why it scores 98 » avec le détail de la note, le guide de montage, les fichiers et la communauté.
4. **Fiches logiciel et modèle d'IA :** même modèle que la fiche robot, avec leurs propres données : licence, usage commercial, difficulté, robots compatibles.
5. **Collections, « What can I build? », Import from GitHub, résultats de recherche, connexion :** même système.

## Animations (discrètes)
- La photo grossit de 3 % au survol.
- Les traits de la note se remplissent un par un à l'apparition (15 ms par trait).
- Les sections apparaissent en fondu court au scroll.
- Avec le réglage « réduire les animations », tout est affiché directement dans son état final.

## À éviter absolument
- Les petits titres en capitales espacées en police machine, les points verts, les emojis comme icônes.
- Les fonds de circuit imprimé ou de grille, les dégradés, les lueurs.
- Les pastilles de couleur multiples, les badges en pilule avec des nombres partout, les chiffres dans des tuiles.
- Les carrousels empilés, « See all → » répété, les boîtes dans les boîtes.
- Les gris par défaut de Tailwind (zinc, slate).
- Plus d'une ligne de données par carte.
- Tout texte sous 13 px.

## Livrables
- Chaque page en ordinateur (1440 px) et en téléphone (390 px), dans les deux thèmes.
- Les couleurs en variables (tokens), et des composants React réutilisables : carte robot, barre de note, fiche technique, liste, tableau de pièces, filtres.
- Un contraste AA et un focus clavier visible partout.
- Commence par l'Accueil, puis la fiche robot, puis Explorer.
