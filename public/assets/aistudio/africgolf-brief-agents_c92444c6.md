# AfricGolf — Brief Créa & Design v1.0 (édition agents)

> Version machine-friendly du brief créa PDF (`AfricGolf - Brief crea et design.pdf`).
> Destinataires : agents IA en charge de l'UX/UI. Sources : PRD v1.0 (27 déc. 2026) + Analyse Wedgebook.
> Décideur : Igor Maganda · Rédaction : Hermes · Décembre 2026. À charger comme contexte avant toute maquette.

## 1. Le produit en une phrase

**Le média-portail du golf africain** : média éditorial + annuaire (clubs, coachs, tournois, boutiques) + espace joueur « Mon Golf » + marketplace (escapades, eShop). FR d'abord (EN v2), PWA-first, monétisé sur 6 streams.

Marché : ~329 K golfeurs inscrits, ~740 K joueurs, 746 parcours, tourisme golfique MO/Afrique ~970 M$ (2026, +9,8 %/an). Phasage : Phase 1 = M1 média + M2 annuaire + M6 socle · Phase 2 = M3 espace joueur · Phase 3 = M4 intelligence + M5 marketplace. **Une brique à la fois.**

## 2. Personas prioritaires

| Persona | Contexte | Besoin design central | Monétisation |
|---|---|---|---|
| **Lamine, 34, Abidjan** (P1 golfeur régulier, hcp 14) | Mobile, connexion moyenne | Progresser sans coach, suivre l'index, trouver tournois — vitesse et données nettes | Premium 4-7 €/mois |
| **Chantal, 41, Paris** (P2 diaspora) | Desktop + mobile, décide un voyage | Fiches clubs fiables : prix, photos, hôtels proches, coach | Affiliation voyages |
| **Salif, 26, Dakar** (P3 débutant) | Mobile, premier abonnement probable | Vocabulaire expliqué, coach vérifié, routine hebdo qui le fait revenir | Premium + commission coach |

## 3. Personnalité de marque (à respecter dans chaque écran)

1. **Le pro de club qui raconte bien** — expert, jamais pédant ; terme technique = définition de terrain à la 1re occurrence.
2. **Racines visibles** — parcours, joueurs et paysages africains au centre de l'identité, à hauteur d'humain.
3. **Élégance calme** — premium sobre ; l'espace, la lumière et la typo font le luxe, jamais l'or clinquant.
4. **Direct, utile, fraternel** — « on » collectif côté média ; encouragement oui, culpabilisation jamais.

### Voice & microcopy

