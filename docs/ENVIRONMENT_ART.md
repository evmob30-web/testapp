# De Schemervallei en de Wortelgrotten

De nieuwe modellen zijn onderdeel van de bestaande spelwereld. Je kunt `index.html` rechtstreeks openen of de site vanaf de hoofdmap van de repository aanbieden. De twee textuurbladen zitten in lokale scripts. Er is geen externe modelserver nodig.

## Waar je de veranderingen ziet

- **Lindehaard** heeft een rond bestraat plein met afgesleten zijpaden en een houten waterput met slinger. De herberg heeft gebogen leien daken, dakkapellen, een luifel en een verlicht torentje. De smederij heeft een kolenbed en een geschouderde schoorsteen. Op de gevel van het jagershuis hangt een gewei. De drie gebouwen delen vakwerk, koperen beslag en roosvensters.
- **Het Schemerwoud** heeft gegroefde stammen met wortelaanzetten, afzonderlijke bladgroepen, spreidende sparrentakken, varens, struiken en een tweede bosrand tegen de bergen. De begroeiing verandert de navigatie niet.
- **De noordelijke ruïne** heeft verweerde zuilen, klimop, reliëfs met een drieblad en een grillige rotswand. Het gewelfde portaal met zijn turkooizen werveling wordt zichtbaar wanneer de grotquest dat toestaat.
- **De Wortelgrotten** hebben gebeeldhouwde wanden en wortelgewelven. De Sporehal heeft koele, groene lichtzwammen. Het Wortelarchief heeft paarse verlichting en verzonken boekennissen. In Het Stille Hart vormen grote wortels en amberkleurige kristallen de achterwand van het altaar. Ook de Wortelwachten, het wortelslot en de uitgang hebben nieuwe modellen.
- De schietschijven, het magische oefenkristal, de proefstenen, de kruiden, de boskist, de kristallen en het Fluisterheiligdom krijgen hun extra vormen op hun bestaande objecten. De bestaande zichtbaarheid en aanraakdoelen blijven leidend.

Draai de camera met de rechtermuisknop of veeg over de vrije ruimte op een aanraakscherm. Gebruik het muiswiel of knijp met twee vingers om de details te bekijken. De buitenste zoomgrens blijft 28 meter. De afstand in de grot wordt bij de uitgang tijdelijk korter doordat de camera vóór de boog blijft. Het startpunt van de speler is gelijk gebleven.

## Opbouw en prestaties

Bij het laden mengt `js/procedural-textures.js` houtnerf in balken en schors, en fijne aders in steen, rotsen en grottegels. De grond krijgt brede kleurverschillen en fijnere korrel op dezelfde beschilderde kaart. De vaste ruispatronen worden direct in de bestaande texturen verwerkt. Het terrein houdt één grondoppervlak en de bestaande instelling voor extra reliëf bij hoge beeldkwaliteit.

| Bestand | Functie |
| --- | --- |
| `js/landscape-kit.js` | Bouwt geïndexeerde vormen, taps toelopende profielen en materiaalbuffers bij het laden. |
| `js/landscape-material-data.js` en `js/cavern-material-data.js` | Twee speciaal voor Emberwild gegenereerde JPEG-textuurbladen, samen circa 1,18 MB voor base64-codering. Acht gedeelde uitsneden van 512 × 512 pixels. |
| `js/valley-art.js` | Planten, dennen, bergsilhouetten en beschildering van het bestaande grondoppervlak. |
| `js/village-art.js` | Plaatselijke modellen voor de gebouwen, waterput, lampen, banieren en dorpshaard. |
| `js/relic-art.js` | Ruïne, rotsen, sierwerk, kruiden en trainingsobjecten. |
| `js/cavern-art.js` | Geometrie voor de kamers, poorten, wortels, zwammen, altaren en wachters. |
| `js/environment-art.js`, `js/world.js`, `js/dungeon.js` | Plaatsing, instancing, kwaliteitswissels en aansluiting op de spelwereld. |
| `js/exploration.js`, `js/archery.js`, `js/mage-training.js`, `js/arcane-trial.js` | Koppeling aan de bestaande opdrachtobjecten. |

De vallei gebruikt nog steeds één ondoorzichtig grondoppervlak van `EmberTerrain`. Het oorspronkelijke netwerk van driehoeken, de hoogte −0,1 en de kleurcodes voor de dieptetests zijn behouden. Het spel kleurt diezelfde geometrie met een eenmalig getekende kaart met de weilanden, bermen en bestrating. Op **Hoog** voegt een tweede set textuurcoördinaten fijn reliëf toe. Auto, Gebalanceerd en Laag gebruiken de geschilderde kaart zonder die extra berekening per pixel. Er liggen geen extra wegdekken boven het gras. De bladeren gebruiken een transparantiedrempel met diepteschrijven. Ingebakken kleurverlopen geven ze schaduw zonder elk blad afzonderlijk te belichten.

