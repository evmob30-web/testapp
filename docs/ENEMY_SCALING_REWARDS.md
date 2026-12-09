# Vijandlevels en vaste classwapens

Deze wijziging bouwt voort op het bestaande introductiehoofdstuk. Er zijn geen nieuwe werelden of afzonderlijke combatregels voor mobiel toegevoegd.

## Vijanden groeien met de speler mee

Elke nieuwe ontmoeting gebruikt `max(basisniveau, spelersniveau)`, begrensd tot niveau 20. De Doornwachter blijft dus minimaal niveau 5 en de Wortelmoeder minimaal niveau 7. Alle vijandtypes doen mee, ook de wortelwachten, bosgeesten en Vael.

Per niveau boven het basisniveau krijgt een vijand 32% van zijn oorspronkelijke maximale HP en 14% van zijn oorspronkelijke aanvalsschade erbij. De verhogingen zijn lineair en worden op hele punten afgerond. Gewone slagen, projectielen, zaadsalvo's, grondslagen en Vaels aanvallen gebruiken dezelfde multiplier.

| Spelersniveau | Niveau grijze wolf | Maximale HP | Aanvalsschade vóór bescherming |
| --- | --- | --- | --- |
| 1 | 1 | 55 | 8 |
| 5 | 5 | 125 | 12 |
| 10 | 10 | 213 | 18 |
| 20 | 20 | 389 | 29 |

Een **onaangeraakte vijand buiten gevecht** past zich aan wanneer de speler een level krijgt. Vanaf het aangaan van het gevecht of de eerste wond worden het vijandlevel en de stats voor die levenscyclus vastgezet. Een level-up geneest een gewonde vijand dus niet. Na de volgende respawn gelden het nieuwste spelersniveau en volledige bijbehorende HP.

Het level, de vastzetting en resterende HP worden per spawn en per personage opgeslagen. Een lichaam houdt het level waarop de vijand stierf, dezelfde loot, dezelfde instantie en dezelfde respawndeadline. De corpse-interface toont dit opgeslagen level. Oude gewonde saves behouden exact hun HP en oorspronkelijke basisniveau tot de volgende respawn; oude onaangeraakte vijanden kunnen wel schalen. Offline tijd versnelt respawns niet.

XP, goud, dropkansen, questvoorwaarden, looproutes, aanvalssnelheden en cooldowns zijn niet verhoogd. De bestaande defensieve stats en rolbescherming worden na de vijandschaling toegepast. Sterkere uitrusting blijft waardevol.

## Doornwachter: een wapen voor elke class

| Class | Vast wapen | Eigen wapenbonus |
| --- | --- | --- |
| Wachter | Doornlicht | +18 zwaardschade |
| Magiër | Doornstaf | +8 spreukschade |
| Woudloper | Doornboog | +8 gewone pijlschade; schaalt ook met opladen |

Het verslaan van de Doornwachter ontgrendelt het passende classwapen. Bij het inleveren bij Elin verschijnt een beloningsvenster, na de bestaande eenmalige 80 XP en 60 goud. De speler kiest **Rust … uit** of **Verder op avontuur**. Het gevecht wordt niet onderbroken door een beloningsvenster.

Dezelfde vergelijking staat blijvend in **Inventaris**. Ze berekent de werkelijke schade met het actuele level, sterrenlicht, pantser en amulet. De boog toont gewone én volledig geladen schade. Ze vergelijkt het bijbehorende classwapen, ook als de speler op dat moment een ander wapentype gebruikt. Uitgeruste wapens hebben een uitgeschakelde uitrustknop.

De optionele Sterrenweversstaf blijft met +12 sterker dan de Doornstaf (+8). De vergelijking waarschuwt bij dit schadeverlies en wisselt niets automatisch om. De Bosboog uit boogtraining blijft beschikbaar met +6. Het afronden van die training vervangt een al gekozen Doornboog niet. Staf- en boogkeuze worden bewaard en zijn via de inventaris te wijzigen.

De Doornstaf heeft een mintgroene kern en eigen bladvormige kroon; de Doornboog heeft donker hout en lichtgevende accenten. Ze gebruiken de bestaande handankers, animaties en projectielen.

Bestaande personages die de Doornwachter al hebben verslagen krijgen de vergelijking en uitrustknop in hun inventaris. Ze hoeven de baas of quest niet opnieuw te doen. Het recht op het wapen volgt de bestaande killregistratie; er worden geen dubbele tasitems, XP of goud uitgegeven. Oude voltooide boogtraining zonder opgeslagen boogkeuze behoudt de Bosboog en zijn +6 schade.

## Gewijzigde onderdelen en controles

