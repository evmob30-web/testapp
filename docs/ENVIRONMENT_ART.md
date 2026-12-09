# Lindehaard en het Schemerwoud: omgeving

De bestaande Schemervallei is verder aangekleed met oorspronkelijke, procedurele low-poly modellen. Deze wijziging richt zich op dezelfde speelomgeving; quests, personages, gevechtsregels en opgeslagen voortgang gebruiken hun bestaande systemen.

## Wat je ziet

- Drie vakwerkhuizen met steensokkels, houten balken, puntdaken met geschilderde shingles, schoorstenen, luiken, lichtgevende ramen en bloembakken. De gevels zijn naar het dorpsplein gedraaid.
- Een herberg met een mok op het uithangbord, een smidswerkplek bij Bram en een jagershuisje. Tonnen, kratten en gereedschap blijven binnen de bestaande huisblokkeringen.
- Een stenen waterput met emmer, touw en dak, omlijnde lantaarns en herkenbare dorpsbanieren. Subtiele schoorsteenrook beweegt met de bestaande spelklok.
- Afwisselende loofbomen en sparren, gevormde stammen en wortels, struikjes, bloemen, steentjes en grasgroepen langs de padbermen. De bomen behouden hun oorspronkelijke standplaatsen.
- Een verweerde stenen poort met afzonderlijke boogstenen, begroeiing, afgebrokkelde muren en puin rondom de bestaande ruïne. De achterliggende rotsruggen, luchtkleur, nevel en belichting geven de vallei meer diepte.

Gebouwen en waterput zijn decor; deze ronde voegt geen nieuwe binnenruimtes of interactiequests toe.

## Geometrie, camera en prestaties

`js/environment-art.js` bouwt de scenery met gedeelde geometrieën, vier kleine lokaal getekende Canvas-texturen en `InstancedMesh`. Er zijn geen externe assets, downloads of nieuwe afhankelijkheden nodig. `index.html` blijft rechtstreeks bruikbaar.

De huidige vallei bevat 53 bomen, 861 grasgroepen en 4.472 statische onderdelen in **23 batches**, samen 66.785 driehoeken. De lucht en de 18 rookpluimpjes worden apart getekend. Dit zijn scenery-aantallen; spelers, NPC's, vijanden, effecten en schaduwpasses komen daar nog bij. De bestaande instelling **Beeldkwaliteit → Laag** verbergt kleine begroeiing en rook; architectuur, de grote boomkruinen en botsingen blijven behouden. Rook hergebruikt de transformatiematrix en krijgt tijdens pauze geen verdere animatie.

Een vergelijking op dezelfde vier vaste camera's (1280 × 800, Chromium/SwiftShader, dezelfde personages en schaduwen) gaf:

| Beeld | Tekenopdrachten voor → na | Driehoeken voor → na |
| --- | ---: | ---: |
| Dorp van boven | 491 → 260 | 245.396 → 309.938 |
| Bosroute | 257 → 159 | 204.189 → 267.325 |
| Ruïne | 148 → 96 | 172.724 → 236.606 |
| Zicht vanaf het dorpsplein | 629 → 390 | 310.745 → 375.075 |

De extra vormgeving gebruikt meer driehoeken, maar aanzienlijk minder tekenopdrachten. Deze meting bewijst geen hogere framerate op een echte telefoon. Er zijn geen extra dynamische lichtbronnen of nabewerkingsfilters toegevoegd.

`EmberTerrain` blijft het enige grondoppervlak, op y = −0,1. De oorspronkelijke groene vlakken en gele paden zijn behouden. Er zijn geen nieuwe overlappende grondvlakken, depth-offsets of grondtexturen toegevoegd. Ook de nieuwe boogstenen sluiten met kleine voegen aan in plaats van elkaar met vlakke voorzijdes te overlappen.

De oorspronkelijke huis- en boomcolliders blijven bestaan. De waterput en vier lantaarn-/banierpalen hebben echte, kleine blockers. Hoge huisdetails passen binnen de bestaande huisvoetafdruk; lage begroeiing is doorloopbaar. Eenvoudige, onzichtbare meshes verzorgen camerabotsingen en selectie-occlusie zonder alle instanced scenery te hoeven raycasten. De volledige buitenomgeving verdwijnt in de Wortelgrotten. Bij terugkeer herstelt `dungeon.js` de vastgelegde buitenbelichting.

## Bestanden

- `js/environment-art.js`: modellen, geschilderde materialen, batching, rook en detailkwaliteit.
- `js/world.js`: vervangt de eenvoudige scenery en koppelt de nieuwe aankleding aan de bestaande update- en kwaliteitsfuncties.
- `js/dungeon.js`: bewaart en herstelt de werkelijk ingestelde buitenbelichting.
- `index.html`: laadt de nieuwe module vóór de wereld, met vernieuwde cacheversies.
- `tests/environment-art.test.cjs` en `tests/game.test.cjs`: geometrie, footprints, bereikbaarheid, camera-proxies, detailkwaliteit en integratie.
- `scripts/browser-environment.cjs`, `scripts/browser-start.cjs` en `.github/workflows/browser-smoke.yml`: herhaalbare controles en screenshots.

## Uitgevoerde controles

Op 9 december 2026 lokaal uitgevoerd:

- `node --test tests/*.cjs`: **255 geslaagd**. Daaronder zes nieuwe controles op eindige/deterministische geometrie, gedeelde materialen en budget, solide huisvoetafdrukken, camerabotsingen, kwaliteitswissels, grondhoogte en navigatie rondom de waterput.
- `node scripts/browser-environment.cjs`: echte Chromium/WebGL-rendering met pc-invoer en Pixel 7-telefoonemulatie; **geen JavaScript- of browserconsolefouten**. Alle 33 gecontroleerde NPC-, training-, verzamel- en grotbenaderingen blijven bereikbaar met de echte colliderdata. WASD/Shift, gesprek met Elin, route naar het westen, cameradraaien in het bos, lopen naar de ruïne, grotingang en terugkeer zijn geslaagd. Op de geëmuleerde telefoon zijn onafhankelijke joystick- en camerapointers, een echte NPC-tik, automatisch benaderen, dialoog en laag/auto-beeldkwaliteit gecontroleerd.
- `node scripts/browser-terrain.cjs`: **acht camerastanden en 539 gerenderde kleur-/dieptemonsters**, plus de bestaande WASD-loop- en cameracontrole richting de grot.
- Visueel vergeleken vanuit dezelfde vaste camera's bij het dorp, bos, ruïne en dorpsplein; daarnaast de echte gameplaybeelden en NPC-dialoog bekeken.

De omgevingstest is ook onderdeel van de bestaande volledige browsersuite. Gericht opnieuw uitvoeren met `node scripts/browser-start.cjs --environment-only`. De tests vereisen Playwright en Chromium; start de lokale HTTP-server en stel zo nodig `EMBERWILD_BASE_URL` en `EMBERWILD_CHROMIUM_PATH` in.

De browsercontroles gebruiken software-WebGL. Er is **geen fysieke Android-telefoon, iPhone, iPad of Safari** getest en er is geen hardware-framerate gemeten. In de omgevingstest zijn vijanden met een opgeslagen testfixture uitgeschakeld om scenery en routes te isoleren; de Node-integratietest controleert daarnaast de bestaande quests, gevechten, buit en gebiedswissels. Een volledig nieuw avontuur per class is voor deze uitsluitend visuele ronde niet opnieuw doorlopen.

Browserbeelden verschijnen in GitHub Actions bij het artifact `emberwild-browser-screenshots`, met bestandsnamen `emberwild-environment-*.png`.
