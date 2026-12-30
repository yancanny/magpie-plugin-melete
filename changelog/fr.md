# Notes de version

## 0.9.28 — 2026.12.31

- Correction du panneau qui devenait vide à l’ouverture du partage : un segment `.stats` manquait dans `collectProjects()` lors de la lecture de `meta.stats.shareStats.projects`, provoquant un `TypeError` sur les bilans récents.

## 0.9.27 — 2026.12.31

- Ajout des 8 journaux localisés manquants pour `0.9.26`, corrigeant l’échec du test `export-qa`.
- Synchronisation du manifeste de la compétence intégrée vers `melete-skill 0.11.18`.

## 0.9.26 — 2026.12.31

- Affinage de cinq sections sans bordure en croissant : suppression des trois barres d’indices dans `04 Autoportrait`, notes marginales de `03 Lettre de l’IA` en cartes épurées (coordonnées sur une ligne et bouton fermer `11.5px`), conseils de `02 Revue collaborative` en cartes numérotées sur deux colonnes avec barre arrondie et transitions CSS fluides.
- Simplification de « Votre nouveau monde » : seuls les onglets `Sélection` et `Bibliothèque` restent visibles ; retrait de `À propos`, `Explorer` et de la mention `De ce miroir`, remplacés par `Catalogue intégré / Adapté à ce bilan`.
- Formulations plus directes dans les invites et libellés : conclusions en tête (retrait de `title-behavior-sentence`), libellés mis à jour en 9 langues pour l’autoportrait et la réflexion libre (`Impression générale` / `Note de l’IA autrice` / `Mot pour la suite`), et liste des participants repliable dans la signature IA.

## 0.9.25 — 2026.12.30

- La bannière de couverture est désormais réservée à `01 Espace mémoire` et fusionnée avec son en-tête en une seule carte séparée par un filet (haut : année, titre, résumé dépliable, question, intention et emblème ; bas : `01 · Espace mémoire` et chapeau ; sans filet si aucune donnée mémoire).
- Masquage de la couverture sur `02 Bilan collaboratif`, `03 Lettre de l’IA`, `04 Autoportrait` et `05 Réflexion libre` pour entrer directement dans le contenu.

## 0.9.24 — 2026.12.30

- Correction du rendu cassé des trois mini-cartes de profil dans `02 Bilan collaboratif` : restauration des 28 règles CSS `.mel-def-*` supprimées par erreur lors du nettoyage statique `0.9.23`, replaçant le motif géométrique en arrière-plan avec titres serif alignés, pastilles et pied de carte alignés.
- Correction de la troncature verticale et horaire du sélecteur supérieur (`mel-history-select`) : spécificité portée à `.mel .mel-history-select` (et `.mel .mel-year-select`) afin d’éviter le `padding: 10px 12px` de `.mel select`, `max-width` porté à `260px` et ajout de `color-scheme` clair/sombre.

## 0.9.23 — 2026.12.30

- Parallélisation de la Lettre de l’IA (plan C) : par défaut le premier lot démarre à partir d’extraits anonymisés échantillonnés par période et filtrés du bruit, puis ajoute les nuances d’auto-observation sans bloquer en phase 2 ; le dénominateur de progression est fixé dès le départ.
- Allègement et aperçus actualisés : suppression de `memEdits`, des types retirés (`modeMeter / dotMatrix / pills`) et de l’ancienne couche `blocks`, service de `lens/methods.json` via `/state` (`dist/client.js` réduit d’environ 466 Ko) et restauration du filtre `local-sc-` à l’export public ; les images README passent en URL raw GitHub, `docs/demo` est exclu de npm et les 8 aperçus ont été régénérés.

## 0.9.22 — 2026.12.29

- Ajout des cartes de définition des 3 domaines (`domainProfiles`) dans `02 Bilan collaboratif` et les visuels `03 / 04 / 05`, avec titres élastiques, axes qualitatifs sans chiffres et 8 familles de motifs géométriques hors ligne adaptées aux 8 thèmes et aux modes clair/sombre.
- Les cartes d’observation utilisent une grille 2 colonnes de même hauteur tandis que les cartes spéciales s’étendent en bandeaux pleine largeur en conservant toutes les actions et boutons de copie. Gains/coûts et citations adoptent une présentation sans bordure (`＋ / －` et `“`), et `01 Espace mémoire` passe à une mise en page Bento adaptative.
- Correction du nom d’hôte affiché dans le sélecteur Antigravity (`DSH` → `Antigravity`), du centrage de l’aperçu de partage, du chevauchement de couverture et de la hauteur du bouton d’export. Les cartels `07` deviennent sans bordure à taille égale (`#f6f0e3` / `#252a33`) ; export statique complété pour les 31 artefacts de Révision libre, corrections de césures, retours à la ligne et séparateurs de milliers.

