# Geschilderde fantasy-personages

De nieuwste gezichtsvormen, uiterlijkkeuze en portretstand staan beschreven in
[Eigen gezichtsvormen](FACE_IDENTITIES.md). De speler kan nu ook de vrouwelijke
basis gebruiken; iedere menselijke NPC heeft een eigen gezichtspreset.

De speler en de zes menselijke NPC's gebruiken een nieuwe anatomische basis,
met volwassen mannelijke en vrouwelijke verhoudingen, doorlopende gezichtsvlakken,
oren, oogleden, neus, lippen en gedetailleerde vingers. Het doel is een volwassen,
geschilderde fantasierichting. De modellen verschijnen in de echte character
creator, de gewone spelcamera en bestaande NPC-gesprekken.

[Actuele portretten uit de creator](FACE_IDENTITIES.md) tonen de verschillende
gezichtsvormen en drie aanzichten van de vernieuwde mannelijke held.

## Lichaam en loopbeweging

| Wachter in rust | Tijdens het lopen |
| --- | --- |
| ![Wachter met leren draagriem, armteken en metalen beenplaten](../assets/previews/hero-body.webp) | ![Zijaanzicht van dezelfde Wachter bij de afzet](../assets/previews/hero-stride.webp) |

Deze beelden komen uit de 3D-personagemaker. Kies **Lopen bekijken**, draai met **Links** of **Rechts** en kies **Stilstaan** om terug te keren. **Gezicht bekijken** stopt de loopbeweging. Het voorbeeld gebruikt de startuitrusting van een nieuwe held of het gedragen pantser van het personage dat je bewerkt.

Voor het mannelijke spelersmodel vormt Emberwild borst, rug, buik en armen op het bestaande skelet. De leren draagriem volgt de vorm van de borst en loopt over de schouder. De **Vuurwachtersborstplaat** bedekt de romp. De kleur van het heupdoek en de details volgen de klasse en de outfit. Je kunt beide varianten van het borstpantser en de laarzen nog steeds afdoen.

Beide lichaamsvarianten gebruiken dezelfde loopcyclus. De afgelegde afstand bepaalt de pas. De hiel landt, de zool blijft op de grond staan en de voet rolt af over de tenen. De heupen brengen het gewicht naar het steunbeen. De schouders draaien in tegengestelde richting en de andere arm komt naar voren. Bij een scherpe draai komt een onbereikbaar steunpunt los. Stilstaan, sprinten, richten en rollen gebruiken de bestaande spelregels.

## Procedurele texturen

Bekijk in de personagemaker de beenplaten van de Wachter, draai de held om het lemmet te zien en kies **Gezicht bekijken** voor de huid. Beide lichaamsvarianten en de menselijke NPC’s gebruiken dezelfde texturen met hun eigen kleuren. De snede en de groef van het zwaard volgen de breedte van het lemmet tot aan de punt.

`js/procedural-textures.js` combineert drie schalen van periodieke ruis (*fractal Brownian motion*, fBm). Grote patronen bepalen de verkleuring, kleinere de korrel. Vaste startwaarden zorgen dat details bij het laden op dezelfde plek terugkomen. Het patroon volgt de UV-coördinaten van de 3D-modellen tijdens het lopen en draaien.

De game maakt per materiaal twee gedeelde texturen van 256 × 256 pixels. De kleurtextuur in sRGB behoudt de geschilderde motieven van de kleding en het pantser. Een tweede, lineaire textuur bevat hoogte in het rode kanaal en ruwheid in het groene kanaal. Zo vangt een bekraste plek het licht anders en blijft geverfde stof mat. Mipmaps filteren fijne details op afstand. De game berekent deze patronen één keer per materiaal en hergebruikt ze in de personagemaker en de spelwereld.

## Wat zichtbaar verandert

- Een anatomische, gewogen mesh vervangt de eenvoudige romp, ledematen en gezichten.
  Elin, Mira en Lyra gebruiken de vrouwelijke basis; de overige NPC's de
  mannelijke basis. De speler kiest beide varianten via het bestaande creator-scherm.
- Het vrouwelijke model heeft een leren jasje met randbiezen en een gestikte riem.
  Het borstpantser ligt 0,035 speleenheid boven dit basisjasje. Aan- en uitdoen gebruikt dezelfde uitrustingsslots.
