# Notes de version
## [Unreleased]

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