## 0.9.21 — 2026.12.28

- Refonte des images de partage et du panneau au format portrait `430px` (palettes clair/sombre douces, zéro bordure en croissant, emblème sans anneaux, ordre unifié `01`→`09`, max. 9 images, export PNG `2.5×`).
- Ajout de la vue grille (`440px` de hauteur uniforme, fondu inférieur, pied visible et réorganisation par glisser-déposer). Les onglets du haut servent uniquement à naviguer et le pied dynamique `melete-skill` suit toujours la dernière image visible.
- Correction de la courbe de crête sur 12 mois dans `02 · Espace mémoire`, avec étapes verticales numérotées et grille sans trous. `06 · Lettre de l’IA` garde le texte complet, les surlignages cadeaux (`① / ②`), le curseur final et les SVG sans nom de modèle.
- `07 · Autoportrait` génère hors écran des sculptures PNG transparentes `2×` clair/sombre depuis `.mesh.gz`, avec toutes les étiquettes et jusqu’à 4 fiches. `08 · Revue libre` s’étire sur une colonne (jusqu’à 15 cartes, mention non médicale) et `09 · Nouveau monde` passe en microcartes.
- Suppression du titre dupliqué et affichage de vraies statistiques locales dans Espace mémoire, retour à une chronologie verticale sans couloir 12 mois ni barre d’actions, et infobulle instantanée sur le `?` des statistiques étendues.
- Exécution concurrente de la revue libre dès le premier lot avec régulation AIMD sur digest anonymisé, hypothèses d’humeur/santé encadrées par un avertissement médical, et correction de l’écrasement de ticket en mode séquentiel.

## 0.9.19 — 2026.12.28

- Correction des arrière-plans tronqués et du positionnement des modales Espace mémoire et du tiroir Nouveau monde via des portails body (avec panneau Partage), verrouillage du défilement, fermeture Échap et restauration du focus.
- Refonte des lignes principales en vue chronologique 12 mois + cartes à jalons horizontaux cliquables, synchronisées sur l’image de partage et le HTML hors ligne.
- Remplacement des anneaux verticaux superposés du sommaire de la lettre par une barre horizontale de 2px et des pastilles numérotées (`1..N`).
- Ajout de 10 animations aléatoires fluides sur le pointeur des cadeaux avec enchaînement sans à-coup et respect de `prefers-reduced-motion`.

## 0.9.18 — 2026.12.27

- Suppression des doubles anneaux extérieurs de l’emblème, recadrage en `viewBox="104 158 1000 1000"`, rééquilibrage des tailles dans l’interface et les exports HTML hors ligne, et régénération de `icon-180.png`.
- Mise à jour des icônes de la barre latérale Magpie (`page/icon.svg`, `ui/icon.svg`) avec la nouvelle silhouette sans anneaux.
- Passage de la licence du code auteur de MITNC-1.0 à MITNC-1.1 (`LicenseRef-MITNC-1.1`). Les contributions Apache-2.0 et Lens CC BY 4.0 restent inchangées.

## 0.9.17 — 2026.12.25

- Fixed an issue where the top-right close button (`✕`) in the Share panel could not be clicked on desktop: added top frame clearance (`--dsh-frame-top-clearance`) and `-webkit-app-region: no-drag` to the right sidebar and tab bar, enlarged and darkened the close button target, and stopped Escape event propagation.

## 0.9.16 — 2026.12.25

- Aligned backend parity with DSH: added `normalizeExtraStats` to `lib/free-review.mjs`, and updated `lib/review.mjs` with the 15-card Free Review ceiling guardrail and `extraStats` prompt guidance.

## 0.9.15 — 2026.12.25