De statische buitenomgeving met 53 bomen en 861 grasgroepen is geteld op de echte wereldindeling. Bij de overstap naar **Laag** wisselen de stammen, boomkruinen en bergkammen van geometrie. Kleinere begroeiing wordt uitgedund en rook verdwijnt. Normale kwaliteit hergebruikt de volledige buffers.

| Statische buitenomgeving | Tekenopdrachten | Instanties | Driehoeken |
| --- | ---: | ---: | ---: |
| Vorige inrichting | 23 | 4.472 | 66.785 |
| Nieuwe inrichting, volledig | 37 | 5.552 | 124.996 |
| Nieuwe inrichting, laag | 37 | 2.881 | 73.730 |

De telling omvat de samengevoegde architectuur en begroeiing. Lucht, rook, dynamische objecten, de grond zelf, personages en schaduwpasses vallen buiten die telling. Het aantal instanties telt alleen de herhaalde onderdelen. De grotgroep bevat 64.977 driehoeken inclusief de voorwaardelijke onderdelen van de groep, exclusief vijanden en buit. Deze aantallen voorspellen geen framerate op een specifieke computer of telefoon.

## Controles herhalen

1. Gebruik `node --test tests/*.cjs` voor de model- en gameplaytests. `tests/environment-art.test.cjs` controleert onder meer de geometrie, materiaalbronnen, voetafdrukken, camera bij de grotuitgang, zichtbaarheid en het wisselen van detailniveau.
2. Start vanuit de projectmap `python3 -m http.server 8765 --bind 127.0.0.1`. Met Playwright en Chromium voer je `node scripts/browser-start.cjs --environment-only` uit. De test gebruikt de spelcamera en controleert onder meer de materialen, looproutes, invoer, een gesprek, de grot en de terugweg.
3. De volledige browsertest maakt PNG-beelden met de spelcamera. Download na de run het artifact `emberwild-browser-screenshots` en bekijk de bestanden die beginnen met `emberwild-environment-`. Deze test gebruikt een vast testpersonage en schakelt vijanden tijdelijk uit in die testsessie. Voor het gewone spel verandert er niets.

## Archief van de vorige inrichting

Onderstaande metingen en beschrijvingen gaan over de eerdere versie van de vallei. De actuele modellen, grondafwerking en meetwaarden staan hierboven.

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

De huidige vallei bevat 53 bomen, 861 grasgroepen en 4.472 statische onderdelen in **23 batches**, samen 66.785 driehoeken. De lucht en de 18 rookpluimpjes worden apart getekend. Dit zijn scenery-aantallen; spelers, NPC's, vijanden, effecten en schaduwpasses komen daar nog bij. De bestaande instelling **Beeldkwaliteit → Laag** tekent ongeveer 30% van de kleine begroeiing en verbergt rook; architectuur, de grote boomkruinen en botsingen blijven behouden. Rook hergebruikt de transformatiematrix en krijgt tijdens pauze geen verdere animatie.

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

## Spelcamera en de voorbeeldafbeelding

De eerste overzichtsafbeeldingen gebruikten dezelfde wereld en materialen, maar een afzonderlijke camera op grotere afstand dan de toenmalige spelcamera toeliet. De normale camera begon op 10 meter en kon tot 15 meter uitzoomen. Daardoor was dat overzicht tijdens het spelen niet te bereiken.

De gewone spelcamera begint nu buiten op 18 meter op pc/tablet en op 14 meter op een telefoon. Het muiswiel en de bestaande knijpbeweging kunnen buiten uitzoomen tot 28 meter. De draairichting, kijkhoekbediening en camerabotsingen gebruiken hun bestaande functies. In de grot blijft de standaardafstand 10 meter en de bovengrens 15 meter. Beginnen of van gebied wisselen zet de camera op de juiste afstand. Gesprekken behouden hun eigen bestaande camera.

Lage beeldkwaliteit verwijdert nu niet meer de hele bermbegroeiing. Een vooraf deterministisch geschudde subset blijft over de hele vallei zichtbaar, met minder instances om te tekenen. De instelling wordt niet automatisch op Hoog gezet. Terugschakelen naar Auto herstelt alle instances zonder nieuwe modellen of colliders te bouwen.

`emberwild-environment-gameplay-overview.png` wordt met de echte spelcamera gemaakt via muiswiel en rechts slepen, inclusief de speler en HUD. Hiervoor wordt geen aparte renderer of camera meer aangemaakt.

