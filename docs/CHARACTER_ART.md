# Personages bij de vernieuwde Schemervallei

De speler en de zes menselijke NPC's hebben een gezamenlijke verdere uitwerking gekregen. De oorspronkelijke geschilderde fantasiestijl blijft de basis. Deze ronde verandert de modellen die daadwerkelijk in de character creator, gesprekken en gameplay worden gerenderd.

## Uiterlijk

- Nieuw gevormde gezichten met rondere kaken, zachtere wangen en neusbruggen, begrensde oogoppervlakken, gekleurde irissen, kleine lichtpuntjes, oogleden en minder zware wenkbrauwen.
- Eigen gelaatsvormen voor Elin, Bram, Mira, Tovin, Rowan en Lyra. Haar-, huid- en oogkleur blijven de bestaande, onafhankelijk instelbare keuzes.
- Een passend leren vest met twee gebogen voorpanden en kleine sluitingen vervangt de grote, losse borstplaat van de basisreiziger. Verzameld borstpantser ligt met een echte dieptemarge over dit vest.
- Kleinere schouderstukken voor de avonturier. Bosbewoners dragen hun eigen omslagdoek; dorpsbewoners dragen hun eigen schort of mantel in plaats van onderdelen van het avonturierspantser daar doorheen.
- Passender schorten en omslagdoeken, gesloten bovenzijden van de stoffen schouders en een brilbrug die Tovins neus vrijlaat. Gladde naadnormalen en mattere huid en leer verminderen de plastic uitstraling.
- De character creator kadert het hele personage, inclusief het haar en de voeten.

Classes, gevechten, wapens, loop- en gespreksanimaties, uitrustingsbonussen en opgeslagen personages gebruiken hun bestaande systemen. Wolven en eindbazen hebben hun bestaande afzonderlijke modellen behouden.

## Werking en prestaties

`js/character-art.js` maakt de gedeelde gezichtssculpturen en past bij het laden de vertexbuffers van de bestaande GLB-modellen aan. Oude, volledig aan het hoofd gebonden vlakken worden verwijderd en de nieuwe vlakken aan hetzelfde hoofdbot gebonden. De basisreiziger krijgt een passend vest op het bestaande borstbot. Gewichten van mouwen en benen, de benoemde botten en bevestigingspunten voor wapens en gear blijven behouden.

De originele GLB-bestanden en hun ingebedde offline kopieën zijn ongewijzigd. De zichtbare afwerking gebeurt in de bestaande modeladapter en werkt daardoor ook zonder extra downloads of backend. Rechtstreeks bekijken van uitsluitend het ruwe GLB-bestand in een externe viewer toont nog de oorspronkelijke basis; de bijgewerkte game en creator passen de afwerking toe.

Geometrie wordt eenmaal per bronmodel en gelaatsprofiel gebouwd en gecachet. Dezelfde NPC-profielen delen de nieuwe buffers; rompen en geanimeerde kleding behouden hun gedeelde brongeometrie. Iedere actor houdt eigen materialen en botten. Er komen geen extra SkinnedMesh-drawcalls voor de gezichten bij en er wordt tijdens lopen of vechten geen gezicht opnieuw opgebouwd. De bestaande reservemodellen blijven bruikbaar als een GLB niet kan laden.

## Bestanden

- `js/character-art.js`: gezichtssculptuur, profielen, gebogen basisvest, behoud van botgewichten en gecachete geometrie.
- `js/model-assets.js`: koppeling van de afwerking aan speler, preview en NPC's.
- `js/hero-art.js`: gladde loftnaden, gebogen leren uitrusting en kleinere gewone schouderstukken.
- `js/equipment.js`: matter leer voor gewone uitrusting.
- `js/forest-actors.js` en `js/village-actors.js`: passendere mantels, schorten, schouders en bril.
- `js/appearance.js`: vollediger kader voor het creator-model.
- `index.html`: laadvolgorde en nieuwe cacheversies.
- `tests/model-assets.test.cjs`: behoud van de bestaande modelcontroles en nieuwe controles voor profielen, gewichten, budget en vestlagen.
- `scripts/browser-character-art.cjs`, `scripts/browser-start.cjs` en `.github/workflows/browser-smoke.yml`: echte spelbeelden en automatische browsercontroles.

## Validatie

- `node --test tests/*.cjs`: 258 tests. De nieuwe controles verifiëren verschillende kaakvormen, gedeelde geometrie per profiel, behoud van mouwgeometrie, eindige posities en normalen, genormaliseerde gewichten, de oorspronkelijke botten, grondcontact, een begrensd vertexbudget en echte ruimte tussen vest en uitgerust borstpantser.
- `node scripts/browser-character-art.cjs`: Chromium/WebGL met de echte character creator voor Wachter, Magiër en Woudloper, Flame Guardian, een gekozen huidskleur, nieuwe held met 115 HP/startpantser en herstel na herladen. Daarna alle zes NPC's via de normale E-interactie en hun eigen bestaande gesprekscamera.
- Pixel 7-emulatie: een nieuwe Magiër met 90 HP, echte touchbediening van de creator, aantikken en automatisch benaderen van Elin, en de normale NPC-dialoog.
- Visueel bekeken: creator en daadwerkelijke NPC-gesprekken. De nieuwe voorbeelden gebruiken de normale gamecamera/creator; er wordt geen aparte camera of renderer voor een mooier voorbeeld aangemaakt.

Gericht opnieuw uitvoeren: `node scripts/browser-start.cjs --characters-only`. Start vooraf een lokale HTTP-server; stel zo nodig `EMBERWILD_BASE_URL` en `EMBERWILD_CHROMIUM_PATH` in. Screenshots verschijnen in het bestaande Actions-artifact `emberwild-browser-screenshots`, met bestandsnamen `emberwild-character-*.png`.

De browsertests gebruiken Chromium met software-WebGL. Fysieke Android/iOS-apparaten, Safari en hardwareframerates zijn niet getest. Dit is een visuele modelronde; de volledige verhaalcampagne per class is niet opnieuw uitgespeeld. De bestaande integratietests blijven quests, combat, uitrusting, opslag, rollen en animatiecontact controleren.