- La carte 06 (Lettre de l’IA) affiche désormais le texte complet, le P.S. avec curseur vertical, le titre des cadeaux, le pointeur arrondi et les cartes numérotées.
- La carte 07 (Autoportrait) affiche à la fois le mur de cartels et jusqu’à 4 cartes inférieures ; la carte 04 ajoute une carte-signet de citation.
- Suppression du sélecteur Concis/Complet dans les options avancées et ajout d’un stepper 3 étapes avec barre de filtres fixe dans Votre Nouveau Monde.

## 0.9.14 — 2026.12.25

- Ajout d’une barre de statistiques locales dans 01 Espace mémoire avec infobulles au survol.
- Ajout des badges d’origine et d’un tiroir latéral « Details → » sur les cartes de Votre Nouveau Monde.
- Amélioration des images partagées : badge d’analyse IA, bandeau d’estimation optionnel en couverture, pastilles de rythme en mémoire et limite de 4 cartes pour l’autoportrait.

## 0.9.13 — 2026.12.25

- Ordre par défaut du partage aligné sur les chapitres (Lettre de l’IA → Autoportrait → Bilan libre → Votre Nouveau Monde).
- Ajout du titre et d’un petit pointeur arrondi dans la section des cadeaux de la lettre de l’IA.
- Libellés de Votre Nouveau Monde simplifiés en « Scenario », « How to use » et « Effect ».

## 0.9.12 — 2026.12.25

- Capacité étendue pour le Bilan libre : jusqu’à 15 cartes lorsque les faits le justifient (plafond, pas quota) et jusqu’à 5 cartes à la verticale sur la page longue de partage sans casser la mise en page.
- Ajout du schéma JSON ouvert `extraStats` avec badges `Local` / `AI Estimate`, infobulles de méthode au survol dans le plugin et rendu épuré dans les images partagées.

## 0.9.11 — 2026.12.25

- Panneau de partage : titre allégé, sous-titre superflu retiré et style de bouton principal ajouté pour l’enregistrement des images.
- Finitions et textes : ajout d’un curseur vertical discret à la fin du P.S. de la lettre de l’IA, correction de la bordure gauche arrondie des cadeaux et formulation plus naturelle.

## 0.9.10 — 2026.12.24 · Mneme Pro

- Finitions visuelles et nettoyage : suppression de la ligne résiduelle dans l’état d’invitation de `03 · Lettre de l’IA` et de 3 blocs CSS inutilisés ; correction de 10 défauts d’angle en croissant (bordure gauche épaisse sur coin arrondi) dans l’interface, les cartes de partage, les citations modales et l’export HTML hors ligne.

## 0.9.9 — 2026.12.24 · Mneme Pro

- L’encombrement visuel du lecteur a été réduit : suppression de la ligne superflue sur `03 · Lettre de l’IA` et des séparateurs en trop dans les sous-titres ; masquage des invites de résumé et de couverture sur la carte de couverture (cliquer sur la carte ouvre toujours le résumé) ; correction de la bordure parasite du libellé de dimension et mise en carte douce de `Comment cela arrive`.

## 0.9.8 — 2026.12.24 · Mneme Pro

- Les proportions de l’emblème Melete ont été harmonisées dans l’interface, les cartes de partage et le HTML hors ligne : l’emblème d’en-tête remplit désormais son cadre de `72px` (`52px` sur écran étroit) au lieu de `44px` dans `76px`, la couverture passe de `46px` à `54px`, le pied de partage de `54px` à `48px` et l’en-tête HTML de `38px` à `46px`.

## 0.9.7 — 2026.12.24 · Mneme Pro

- L’emblème Melete a été affiné avec un master vectoriel propre (double anneau strictement concentrique, courbes de Bézier fluides et `currentColor` transparent adapté aux thèmes clair/sombre), mettant à jour `icon-180.png`, l’interface du plugin et l’export HTML hors ligne, tout en éliminant les crénelages et en allégeant les SVG intégrés d’environ 20 Ko.

## 0.9.6 — 2026.12.24 · Mneme Pro

- Nouvel emblème Melete (silhouette monochrome de profil inspirée de la sculpture CC0 *Female Figure with Crane and Squirrel*), synchronisé dans l’interface, `icon-180.png` transparent, la couverture de partage et le HTML hors ligne.
- Les bilans s’ouvrent désormais sur `01 Espace mémoire` (avec repli automatique vers `02 Collaboration` en l’absence de données).
- Les limites de l’Espace mémoire passent à 4 fils principaux (8 étapes chacun), 8 tiroirs, 10 fragments et 6 fils ouverts.
- Tiroirs et fragments deviennent des cartes cliquables de hauteur uniforme ouvrant une modale détaillée.
- Suppression des bordures épaisses asymétriques sur les cartes arrondies, correction du débordement de l’en-tête HTML sur écran étroit, et palette unifiée à 4 accents discrets pour la revue libre.