- Een geschilderde materiaalatlas voor bewerkt leer, geborduurde stof, staal en
  goudkleurige versieringen, met subtiel reliëf. De atlas is specifiek voor de game
  gegenereerd. Haar gebruikt een gedeelde loktextuur. Huid blijft mat.
- Bestaande kapsels, capes, laarzen, wapens, schorten, omslagdoeken, brillen en
  andere NPC-accessoires zijn behouden en waar nodig op het nieuwe hoofd gepast.
  Ook de dorpskleding krijgt de nieuwe materialen.
- De character creator toont het volledige model, inclusief haar en voeten.

Classes, gevechten, beweging, rollen, wapenbevestigingen, uitrustingsbonussen,
quests en opslag gebruiken hun bestaande systemen. Wolven en eindbazen behouden
hun eigen modellen. De uiterlijkkeuze staat in het bestaande creator-scherm.

## Bron en auteurswerk

De anatomische basis, brongewichten, bronrig en volwassen morph-data komen uit de
**CC0 MakeHuman hm08**-assetcollectie op een vastgepinde commit. Hiervoor is alleen
grafische data gebruikt, geen MakeHuman-programmacode. Emberwild past de mesh aan,
past kleding en vingers, maakt eigen details en koppelt de oppervlakken aan de
bestaande twintig spelbotten. De benoemde botten en rusttransformaties van de game
zijn ongewijzigd.

Zie [bronnen en licentie](../assets/characters/NOTICE-HERO.md). Er worden geen
Warcraft-assets gebruikt. De oorspronkelijke GLBs blijven als bron voor de rig,
behouden kledingdetails en als reserve beschikbaar. Alleen die ruwe GLBs openen
in een externe viewer toont dus nog het oude basismodel.

## Bestanden en opnieuw bouwen

| Bestand | Functie |
| --- | --- |
| `scripts/build-anatomical-hero.py` | Downloadt vastgepinde CC0-brondata, past volwassen vormen toe, retarget, maakt kledingdetails en schrijft het pakket |
| `js/hero-model-data.js` | Ingebedde, gequantiseerde en gzip-gecomprimeerde mannelijke/vrouwelijke meshes met gewichten en bronvermelding |
| `js/hero-body.js` | Romp en armen, armteken, kleding, leren draagriem en pantser op het bestaande skelet |
| `js/character-rig.js` | Voetcontact, kniebuiging, gewichtsverplaatsing en armzwaai |
| `js/appearance.js` | Draaibaar voorbeeld met loopstand en contactschaduwen |
| `js/male-portrait.js` | Gezicht, hals, gebogen ogen, wenkbrauwen, kapselpasvorm en materialen van de mannelijke speler |
| `js/hero-model.js` | Eenmalig uitpakken, geometriecache, materiaalatlas, modeladapter, accessoirepasvorm en gewogen borstpantser |
| `js/procedural-textures.js` | Periodieke ruis, texturen voor huid, stof, leer, staal, goud en lemmet, en verwering van omgevingsmaterialen |
| `assets/textures/hero-materials.webp` | Geschilderde kleding- en metaalatlas |
| `js/hero-material-data.js` | Identieke ingebedde WebP voor starten zonder asset-downloads |
| `js/model-assets.js` | Koppeling aan speler, creator en NPC's; reserve bij niet beschikbaar model |
| `js/equipment.js` | Past gewogen borstpantser in de bestaande vijf uitrustingsslots |
| `js/character-art.js` | Eerdere afwerking, ook bruikbaar als reserve |
| `assets/characters/NOTICE-HERO.md`, `CC0-1.0.txt` | Bronbestanden, commit en licentie |

Alleen voor opnieuw bouwen zijn **Python 3 + NumPy**, Node.js en toegang tot de
vastgepinde bronassets nodig:

```sh
python3 scripts/build-anatomical-hero.py
```

Brondata wordt buiten de repository gecachet in de tijdelijke map
`emberwild-human-source`. Stel eventueel `EMBERWILD_ART_SOURCE` in op een eigen
cachemap. Gecomprimeerde uitvoer is deterministisch. De oude GLB-generator is
afzonderlijk; die hoeft voor deze anatomische modellen niet te worden uitgevoerd.
De materiaalatlas is een kunstasset en wordt door de meshgenerator niet veranderd.

