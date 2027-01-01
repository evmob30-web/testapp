# Eigen gezichtsvormen en uiterlijkkeuze

## Mannelijke held

Kies bij **Personage maken** of via **Inventaris → Personage aanpassen** de volgende
combinatie voor het portret hieronder. Bestaande personages behouden hun opgeslagen
kleuren, kapsel, class en uitrusting.

| Uiterlijk | Kapsel | Haarkleur | Huidtint | Oogkleur |
| --- | --- | --- | --- | --- |
| Mannelijk | Kort | Kastanjebruin | Licht | Blauw |

Klik op **Gezicht bekijken**. Eén klik op de linker draaiknop toont het gezicht
schuin van voren. Na drie klikken vanaf de beginstand zie je het profiel.
**Hele personage** herstelt het overzicht. Deze beelden komen rechtstreeks uit
de 3D-personagemaker.

| Vooraanzicht | Schuin van voren | Profiel |
| --- | --- | --- |
| ![Vooraanzicht](../assets/previews/face-male.webp) | ![Schuin van voren](../assets/previews/face-male-turn.webp) | ![Profiel](../assets/previews/face-male-profile.webp) |

De neusbrug, jukbeenderen, kaakhoeken en kin zijn opnieuw gevormd. De huid heeft
een lichte korrel, kleurverschil rond ogen, oren en lippen en een subtiele
baardschaduw. De irissen en pupillen sluiten op het gebogen oogwit aan. De
wenkbrauwen volgen de huid boven beide oogkassen. Alle drie de kapsels gebruiken
de aansluitende haarlijn. De lange lokken en vlecht komen uit het bestaande model.

De portretstand gebruikt een andere camera en zachtere belichting om de nieuwe
vorm te kunnen beoordelen. In de spelwereld zie je hetzelfde hoofd, met de
belichting van de omgeving en op grotere afstand. Beide outfits gebruiken
dezelfde geometrie. De hals loopt door tot onder de verlaagde kraag.

## Andere personages

De [vrouwelijke held](../assets/previews/face-female.webp) heeft haar eigen
gezichtsvorm, kleuren en kapselpasvorm behouden. De keuze staat los van de class.

De zes menselijke NPC's hebben elk een eigen gezicht.

| Personage | Eigen kenmerken |
| --- | --- |
| Elin | Duidelijke jukbeenderen, smalle kaak en stevigere wenkbrauwen |
| Mira | Rondere wangen, bredere onderkaak en zachtere mondhoeken |
| Lyra | Smaller, langer gezicht en fijnere neusbrug |
| Bram | Brede kaak en neus, vollere wangen en aangepaste baardpasvorm |
| Tovin | Langer, smaller gezicht, oudere oogcontouren en een passende bril |
| Rowan | Hoekiger gezicht, stevigere wenkbrauwboog en een subtiel wanglitteken |

Elin, Mira en Lyra behouden hun vrouwelijke basis; Bram, Tovin en Rowan hun
mannelijke basis. De keuze van de speler verandert deze NPC's niet.

## Opslag en uitrusting

De bestaande `appearance` krijgt het veld `bodyType`, met uitsluitend `male` of
`female`. Oudere saves zonder dat veld behouden de eerdere mannelijke spelerbasis.
Ongeldige waarden vallen daarop terug. Het opslagformaat blijft versie 1.

Opslaan, herladen, drie personageslots en annuleren van een wijziging blijven de
bestaande routes gebruiken. Class, HP, XP, goud, quests, wapens en uitrustingsslots
veranderen niet door de uiterlijkkeuze. Borstpantser gebruikt de bijbehorende
mannelijke/vrouwelijke gewogen kleding en blijft op het bestaande skelet bevestigd.

## Implementatie

- `js/face-profiles.js`: eigen gezichtspresets, anatomische referentiepunten,
  lokale vormveranderingen en subtiele gezichtskleuren.