## 0.9.5 — 2026.12.23 · Mneme Pro

- Les bilans suivent cinq étapes. L’Espace mémoire rassemble fils principaux, projets secondaires, notes et suites ouvertes, avec épinglage, masquage et annotations sur l’appareil.
- Les cartes de collaboration commencent par le constat et donnent accès aux sources et à l’analyse. Si les éléments suffisent, une case libre se complète à partir du bilan sans nouvel appel au modèle.
- La lettre de l’IA peut s’appuyer sur le bilan complet ou sur les éléments publics. Le volet latéral rassemble notes sur les citations et cadeaux dessinés adaptés aux thèmes clair et sombre.
- L’autoportrait associe un pupitre à nuage de points, des cartels courts et un dossier sur les constats, les mécanismes, les pistes et les limites. Le bilan libre reprend la palette choisie.
- Chaque série à partager compte jusqu’à neuf images. Le HTML hors ligne présente les cinq étapes en version statique. L’export public filtre les souvenirs privés si l’auto-observation est désactivée. Les neuf README indiquent cette édition.

## 0.9.0 — 2026.12.21 · Prisma Max

- Si le contenu suffit, la réflexion libre vise 6 à 9 cartes en mode équilibré et 8 à 12 en avancé. Les colonnes se réorganisent selon la hauteur réelle après dépliage, filtrage ou redimensionnement.
- Ajout d’un espace indépendant Autoportrait (hors quota normal) : tire 2 pistes créatives en évitant les formes récentes, accepte une vignette SVG statique sécurisée, un mot à copier manuellement (jamais réinjecté automatiquement) et un colophon modèle vérifié masquable lors du partage.
- Ajout d’un espace indépendant Mémo (0–1 par numéro) consacré à un moment concret avec citation dépliable.
- Correction de l’alignement du colophon, des guillemets et signatures en double, et synchronisation des libellés de version.

## 0.7.1 — 2026.12.21 · Prisma Max

- La section « Plus » de l’accueil est repliée au départ. Ouvrez-la pour choisir le mode de réflexion libre avec deux boutons arrondis. Votre choix est enregistré automatiquement.
- Les quatre onglets principaux gardent leur position quand vous changez de page. Le sélecteur de date et les commandes de partage et d’export sont dans la même barre et passent à la ligne suivante dans un panneau étroit.

## 0.7.0 — 2026.12.21 · Prisma Max

