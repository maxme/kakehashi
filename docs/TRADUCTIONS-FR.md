# Traductions françaises

JMdict ne donne des sens en français que pour une petite partie du dictionnaire. Ce document décrit
d'où vient le français de Kakehashi, comment on comble les manques, et ce qu'il reste à faire.

## État au 2026-11-11

| | Total | Français humain | Traduction automatique | Sans français |
|---|---|---|---|---|
| Mots courants (rang ≤ 100) | 30 171 | 13 096 (43 %) | 17 075 (57 %) | 0 |
| Toutes les entrées | 219 044 | 15 336 (7 %) | 17 075 (8 %) | 186 633 |
| Kanji (sens) | 13 108 | 2 066 (16 %) | 8 318 (63 %) | 2 724 (sans sens anglais à traduire) |
| Phrases d'exemple | 148 396 | 74 407 (50 %) | — | 73 989 |

## Sources humaines (importées)

- **JMdict** : gloses françaises incluses dans `JMdict.gz` (`xml:lang="fre"`).
- **KANJIDIC2** : sens français des kanji (`m_lang="fr"`), surtout les jōyō.
- **Tatoeba** : traduction française directe d'une phrase japonaise, sinon traduction française de
  sa traduction anglaise (`eng-fra_links`) — la couverture passe de 20 % à 50 %.

## Sources évaluées et non retenues

