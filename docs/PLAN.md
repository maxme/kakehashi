# Kakehashi — dictionnaire japonais ⇄ anglais / français

## Contexte
Dépôt vide (`/Users/max/work/kakehashi`, aucun commit). Objectif : un dictionnaire japonais–anglais et japonais–français beau et agréable à utiliser, avec :
- recherche tolérante : romaji, hiragana, katakana, kanji, et anglais/français → japonais ;
- décomposition des kanji (composants, radicaux, ordre des traits) ;
- phrases d'exemple ;
- comptes utilisateurs, mots sauvegardés (listes), historique des recherches ;
- synchro **en lecture seule** avec WaniKani et Bunpro (afficher niveau / état SRS des mots, kanji et points de grammaire), architecture ouverte à d'autres apps.

Choix validés : **web + app mobile native**, **TypeScript / Next.js + PostgreSQL**, **synchro lecture seule**, **Docker auto-hébergé**.

## Architecture

Monorepo **pnpm + Turborepo** :

```
apps/
  web/        Next.js 15 (App Router), Tailwind, shadcn/ui — sert aussi l'API
  android/    Kotlin natif (Jetpack Compose), consomme la même API tRPC (lecture)
  mobile/     (abandonné au profit de android/ : Kotlin natif choisi)
packages/
  core/       logique pure partagée : normalisation de requête, kana/romaji (wanakana),
              déinflexion des verbes/adjectifs, types du domaine
  db/         schéma Drizzle + migrations + requêtes
  api/        routeur tRPC (search, entry, kanji, lists, history, integrations)
  auth/       config Better Auth (fonctionne web + Expo, contrairement à Auth.js)
  integrations/ connecteurs WaniKani, Bunpro (interface `ProgressProvider`)
  importer/   scripts CLI d'import des dictionnaires dans Postgres
  ui-tokens/  couleurs, typo, espacements partagés web/mobile
docker/       docker-compose.yml (web, postgres, worker de synchro)
```

- **Déploiement statique** : `apps/static` (export Next.js) et la recherche en mémoire de `packages/core/search-index.ts` ajoutés en plus de la version serveur, pour GitHub Pages. Les comptes (phase 4) exigent la version serveur.
- **API** : tRPC monté dans `apps/web/app/api/trpc/[trpc]/route.ts`, client tRPC dans web et mobile (types partagés de bout en bout).
- **Auth** : Better Auth (email + mot de passe, OAuth Google/Apple optionnels), sessions par cookie sur web et token stocké dans `expo-secure-store` côté mobile.
- **Worker** : petit process Node (même image Docker) qui rafraîchit périodiquement la progression WaniKani/Bunpro des utilisateurs connectés (job queue via `pg-boss`, sans Redis).

## Données (sources libres)

| Besoin | Source | Licence |
|---|---|---|
| Mots JA→EN (+ glosses FR partielles) | JMdict (XML EDRDG) | CC BY-SA 4.0 |
| Mots JA→FR complémentaires | Jibiki / dictionnaire JMdict-fr | CC BY-SA |
| Kanji : sens EN/FR, lectures, JLPT, fréquence | KANJIDIC2 (contient des sens FR) | CC BY-SA 4.0 |
| Décomposition en composants | KRADFILE / RADKFILE + arbre de composants KanjiVG | CC BY-SA |
| Ordre des traits (SVG animable) | KanjiVG | CC BY-SA 3.0 |
| Phrases d'exemple JA/EN/FR | Tatoeba (paires jpn-eng, jpn-fra) | CC BY 2.0 FR |
| Noms propres (optionnel) | JMnedict | CC BY-SA 4.0 |

`packages/importer` : télécharge, parse en streaming (sax), et charge en base de façon idempotente (`pnpm import:all`). Une page « À propos / Licences » affiche les attributions obligatoires.