- Correction de l'export PNG qui fusionnait plusieurs pages en bandes ultra-longues : chaque page est désormais exportée en un PNG distinct et net.
- Ajout de 9 nouveaux objets officiels au kaléidoscope (étiquette d'ingrédients, découpe/perforation, applaudissements empruntés SOLO, générique, dominos, volvelle, écho, poème effacé et carte météo) avec thèmes clair/sombre et export HTML sans JS.
- Menu « Plus » simplifié (sans sous-menu « Avancé ») et ajout du mode de création libre : Équilibré (~25 %) ou Édition phare (~25–50 %).
- Priorité aux faits contre-intuitifs bien étayés, mentions honnêtes d'absence de suite et contrôle qualité SVG.

## 0.6.0 — 2026.12.20 · Prisma Max

- Changement majeur : suite à l’allègement des anciens rendus, l’édition passe de Pro à **`Melete 2026.12.20 · Prisma Max`**. Les anciens fichiers ne sont jamais supprimés automatiquement ; exportez-les en HTML ou PNG avant la mise à jour pour conserver leur mise en page.
- Cartes de partage en 3 niveaux : lorsque `shareMoment` est présent, `eventTitle` redondant est omis (Titre → Constat → Citation).
- Libellés de citation plus naturels (9 langues) et correction du retour à la ligne vertical du bouton « Déplier » dans l’avis de confidentialité.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Enveloppe d’auto-observation : ajoute la mention discrète « Cliquer pour ouvrir » avec réaction au survol lorsqu’une lettre est prête, et retire le bouton redondant « New World ↗ » en haut.
- Rythme de lecture et tons par domaine : limite l’affichage initial à 4 cartes par domaine avec archive complète repliable ; les filtres de direction couvrent aussi l’archive et les badges affichent la forme de la dimension. Remplace le modèle figé de titres par des formules variées, autorise des remarques franches ponctuelles en H et après ouverture en I, rend le domaine A plus concret sans jargon (modèle relecteur dans le détail déplié) et adapte les libellés latéraux par domaine.
- Correctifs et variété dans Réflexion libre : corrige le chevauchement vertical (`box-sizing: border-box`, retrait de `height: 100%`), équilibre la grille 12 colonnes, passe les cartes retournables en Grid pour éviter tout rognage, stabilise l’état au filtrage, cible 4–6 cartes avec menu tiré au sort et ajoute les schémas `flow` auto-agencés.
- Nettoyage des README : indique simplement neuf langues sans mentionner une langue séparément.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Réflexion libre transformée en **kaléidoscope interactif Prisma Pro** : ton direct, carte de goût et critères en tête, mise en page aléatoire persistée parmi 3 styles (Éditorial / Bento / Masonry). Inclut carte mentale, jauges, avant/après, carte à retourner, spectre, grille de points, répartition, liste, frise, citation et diagrammes SVG statiques assainis.
- Couverture allégée avec 10 structures à point focal unique et synthèse concise de 2–3 phrases repliée par défaut.
- Version unique basée sur les événements et courtes citations des trois domaines publics (H/A/S), sans Auto-observation, conservée à l’export avec un rappel clair.
- **Activer la réflexion libre IA** déplacé dans **Paramètres** avec info-bulle `i` de confidentialité ; HTML et PNG affichent des infographies statiques dépliées (max. 4 pages). Compatibilité conservée avec `blocks`.

## 0.4.0 — 2026.12.20

- Ajout de la page « Réflexion libre » après la lettre personnelle, générée dans la même passe en préservant l’isolement entre DSH et Codex, avec carte facultative fondée (activée par défaut, désactivable dans Plus → Avancé, sans page vide).
- Mise à jour des cartes de partage et du HTML hors ligne : titre « L’IA et moi… » avec date d’origine conservée lors des réexports, Réflexion libre dès la page 2 (4 pages max) avant les cartes standard et pied de page unique melete-skill en fin de série (avec lien GitHub en HTML).
- La réflexion libre est exportée en entier si elle tient. Au-delà de quatre pages, les paragraphes entiers choisis par l’IA sont prioritaires. Le HTML inclut l’observation de soi par défaut. Si vous la désactivez, la réflexion libre fondée sur les cartes publiques reste présente.
- Changement de licence et mentions : le code propre de Melete passe d’Apache-2.0 à MITNC-1.0 (licence personnalisée à code source disponible) ; les contributions externes antérieures et versions précédentes gardent Apache-2.0, la grille reste sous CC BY 4.0 et NOTICE complète les attributions React (MIT) et photos d’arrière-plan.

## 0.3.8 — 2026.12.20

- Les images longues partagées ne dupliquent plus le titre de fait sur les cartes à double titre, les numéros de page intérieurs ne chevauchent plus l’emblème solaire/lunaire et les exports très hauts sont découpés en plusieurs fichiers. Le HTML détaillé hors ligne conserve les sauts de paragraphe et traduit les titres de domaines dans les 9 langues. En anglais, les notes de version des réglages s’affichent uniquement en anglais.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- Sur l’accueil, Démarrer et Plus restent alignés et de même largeur. Ouvrir Plus ne déplace plus le bouton. Les sélecteurs de date et de modèle tiennent dans une barre latérale étroite. Dans le rapport HTML hors ligne, les longs titres et onglets passent à la ligne sur petit écran. La navigation ne masque plus le titre de la section ciblée.

## 0.3.6 — 2026.12.16 · 明辨 Plus

En faisant des heures supplémentaires, j’ai vu que RonnyHe allait résumer notre usage de l’IA cette année ; j’ai paniqué un instant et j’ai compris qu’il fallait accélérer la publication. Je ne peux plus continuer à peaufiner.

- « 明辨 Plus » complète les titres doubles, l’état de progression, la zone de réglages, les fiches de méthode, la vérification et la règle de publication. Voir les explications complètes en chinois et en anglais dans le CHANGELOG.

## 0.3.5 — 2026.12.16

- Les cartes d’observation affichent désormais un jugement étayé, suivi de la phrase décrivant l’événement et de son analyse. Les bilans enregistrés et les exports conservent les deux titres.

## 0.3.4 — 2026.12.15

- Corrige le bouton « Voir le dialogue original et le contexte » des preuves d’une carte pour qu’il ouvre le passage correspondant, et rétablit les styles manquants des liens de citation et du pagineur dans les versions publiques.

## 0.3.3 — 2026.12.15

- Les cartes de bilan commencent maintenant par un jugement clair, pas par le résumé de l’événement ; l’événement concret devient la première phrase du corps. La carte s’ouvre sur place pour montrer la raison, les preuves et le détail. Le tiroir latéral, le nombre de sources, « À vérifier » et l’ornement latéral en croissant disparaissent.
- La page d’accueil retire le titre « Voix » pour que les citations commencent plus haut ; « Outils et environnement » passe juste avant la couverture.
- Les libellés et les critères de direction sont réécrits en langage clair (« Ce qui fonde le jugement » / « Autre explication »). Les instructions demandent une position impartiale mais explicite dès que les preuves suffisent, et désignent l’IA par le terme habituel de la langue de rédaction, sans « ça / elle ».
- L’écran d’attente s’actualise toutes les 0,4 s, distingue le repérage de la lecture, affiche la phase de l’agent source et l’état de chaque source, et indique l’organisation, la synthèse, le peaufinage et l’enregistrement.
- La section Voix de l’accueil mélange désormais presque à égalité cartes d’IA et d’amis. Le sous-titre et le formulaire d’ajout ont disparu, et les cartes occupent toute la hauteur disponible sur grand écran.
- Les capsules de période et de modèle ont maintenant la même largeur, les boussoles des huit civilisations sont plus ornées, et dans DSH le glissement de la zone de titre supérieure déplace de nouveau la fenêtre.
- Affiche la progression de lecture pendant que les enregistrements locaux sont lus. Le comptage reste local et n’ajoute aucun appel au modèle.
- Les fournisseurs de plugins connectés issus de `plugin-providers.json` de Magpie sont désormais fusionnés avec `providers.json` dans la liste des fournisseurs de synthèse.

## 0.3.2 — 2026.12.12

- Après une interruption, le panneau affiche correctement la progression du prochain débrief lancé.
- Vous pouvez désormais interrompre un débrief en cours sans enregistrer de brouillon partiel et le relancer immédiatement. En cas d’échec, des détails sûrs de diagnostic (étape, code HTTP ou code d’erreur) s’affichent sous le message.
- Sur la page d’accueil, les silhouettes se retournent et continuent de fuir quand le pointeur les suit, puis reviennent doucement à leur place.
- Merci à @Clever530 pour la première implémentation et les tests de l’interruption et du diagnostic.

## 0.3.1 — 2026.12.10

- Les références sont vérifiées dans le texte source avant l’enregistrement. Si la traduction du journal manque, la version anglaise s’affiche.
- Garantit l’existence du dossier d’export avant son ouverture et ouvre le dossier d’export si le fichier cible n’existe plus.
- Ajoute la prise en charge complète du coréen (`한국어`) : interface, barre latérale (`복기`), prompts, catalogue de 16 méthodes, export HTML interactif hors ligne et les 62 entrées de Voix.
- Ajoute des notes de version en 9 langues (`CHANGELOG.md` + `changelog/<lang>.md`), commutées automatiquement selon la langue active avec repli sur l’anglais.
- Lisse la trajectoire du Soleil et de la Lune en un arc continu avec fondu à l’horizon, supprimant les sauts de midi/minuit et les coupures nettes à 6h/18h.
- Accélère la génération grâce aux références courtes en mémoire (`[E01]` + vérification d’ancre courte, rétrocompatible), au préfixe partagé des trois domaines publics pour le Prefix Cache (Observation de soi strictement isolée) et au cache local incrémental des sessions.

## 0.3.0 — 2026.12.09 Kairos Pro

- Simplifie l’accueil avec la Capsule temporelle, la Capsule modèle et la transition « Entrer dans l’espace-temps » aux huit cadrans.
- Unifie partage et export HTML interactif détaillé dans un seul panneau et corrige l’ouverture des dossiers sous Windows, macOS et Linux.