GitHub Pages kan het startdocument tien minuten cachen. Voor de correctie zijn de live HTML- en JavaScript-bestanden via HTTPS byte voor byte vergeleken met de samengevoegde repository: de vernieuwde modellen stonden live. Dit bewijst niet welke cache een individuele speler heeft. Na publicatie kan `?v=environment-view-2` achter de gamelink helpen om het startdocument opnieuw op te vragen; Ctrl+F5 werkt ook. Het wissen van personages of browseropslag is niet nodig.

## Bestanden

- `js/environment-art.js`: modellen, geschilderde materialen, batching, rook en detailkwaliteit.
- `js/game.js`: ruimere buiten-camera via bestaande muis- en touchbediening, met de eigen grens voor de grot.
- `js/world.js`: vervangt de eenvoudige scenery en koppelt de nieuwe aankleding aan de bestaande update- en kwaliteitsfuncties.
- `js/dungeon.js`: bewaart en herstelt de werkelijk ingestelde buitenbelichting.
- `index.html`: laadt de nieuwe module vóór de wereld, met vernieuwde cacheversies.
- `tests/environment-art.test.cjs` en `tests/game.test.cjs`: geometrie, footprints, bereikbaarheid, camera-proxies, detailkwaliteit en integratie.
- `scripts/browser-environment.cjs`, `scripts/browser-start.cjs` en `.github/workflows/browser-smoke.yml`: herhaalbare controles en screenshots.

## Uitgevoerde controles

Op 9 december 2026 lokaal uitgevoerd:

- `node --test tests/*.cjs`: **255 geslaagd**. Daaronder zes nieuwe controles op eindige/deterministische geometrie, gedeelde materialen en budget, solide huisvoetafdrukken, camerabotsingen, kwaliteitswissels, grondhoogte en navigatie rondom de waterput.
- `node scripts/browser-environment.cjs`: echte Chromium/WebGL-rendering met pc-invoer en Pixel 7-telefoonemulatie; **geen JavaScript- of browserconsolefouten**. Alle 33 gecontroleerde NPC-, training-, verzamel- en grotbenaderingen blijven bereikbaar met de echte colliderdata. WASD/Shift, gesprek met Elin, route naar het westen, cameradraaien in het bos, lopen naar de ruïne, grotingang en terugkeer zijn geslaagd. Ook het gewone camera-overzicht via muiswiel/rechts slepen, camerabotsing bij een huis en terugkeer naar de buitenafstand zijn gecontroleerd. Op de geëmuleerde telefoon zijn knijpen om uit te zoomen, onafhankelijke joystick- en camerapointers, een echte NPC-tik, automatisch benaderen, dialoog en behouden begroeiing bij laag/auto-beeldkwaliteit gecontroleerd.
- `node scripts/browser-mobile-profiles.cjs`: telefoon in portrait, tabletrotaties, Barrière/levensdrank/Blink, onafhankelijke vingers, instellingen en hybride invoer, geladen boogschoten met touch en pc-muis, grotdeur/navigatie/combat en veilig annuleren bij verdwenen loot opnieuw geslaagd na de camera-aanpassing.
- `node scripts/browser-terrain.cjs`: **acht camerastanden en 539 gerenderde kleur-/dieptemonsters**, plus de bestaande WASD-loop- en cameracontrole richting de grot.
- Visueel vergeleken vanuit dezelfde vaste camera's bij het dorp, bos, ruïne en dorpsplein; daarnaast de echte gameplaybeelden en NPC-dialoog bekeken.

De omgevingstest is ook onderdeel van de bestaande volledige browsersuite. Gericht opnieuw uitvoeren met `node scripts/browser-start.cjs --environment-only`. De tests vereisen Playwright en Chromium; start de lokale HTTP-server en stel zo nodig `EMBERWILD_BASE_URL` en `EMBERWILD_CHROMIUM_PATH` in.

De browsercontroles gebruiken software-WebGL. Er is **geen fysieke Android-telefoon, iPhone, iPad of Safari** getest en er is geen hardware-framerate gemeten. Rechtstreeks openen van de live site in de Cloud-testbrowser strandde op `ERR_CERT_AUTHORITY_INVALID`; er is geen certificaatcontrole uitgezet. De browsertests draaien lokaal op dezelfde projectbestanden, terwijl de live bronbestanden apart via HTTPS zijn gecontroleerd. In de omgevingstest zijn vijanden met een opgeslagen testfixture uitgeschakeld om scenery en routes te isoleren; de Node-integratietest controleert daarnaast de bestaande quests, gevechten, buit en gebiedswissels. Een volledig nieuw avontuur per class is voor deze uitsluitend visuele ronde niet opnieuw doorlopen.

Browserbeelden verschijnen in GitHub Actions bij het artifact `emberwild-browser-screenshots`, met bestandsnamen `emberwild-environment-*.png`.