- `js/male-portrait.js` verfijnt de mannelijke spelersmesh eenmalig. De huid
  telt 17.337 hoekpunten inclusief de hals. Eén onderverdeling van het oppervlak
  maakt de contour gladder. De huid-, haar- en wenkbrauwtexturen worden lokaal
  opgebouwd en tussen portret en spel gedeeld.
- `js/hero-art.js` houdt de bestaande lange lokken en vlecht herkenbaar
  bij het samenvoegen tot één mesh per kapsel.
- `js/hero-model.js`: past gezichtsdelen samen aan, herberekent normale vectoren,
  bewaart gladde UV-naden en cachet per personageprofiel en lichaamsvariant.
- `js/model-assets.js`: wisselt gecachete oppervlakken bij een nieuwe uiterlijkkeuze.
  Botten, materialen en bevestigingspunten blijven bij dezelfde actor.
- `js/equipment.js`: past het bestaande borstpantser op de gekozen lichaamsvariant.
- `js/core.js`, `js/game.js`, `index.html`, `js/appearance.js`, `style.css`:
  opgeslagen keuze, bediening, portretstand en touchgeschikte knoppen.
- `js/character-art.js`: ook de eerdere gewogen reserve heeft een afzonderlijke
  vrouwelijke gezichtsvorm. Zonder de anatomische assets blijft dit eenvoudiger
  reservemodel beschikbaar.

De oorspronkelijke CC0-meshes, brondata en geschilderde materiaalatlas veranderen
niet. De nieuwe materialen vereisen geen externe downloads. Alle vervormingen
en normale vectoren worden eenmaal per profiel opgebouwd en gedeeld; tijdens
lopen of vechten worden gezichten niet opnieuw berekend. [Assetbronnen](../assets/characters/NOTICE-HERO.md).

## Controles

`node --test tests/*.cjs` controleert onder meer opgeslagen/ongeldige keuzes,
verschillende kaaksilhouetten met gelijk kapsel, zes unieke NPC-vormen, gladde en
eindige geometrie, exacte botvolgorde, gescheiden kleuren, gedeelde kleding,
wisselen/hergebruiken van geometrie, passend borstpantser en grondvrijheid bij
rollen met beide lichaamsvarianten en outfits.
De tests voor het mannelijke portret controleren ook de aansluitende ringen
van de oogdelen, de oriëntatie van beide wenkbrauwen, de drie kapsels en het
herstellen van de oorspronkelijke materialen bij het wisselen van uiterlijk.

`node scripts/browser-start.cjs --characters-only` controleert de echte creator
voor alle drie classes en beide uiterlijkvarianten, de portretknop, vrouwelijke
aanmaak met startpantser, herladen, annuleren en bewaren van een wijziging bij een
bestaand personage. Ook de zes NPC's via gewone gesprekken en een vrouwelijke
Magiër met touchbediening en NPC-interactie worden gecontroleerd.

Start vooraf een lokale HTTP-server. Eventueel kun je `EMBERWILD_BASE_URL` en
`EMBERWILD_CHROMIUM_PATH` instellen. Portretten verschijnen als
`/tmp/emberwild-character-<class>-<male|female>-portrait.png` en gaan mee in het
artifact `emberwild-browser-controls` op GitHub Actions. De bestanden
`emberwild-character-male-turn.png` en `emberwild-character-male-profile.png`
tonen de twee gedraaide aanzichten. De controle vergelijkt ook de geometrie
van de opgeslagen held in de spelwereld met die in de personagemaker.

De tests gebruiken Chromium met software-WebGL en telefoonemulatie. Fysieke
Android/iOS-apparaten, Safari en hardwareframerates zijn niet getest. De beheerde
cloudbrowser blokkeert `file://`; die navigatietest meldt daarom expliciet SKIP.
De volledige verhaalcampagne is voor deze uiterlijkwijziging niet opnieuw gespeeld.