### Schéma principal (Drizzle)
- `entries` (id JMdict), `entry_kanji` (forme, priorité), `entry_readings` (kana, romaji précalculé), `senses` (pos, tags), `glosses` (lang `en|fr`, texte).
- `kanji` (caractère, traits, grade, JLPT, fréquence, lectures on/kun, sens EN/FR, SVG KanjiVG), `kanji_components` (kanji → composant, ordre, arbre).
- `sentences` (ja, en, fr, lecture furigana), `entry_sentences` (liaison mot ↔ phrase, via l'index B de Tatoeba).
- Utilisateurs : `users`, `sessions`, `accounts` (Better Auth), `lists`, `list_items` (entry ou kanji, note perso), `search_history` (requête, lang, entrée cliquée, date), `integration_accounts` (provider, token chiffré AES-GCM), `external_progress` (provider, type `vocab|kanji|grammar`, clé, niveau, stage SRS, maj).

### Recherche
`packages/core/search.ts` détecte le script de la requête :
1. **Romaji** → converti en kana via wanakana (on cherche aussi l'interprétation anglais/français si c'est un mot latin valide : résultats « JA » et « EN/FR » présentés en deux sections).
2. **Kana / kanji** → déinflexion (règles type Yomitan : 食べなかった → 食べる) puis correspondance exacte, préfixe, puis floue.
3. **Anglais / français** → recherche plein texte sur `glosses` (tsvector `english` / `french`) avec classement par priorité JMdict (news1, ichi1…).
Index : B-tree sur formes et lectures, `pg_trgm` pour le flou, GIN tsvector pour les glosses. Recherche de kanji par composants (sélecteur de radicaux type RADKFILE).

## Intégrations (lecture seule)
Interface commune dans `packages/integrations/provider.ts` :
```ts
interface ProgressProvider { id: string; validateToken(t): Promise<UserInfo>; fetchProgress(t, since?): AsyncIterable<ProgressItem> }
```
- **WaniKani** : API v2 avec jeton personnel (`/user`, `/subjects`, `/assignments?updated_after=`). Map subjects → kanji / vocabulaire par caractères. Sync incrémentale.
- **Bunpro** : jeton API utilisateur ; mapping grammaire + vocabulaire. ⚠️ L'API publique de Bunpro est limitée et a changé dans le passé : vérifier l'état actuel en début de phase 4 ; si indisponible, prévoir un import CSV de la progression comme repli.
- Affichage : badges discrets sur les fiches (« WK niv. 12 · Guru », « Bunpro N4 · appris ») et filtres « connu / pas encore vu » dans les listes.

## UI / UX
- Une seule mise en page dès l'accueil : barre de recherche dans l'en-tête (focus à l'arrivée), liste à gauche, mot sélectionné à droite (premier résultat par défaut) ; exemples et guide avant toute recherche. Recherche instantanée, raccourcis `/` et `⌘K`. Pas de grande barre centrée.
- **Fiche mot** (dans le panneau à côté des résultats, pas de page séparée ; kanji avec animation des traits) : forme principale avec furigana, toutes les lectures, sens groupés par catégorie grammaticale, onglets EN / FR (préférence mémorisée), phrases d'exemple avec furigana activables, kanji cliquables, badges JLPT/fréquence/WK/Bunpro, bouton « Sauvegarder » (choix de liste).
- **Fiche kanji** : animation d'ordre des traits (KanjiVG), arbre de décomposition cliquable, lectures on/kun, mots courants contenant le kanji.
- Historique : panneau latéral (web) / onglet (mobile), effaçable, désactivable.
- Typo : Noto Sans JP / Noto Serif JP pour le japonais, Inter pour le latin ; thème clair/sombre ; accessible (contraste AA, navigation clavier).
- Mobile : mêmes écrans via expo-router, tokens partagés depuis `packages/ui-tokens`.

## Phases de livraison

Avancement (2026-11-12) : phases 1 à 4 terminées ; phase 5 commencée : connecteur WaniKani en lecture seule (`packages/integrations`, testé sur réponses enregistrées) ; restent le stockage chiffré du jeton, la synchro, les badges et Bunpro. Deux déploiements, même données :
- **version statique** (`apps/static`) sur GitHub Pages : https://maxme.github.io/kakehashi/ ; la recherche tourne dans le navigateur sur `dictionary.json` (3 phrases d'exemple par entrée, généré en CI par `pnpm export:static`). Pas de comptes possibles sans serveur.
- **version serveur** (`apps/web` + tRPC + PostgreSQL) : comptes email + mot de passe (Better Auth, `packages/auth`), listes de mots et historique des recherches (`lists`, `history` dans `packages/api`). Les recherches faites avant la connexion sont gardées dans le navigateur puis ajoutées au compte. À héberger sur un serveur Node ; Google n'est pas activé (il demande des identifiants OAuth).
État des données (2026-11-10) : phases 1 à 3 terminées. Données : JMdict (219 044 entrées), KANJIDIC2
(13 108 kanji), KanjiVG (6 417 avec ordre des traits), Tatoeba (148 396 phrases, 20 % traduites en
français). API tRPC et site web (recherche, fiche mot, fiche kanji, EN/FR, clair/sombre).
Recherche tolérante aux fautes (voyelles longues, っ, ん avant な-row, は/わ…) et liste de résultats
à côté du mot sélectionné (premier résultat par défaut) sur grand écran.
Traductions françaises : 100 % des mots courants ont du français (43 % JMdict, 57 % traduction
automatique par Claude Haiku 5.5, marquée sur le site) ; sens des kanji 79 % ; phrases d'exemple 50 %. Détails, sources
évaluées, outils et reste à faire : [TRADUCTIONS-FR.md](TRADUCTIONS-FR.md).
Limites connues :
- classement par fréquence limité aux tags de priorité JMdict (« to eat » → 喫する avant 食べる ;
  « dozo » → 土蔵 avant どうぞ, « kohi » → 公費 avant コーヒー) : ajouter une liste de fréquence d'usage ;
- un résultat trouvé par une lecture secondaire affiche la lecture principale (kyou → 境 さかい) ;
- pas encore de furigana sur les phrases d'exemple ; interface en anglais seulement ;
- une fiche inexistante renvoie le statut 200 (notFound() dans un Suspense en streaming).

1. **Socle** : monorepo, Docker Compose (Postgres 16), Drizzle, CI (lint, typecheck, tests Vitest).
2. **Données + recherche** : importer JMdict/KANJIDIC2/KRADFILE/KanjiVG/Tatoeba, `core/search` + déinflexion, API tRPC `search`, `entry`, `kanji`.
3. **Web** : accueil, résultats, fiche mot, fiche kanji, design system. Recherche anonyme utilisable sans compte.
4. **Comptes** : Better Auth, listes, historique (sync des recherches anonymes à la connexion).
5. **Intégrations** : WaniKani puis Bunpro, worker pg-boss, badges et filtres.
6. **Mobile** : app Android en Kotlin natif (`apps/android`, Jetpack Compose). Fait : fonctionne hors ligne (dictionnaire SQLite dans l'APK), recherche avec filtres, fiche mot en EN/FR, fiche kanji (ordre des traits, arbre de décomposition, composants, mots courants), furigana sur les phrases, listes et historique sur le téléphone, thème clair/sombre et palettes du web, licences, deux volets sur grand écran. Les listes sont synchronisées avec le compte quand on est connecté (ajout, retrait, création, et retour des listes du compte à l'ouverture de l'écran). En ligne seulement : prononciation Wikimedia Commons sur la fiche mot, signalement d'erreur (connecté), accueil avec exemples de recherche (hors ligne), WaniKani relié dans les réglages (lecture seule, comme le web ; Bunpro pas encore). Tests : tests unitaires sur la couche de données (JVM), tests d'interface sur émulateur (`src/androidTest`), lancés à la main et retirés de la CI car trop instables. Reste : police japonaise au choix (les polices du web ne sont pas embarquées), iOS éventuel. APK publié par GitHub Actions sur les branches `android` / `android/*` (prérelease), après les tests d'interface.
7. **Finitions** : PWA, export CSV/Anki des listes, page licences, perf.

## Vérification
- Tests unitaires Vitest sur `packages/core` : conversion romaji (`taberu`, `kyou`, `n'ya`), détection de script, déinflexion (≈100 cas), classement.
- Tests d'intégration sur une base Postgres de test chargée avec un échantillon JMdict : `search("neko")`, `search("ねこ")`, `search("猫")`, `search("cat")`, `search("chat")` renvoient 猫 en tête.
- Connecteurs WaniKani/Bunpro testés avec réponses HTTP enregistrées (msw), plus un test manuel avec un vrai jeton.
- E2E Playwright sur le web : recherche → fiche → inscription → sauvegarde → historique.
- `docker compose up` sur une machine propre puis `pnpm import:all` : l'app répond sur `localhost:3000`.
- Mobile : lancement Expo sur simulateur iOS/Android, parcours recherche → fiche → sauvegarde.


## Autres
- Ajouter un indicateur de fréquence (dépend de la source eg. 912e dans anime, 1203e dans les journaux, 1301e dans les romans) pour chaque mot.
- 