Spelen heeft **geen buildstap, backend of externe API** nodig. Alle Three.js-code,
meshes en texturen zijn lokaal of ingebed. Dit werkt via GitHub Pages op het
bestaande subpad en rechtstreeks via `index.html` in een recente desktopbrowser.
Recente Edge/Chromium, Android-browsers en Safari ondersteunen gzip
`DecompressionStream` en WebP. Zonder decompressieondersteuning of bij beschadigde
nieuwe assets blijft de eerdere gewogen character-versie beschikbaar.

## Prestaties

De bron bevat ongeveer 12.000 vertices per lichaamsvariant, verdeeld over huid,
handschoenen, kleding, ogen en kleine details. De game combineert deze in de
bestaande materiaalbatches, met aparte buffers voor de twee outfits en NPC-profielen.
Geometrie, atlas en kledingtexturen worden gecachet; botten en veranderlijke kleuren
blijven per personage gescheiden. Uitpakken en opbouwen gebeurt eenmaal, niet in
de animatielus. Het mannelijke model deelt romp, handen en armteken tussen de outfits.
Het pantser bundelt de onderdelen per materiaal. De eigenlijke 3D-vormen
van de nieuwe romp en de uitrusting worden direct in JavaScript opgebouwd. Mobiele beeldkwaliteit en de bestaande animaties blijven gelden.

## Controles

```sh
node --test tests/*.cjs
python3 -m http.server 8765 --bind 127.0.0.1
# In een tweede terminal:
node scripts/browser-start.cjs --characters-only
```

`tests/procedural-textures.test.cjs` controleert de herhaalbaarheid en de aansluiting van de ruis aan de tegelranden, de kleur- en reliëfkanalen en het hergebruik van de texturen. De modeltests controleren ook dat de texturen bij lopen en wisselen van uiterlijk behouden blijven.

`tests/anatomical-hero.test.cjs` controleert de werkelijk ingepakte nieuwe modellen:
CC0-herkomst, beide lichaamsvarianten, eindige geometrie, geldige botindices,
genormaliseerde gewichten, budget, echte elleboogvervorming, onafhankelijke kleuren,
grondvrijheid tijdens rollen, borstpantserlagen, uitrustingsbonussen en de reserve
zonder gzip-ondersteuning. De bestaande modeltests blijven de eerdere route testen.
Opnieuw bouwen met dezelfde
brondata leverde een byte-identiek ingepakt model op.

`scripts/browser-character-art.cjs` controleert in Chromium/WebGL de loopknop,
de drie classvoorbeelden, Flame Guardian, gekozen huidskleur, het laden van de geschilderde
atlas, startpantser/HP, herladen en de zes NPC's via de normale interactie en
gesprekscamera. Pixel 7-emulatie gebruikt echte touch-events voor een nieuwe Magiër
en het selecteren, automatisch benaderen en aanspreken van Elin. Screenshots komen
in het Actions-artifact `emberwild-browser-controls` als `emberwild-character-*.png`.
Ook direct openen via `file://` wordt gecontroleerd. De aparte
`scripts/browser-starter-armor.cjs` controleert startuitrusting, volle HP,
uitdoen/herladen en bestaande lege of aangepaste slots op desktop, telefoon en tablet.
De beheerde cloudbrowser blokkeerde `file://` met `ERR_BLOCKED_BY_ADMINISTRATOR`;
die specifieke navigatietest is hier overgeslagen en wordt in een browser zonder
die beheerregel wel uitgevoerd. De ingebedde WebP is byte-voor-byte met het
bronbestand vergeleken; de echte game met ingebedde assets is via lokale HTTP getest.

De browsertests gebruiken Chromium met software-WebGL. Fysieke Android/iOS-apparaten,
Safari en hardwareframerates zijn niet getest. De volledige verhaalcampagne per
class wordt voor deze modelronde niet opnieuw uitgespeeld; de bestaande tests blijven
quests, combat, uitrusting, opslag, rollen en animatiecontact controleren.