| Source | Gain mesuré (mots courants) | Pourquoi non retenue |
|---|---|---|
| [Jibiki.fr](https://jibiki.fr/data/) (CC0) | 43 % → 72 % | français du Cesselin (1940) : 大丈夫 « homme courageux », 頑張る sans « faire de son mieux » |
| Wiktionnaire (via [kaikki.org](https://kaikki.org/dictionary/rawdata.html)) | 43 % → 47 % | recoupe presque entièrement JMdict ; +1 point sur les kanji |
| API Claude (Batch) | ~100 % | payant (≈ 12 $ les mots courants, ≈ 120 $ tout) |

## Traduction automatique

### Comment c'est stocké

- `entry_translations` garde chaque traduction, par entrée et par langue, avec le **modèle** qui l'a
  faite et un **hash du texte anglais** dont elle vient. La table n'est pas touchée par les réimports
  de JMdict : une traduction n'est faite qu'une fois.
- `applyMachineTranslations` (après chaque import JMdict, et après chaque traduction) recopie les
  traductions à jour dans `senses`/`glosses` avec `machine = true` et `machine_model`. Une traduction
  n'écrase jamais un français humain ; si l'anglais de JMdict a changé (hash différent), elle est
  ignorée et le mot redevient à traduire.
- Le site affiche « Machine translation · <modèle> » dans le détail du mot et un badge `auto` dans
  la liste. Les gloses automatiques sont cherchables comme les autres.

### Ce qu'on envoie au traducteur

Pour chaque mot : le mot et sa lecture, chaque sens anglais avec sa nature (nom, verbe…) et les
notes JMdict (familier, abréviation, « when handing something to someone »…), et une phrase
d'exemple Tatoeba avec sa traduction anglaise. Les instructions (`SYSTEM` dans
`packages/importer/src/translate.ts`) fixent le style d'un dictionnaire : pas d'article, verbes à
l'infinitif, accords corrects, même registre, aucun mot anglais restant, avec un exemple complet.
La réponse est validée mot par mot : autant de listes de gloses que de sens anglais, sinon le mot
est rejeté et sera retraduit plus tard.

### Deux façons de traduire

1. **Modèle local** derrière un serveur compatible OpenAI (MLX-Serve, MTPLX, Ollama, LM Studio),
   gratuit :
   ```bash
   pnpm translate --base-url http://localhost:11234/v1 --model <modèle> --limit 1000
   ```
   La progression est enregistrée après chaque requête (groupes de 6 mots, un mot raté est retenté
   seul une fois) : on peut interrompre et relancer.
2. **Par fichiers**, pour un traducteur qui n'est pas un serveur (une personne, ou des sous-agents
   Claude Code) :
   ```bash
   pnpm translate --export <dossier> [--limit N] [--redo]   # INSTRUCTIONS.md + batch-NNN.json (100 mots)
   # le traducteur écrit out-NNN.json à côté de chaque batch-NNN.json
   pnpm translate --import <dossier> --model <nom>          # valide, enregistre, applique
   ```

### Sens des kanji

Même principe, par fichiers uniquement : `pnpm translate --kanji --export <dossier>` (kanji avec
sens anglais mais sans français KANJIDIC2 ; jōyō d'abord, puis par fréquence ; lots de 250) et
`pnpm translate --kanji --import <dossier> --model <nom>`. Les traductions sont gardées dans
`kanji_translations` et recopiées dans `kanji.meanings_fr` avec `meanings_fr_model` (aussi après
chaque `pnpm import:kanji`). Le site affiche « Machine translation · <modèle> » sur la fiche kanji et
un badge `auto` sur les cartes de kanji.

Fait : les 8 318 kanji qui avaient un sens anglais sans français, par claude-haiku-5-5 (34 lots de
250, quatre sous-agents ; deux ont été coupés par la limite d'usage hebdomadaire et ont repris
ensuite). Les kanji scolaires (jōyō, jinmeiyō) ont tous un sens français sauf 25. Quelques kanji
de l'entrée sont des idéogrammes de compatibilité CJK (U+F9xx) : la sortie doit garder le même
point de code, sinon l'import les ignore.

### Modèles essayés (sur les mêmes mots, Mac M3 Max 36 Go)

| Modèle | Vitesse | Qualité | Remarques |
|---|---|---|---|
| Gemma 4 E4B (Ollama) | ≈ 4 s/mot | correcte | « d'un législature », « dans le ward » |
| Qwen 3.8 27B (Ollama) | ≈ 27 s/mot | la meilleure des locaux | trop lent |
| Qwen 3.8 27B 4 bits (MLX-Serve) | — | — | ne tient pas en mémoire avec Docker et le reste |
| Bonsai 2 27B 2 bits (MLX-Serve) | ≈ 3,4 s/mot | correcte | « petit circonscription », « deux reaux » |
| Qwen 3.5 9B 8 bits (MLX-Serve) | ≈ 2,4 s/mot | correcte | calques : « rétention », « balle droite », « fonte » pour 鉄鋼 |
| Qwen 3.5 9B (LM Studio sur une autre machine) | ≈ 45 s/mot | correcte | la « réflexion » du modèle semble activée ; connexion instable |
| **Claude Haiku 5.5 (sous-agents Claude Code)** | ≈ 1 000 mots / 8 min par agent | **la meilleure** | retenu : 側近 « bras droit », 一連 « deux rames », 博 « salon » |

Avec MLX-Serve, si le serveur refuse faute de mémoire GPU, relever la limite (jusqu'au prochain
redémarrage) : `sudo sysctl iogpu.wired_limit_mb=30720`, puis relancer MLX-Serve.

### Ce qui a été traduit

Les 17 075 traductions automatiques viennent toutes de **claude-haiku-5-5** : tous les mots courants
sans français humain (les 1 000 plus importants, puis 161 lots de 100). Sous-agents Haiku de
1 000 mots chacun (10 lots), quatre en parallèle, ≈ 270 000 à 310 000 tokens par agent ; aucun mot
rejeté par la validation.

Corrections manuelles (dans le `out-NNN.json` concerné, puis réimport) — à chaque fois, le
sous-agent avait suivi la phrase d'exemple ou son intuition plutôt que le sens anglais :
- 円錐 (まるぎり) « cône » → « vrille ronde ; foret rond » ;
- ムース « mousse ; élan » → « mousse » ;
- ホール « salle ; trou » → « trou ».

Depuis, la consigne précise de faire confiance au sens anglais quand il paraît étrange (lecture
rare, homographe).

## Problème repéré : phrases d'exemple et homographes

Les sous-agents ont signalé des phrases d'exemple sans rapport avec le mot : ビート « betterave »
illustrée par une phrase sur le rythme (beat), ボーイング « jeu à l'archet » par Boeing, ライター
« écrivain » par un briquet, マスト « nécessaire » par un mât, レア (le nandou) par un steak saignant.
Cause : l'index Tatoeba relie un mot écrit en kana à toutes les entrées JMdict qui s'écrivent pareil
et sont « en kana » (`load-sentences.ts`). Il faudrait départager les homographes (lecture ou sens
indiqués dans l'index B quand ils existent, sinon ne pas relier un mot ambigu).

## Reste à faire

1. **Sauvegarder les traductions** : elles ne sont que dans la base locale (`entry_translations`) et
   les fichiers `out-*.json` sont dans un dossier temporaire. Les exporter dans un fichier versionné
   (ou un dump de la table) pour ne pas avoir à les refaire sur une autre machine.
2. **Relecture** : échantillonner les traductions automatiques et corriger les erreurs repérées
   (en modifiant le `out-NNN.json` concerné puis en réimportant, pour que la correction survive).
3. **Phrases d'exemple** : corriger le rattachement des homographes (voir ci-dessus).
4. **Plus tard** : phrases d'exemple sans français (traduction automatique), et éventuellement les
   mots non courants.
