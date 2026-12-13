# Eigen gezichtsvormen en uiterlijkkeuze

De speler kan een mannelijk of vrouwelijk uiterlijk kiezen, onafhankelijk van
class, kapsel, huidtint, haar- en oogkleur. Dit werkt bij het maken van een held en
via **Inventaris → Personage aanpassen**. **Gezicht bekijken** schakelt de bestaande
3D-preview naar een portret; **Hele personage** keert terug naar het volledige model.
De voorbeeldbeelden komen uit deze echte creator, met hetzelfde kapsel en dezelfde
kleuren. Er is geen aparte renderer of conceptafbeelding voor gebruikt.

| Mannelijk | Vrouwelijk |
| --- | --- |
| ![Mannelijk portret uit de creator](../assets/previews/face-male.webp) | ![Vrouwelijk portret uit de creator](../assets/previews/face-female.webp) |

## Zichtbare verschillen

Het mannelijke basisgezicht heeft een bredere, hoekigere kaak en kin, een stevigere
neusbrug en meer uitgesproken wenkbrauwbogen. Het vrouwelijke basisgezicht heeft
een smallere kaak en kin, anders gevormde jukbeenderen, een fijnere neus en andere
oog- en wenkbrauwcontouren. Ogen, oogleden en wenkbrauwen worden samen aangepast.
Irissen en pupillen volgen het gebogen oogoppervlak en hebben kleinere verhoudingen
dan de eerdere vlakke schijfjes. Het haar is op de hoofdhuid gepast.

Iedere menselijke NPC heeft een eigen gezicht:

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
niet. Er komen geen extra downloads of gezichtsmaterialen bij. Alle vervormingen
en normale vectoren worden eenmaal per profiel opgebouwd en gedeeld; tijdens
lopen of vechten worden gezichten niet opnieuw berekend. [Assetbronnen](../assets/characters/NOTICE-HERO.md).

## Controles

`node --test tests/*.cjs` controleert onder meer opgeslagen/ongeldige keuzes,
verschillende kaaksilhouetten met gelijk kapsel, zes unieke NPC-vormen, gladde en
eindige geometrie, exacte botvolgorde, gescheiden kleuren, gedeelde kleding,
wisselen/hergebruiken van geometrie, passend borstpantser en grondvrijheid bij
rollen met beide lichaamsvarianten en outfits.
De complete suite heeft 267 geslaagde tests; de model-, opslag- en
uiterlijkcontroles zijn na de laatste vormaanpassingen nogmaals gericht uitgevoerd.

`node scripts/browser-start.cjs --characters-only` controleert de echte creator
voor alle drie classes en beide uiterlijkvarianten, de portretknop, vrouwelijke
aanmaak met startpantser, herladen, annuleren en bewaren van een wijziging bij een
bestaand personage. Ook de zes NPC's via gewone gesprekken en een vrouwelijke
Magiër met touchbediening en NPC-interactie worden gecontroleerd.

Vooraf een lokale HTTP-server starten; eventueel `EMBERWILD_BASE_URL` en
`EMBERWILD_CHROMIUM_PATH` instellen. Portretten verschijnen als
`/tmp/emberwild-character-<class>-<male|female>-portrait.png` en gaan mee in het
bestaande browser-artifact op GitHub Actions.

De tests gebruiken Chromium met software-WebGL en telefoonemulatie. Fysieke
Android/iOS-apparaten, Safari en hardwareframerates zijn niet getest. De beheerde
cloudbrowser blokkeert `file://`; die navigatietest meldt daarom expliciet SKIP.
De volledige verhaalcampagne is voor deze uiterlijkwijziging niet opnieuw gespeeld.