- `js/encounters.js`: centrale schaling, vastzetten van ontmoetingen, bewaren en respawns.
- `js/adventure-world.js`, `js/adventure-ui.js`: live stats toepassen zonder animaties te resetten, en juiste corpse-levels.
- `js/game.js`, `js/arcane-trial.js`: bestaande treffers en speciale aanvallen gebruiken de geschaalde stats; beloning bij Elin en in inventaris.
- `js/core.js`: classwapens, expliciete boogkeuze en compatibele opslag.
- `js/weapon-rewards.js`: gedeelde vergelijking en uitrustactie.
- `js/mage.js`, `js/archery.js`: uiterlijkvarianten met bestaande bevestigingspunten.
- `index.html`, `style.css`: beloningsvenster en responsive vergelijkingskaarten.
- `tests/enemy-scaling.test.cjs`, `tests/weapon-rewards.test.cjs`: schaling, echte XP-level-up, gevechtsvastzetting, legacy saves, lichaamsloot, respawns, speciale schade, classrechten, vergelijking en wapenankers.
- `scripts/browser-scaling-rewards.cjs`: echte turn-in en expliciet uitrusten voor alle drie de classes met pc- en touchinvoer; herladen; tabletvergelijking met een sterker wapen; level-up via echte combat en bewaren van gewonde vijanden.
- Bestaande mobiele en quest/loot-browsertests vallen vijanden nu herhaald aan en controleren geschaalde HP. De bestaande Bosgeest-browsertest gebruikt zo nodig meerdere echte spreuken. De lange pc-questtest gebruikt nu dezelfde gecontroleerde productielus als de mobiele tests, met lopen via de normale toetsen en zonder onnodige GPU-renders tussen controles; de gevechtsregels en lootgenerator blijven ongewijzigd. Touchselectie in de testdriver gebruikt gehele schermpixels en controleert het werkelijk geselecteerde doel.

Uitvoeren met Node.js en Playwright:

```sh
node --test tests/*.cjs
python3 -m http.server 8765 --bind 127.0.0.1
# In een tweede terminal:
node scripts/browser-scaling-rewards.cjs
node scripts/browser-mobile.cjs
node scripts/browser-mobile-profiles.cjs
node scripts/browser-quest-loot.cjs
```

`EMBERWILD_CHROMIUM_PATH` kan een eigen Chromium-pad aanwijzen. De complete browserworkflow neemt de nieuwe controle automatisch mee. Oorspronkelijke controles bij de levelschaling op 9 december 2026: **243/243 Node-tests geslaagd**. De actuele balansronde met **246 tests** staat in [CHAPTER_BALANCE.md](CHAPTER_BALANCE.md). De nieuwe browsercontrole slaagde voor alle drie de classes op pc en telefoonformaat, de tablet met een oude Sterrenweversstaf-save, en een echte combat-level-up met gewonde herlaadtest. De bestaande volledige mobiele wolvenquest slaagde na 13 echte kills met afzonderlijke loot en inlevering. Alle aanvullende telefoon-/tabletprofielen slaagden, inclusief portretstand, multitouchboog met camerabeweging, pc-muis, gesloten/open worteldeur en een verdwijnend lichaam. De pc-questtest slaagde met 10 questitems, een parallelle killquest, dubbele ophaalpogingen, herladen, eenmalige beloning en een respawn na voltooiing. De afzonderlijke Bosgeest- en Wortelmoeder-rondes slaagden eveneens met hun echte geschaalde stats, aanval-/waarschuwingsanimaties, pauze, verslaan, loot en herladen. Deze browserrondes meldden geen console- of paginafouten. Een aanvullende landschapscontrole bevestigde dat wapennaam en sluitknop zichtbaar zijn op 915 × 412 zonder scrollen.

De lange questregressies gebruiken opgeslagen niveau-8-testpersonages met 20 normale levensdranken; genezen verloopt via de bestaande knoppen/toetsen. De afzonderlijke modelrondes zetten andere vijanden in hun normale opgeslagen respawnwachttijd, zodat zij het onderzochte gevecht niet onderbreken. Dit zijn gerichte regressietests, geen bewijs dat een nieuw personage alle vijanden of een hele groep zonder voorbereiding aankan.

De browsercontroles gebruiken Chromium met software-WebGL en geëmuleerde telefoon-/tabletformaten. Daarmee zijn touch, pc-input, layout en gameplay te controleren, maar geen fysieke Android/iOS-hardware, Safari, Edge of mobiele framerate. De introductiehoofdroute is inmiddels met alle drie de classes opnieuw gespeeld en na een gerichte Doornwachter-aanpassing herhaald: [balansronde en actuele resultaten](CHAPTER_BALANCE.md). Een volledige balansronde op elk level tot 20 blijft aanvullend werk.