- Vouvoiement élégant par défaut ; « on » dans le média ; FR d'abord.
- Écrit : « Votre carte de distances est prête. » · « Index estimé — calculé sur vos dernières cartes, non officiel. » · « Une routine de putting par semaine change tout. »
- Interdit : « handicap officiel » (index = propriété fédérale), badges gamifiés (« badge épique !! »), guilt-tripping (« Vous n'avez joué que 2 parties »), friction avant la valeur (« Vérifiez votre compte pour continuer »).

## 4. Design tokens « Terre & Fairway »

### Couleurs (6, pas une de plus ; 60/30/10 ; contraste AA 4,5:1)

| Token | Hex | Rôle |
|---|---|---|
| `--fairway-deep` | `#14301F` | Couvertures, en-têtes immersifs, pages de clôture |
| `--putting-green` | `#2D6B4A` | Primaire UI : boutons secondaires, liens, icônes actives, en-têtes de tableaux |
| `--gold-evening` | `#A16207` | Accent premium : CTA principales, badges Premium, chiffres clés (≤ 5 % de l'écran) |
| `--gold-ink` | `#7E4F05` | Variante texte de l'or sur fond crème (contraste AA) |
| `--warm-earth` | `#D97706` | Moments chauds : encouragements, états « en progrès » — jamais de longs textes |
| `--paper-cream` | `#F7F4EC` | Fond des pages éditoriales |
| `--ink-green` | `#22302A` | Texte courant |

- Matrice du golfeur 3×3 : rouge/orange/vert **assourdis** en série sémantique dédiée (seule exception autorisée).
- Interdits : néon, dégradé chaud→froid, couleur improvisée hors tokens, rainbow cards.

### Typographie (2 familles max — pairing « Magazine Style » du catalogue ui-ux-pro-max)

| Famille | Usage | Source |
|---|---|---|
| **Libre Bodoni** (400-700 + italique) | Titres éditoriaux, couvertures de fiches clubs, grands chiffres du bilan 90 j | Google Fonts, `display=swap` |
| **Public Sans** (300-700) | Interface, corps, tableaux, boutons, microcopy | Google Fonts, `display=swap` |

Échelle : H1 Bodoni 700 ~32/1,15 · H2 24 · H3 Public Sans 600 17 · corps 14,5-16/1,6-1,75 · légende 12 · stats 28 Bodoni. Italique réservé aux citations éditoriales.

### Photographie

- Heure dorée, lumière naturelle ; personnes africaines réelles et variées (femmes visibles) ; parcours du continent en diversité (savane, palmiers, océan, highlands).
- Fiche club = 1 plan large + 1 détail intimiste ; archives traitées façon reportage patrimoine (héritage Wedgebook).
- Grain léger OK ; filtres saturés, stock générique européen : interdits.

## 5. Les 10 principes UX (non négociables)

1. **Mobile d'abord** — 375 px avant tout ; PWA installable ; offline léger pour la carte de score ; cibles ≥ 44 px.
2. **La vitesse est une fonctionnalité** — LCP < 2,5 s mobile (critère d'acceptation annuaire) ; images optimisées ; polices swap ; zéro carrousel auto.
3. **Saisir = réflexe** — distance en ≤ 3 taps ; carte de score < 5 min ; `inputmode="numeric"` sur tout champ chiffré (ux-guidelines).
4. **Jamais de saisie perdue** — après erreur, réafficher chaque champ tel que tapé ; marquer uniquement les champs à corriger (sévérité haute).
5. **Donnée lisible d'un coup d'œil** — 8 indicateurs auto ; delta vs objectif avant moyenne brute ; tendance avant valeur.
6. **La confiance se dessine** — badges Premium/Vérifié sobres ; mention « index estimé, non officiel » visible ; RGPD clair et réversible.
7. **Accessible par défaut** — WCAG AA 4,5:1 ; focus visible ; clavier complet ; libellés d'icônes.
8. **Mouvement sobre** — transitions 150-300 ms ; `prefers-reduced-motion` respecté ; aucune animation qui retarde la lecture.
9. **La pub respecte le lecteur** — inventaire discret média ; zéro interstitiel ; zéro pub pour Premium.
10. **Une page, une décision** — 1 CTA principal par viewport.

## 6. Direction par écran

| Écran | Intentions clés | À éviter |
|---|---|---|
| **Accueil média** (M1) | Hero éditorial 1 photo + 1 titre Bodoni ; 6 rubriques lisibles ; agenda tournois + newsletter au 1er écran | Portail 2009, bandeaux défilants |
| **Fiche club** (M1) | Template reportage : histoire, parcours (trous/par/slope), green fees, accès, hôtels proches ; 10 photos max ; badge Premium discret ; réservation externe | Fiche annuaire aseptisée |
| **Annuaire & SEO** (M2) | Recherche pays/ville/géo ; pages « Golf [ville] » sobres, schema.org LocalBusiness/Event ; gratuit jamais avalé par le premium | Paywall dès la recherche, tableaux bruts |
| **Mon Golf** (M3) | Accueil « Aujourd'hui » (routine, série, index) ; distances en tableau/barres + club de référence + export PDF/PNG ; carte de score gros chiffres zone pouce ; matrice 3×3 sémantique liée aux drills ; bilan 90 j partageable (PDF + email J90) | Cockpit d'avion, rouge alarmiste, config obligatoire avant valeur |
| **Coach & club B2B** | Dashboards stricts : demandes de cours, élèves, avancement ; édition de fiche sans friction ; tracé CRM invisible pour l'utilisateur | Jargon CRM, tableaux admin bruts |
| **Escapades** (M5) | Cartes immersives par destination (Maroc, Mauritanie, Maurice, Kenya, Afrique du Sud) ; devis → CRM ; tracking UTM invisible | Stock-plage hors-sujet, prix cachés |
| **Paywall** (M6) | 5,99 €/mois · 49 €/an · 2 500 FCFA/mois ; démonstration par aperçus réels (matrice, briefing, bilan) | Mur payant brutal, promesse d'index officiel |

## 7. Boîte à outils obligatoire (skills installés)

**Règle d'or : chercher d'abord, coder ensuite. Citer la source dans la PR.**

```bash
# ui-ux-pro-max — intelligence design (styles, palettes, typo, UX, stacks)
python3 skills/ui-ux-pro-max-skill/src/ui-ux-pro-max/scripts/search.py \
  "golf media portal premium editorial" --design-system -p "AfricGolf"
python3 skills/ui-ux-pro-max-skill/src/ui-ux-pro-max/scripts/search.py \
  "fast numeric input data entry mobile" --domain ux -n 3

# modern-web-guidance (Google Chrome) — patterns web modernes, AVANT tout HTML/CSS/JS
npx -y modern-web-guidance@latest search "install web app pwa offline"
npx -y modern-web-guidance@latest retrieve "<id>"
```

- ui-ux-pro-max : au démarrage d'une page (`--design-system`), sur chaque bug d'interface (`--domain`), pour toute implémentation (`--stack nextjs`).
- modern-web-guidance : obligatoire pour dialogs, tables, dark mode, PWA/offline, performance (LCP/INP/CLS), formulaires/autofill, accessibilité, sécurité. Baseline widely available = utilisable sans fallback ; sinon suivre les fallbacks du guide.
- Si aucun guide ne couvre le cas : le noter explicitement dans la PR (pas d'improvisation silencieuse).

## 8. Checklist du GO (avant maquettes validées par Igor)

- [ ] Terre & Fairway uniquement — 6 couleurs, or ≤ 5 %, zéro néon
- [ ] Contraste AA 4,5:1 + focus visible + clavier + libellés d'icônes
- [ ] Testé à 375 px d'abord (aucun scroll horizontal, cibles ≥ 44 px)
- [ ] Perf au budget : LCP < 2,5 s, images optimisées, polices swap, zéro script bloquant
- [ ] Saisies protégées : `inputmode="numeric"`, aucune saisie perdue, suppression distance ≤ 3 taps
- [ ] Confiance affichée : « index estimé, non officiel », badges sobres, RGPD réversible
- [ ] Voice check : vouvoiement élégant, zéro culpabilisation, zéro jargon non expliqué
- [ ] Photos conformes : heure dorée, personnes réelles, parcours africains variés
- [ ] Une décision par page : 1 CTA principal ; agenda + newsletter dès l'accueil ; zéro pub Premium
- [ ] Mouvement réduit : 150-300 ms, `prefers-reduced-motion`
- [ ] Sources des recommandations citées dans la PR
- [ ] Phase 0 (squelette + design system + maquettes) validée avant tout développement
