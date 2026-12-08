# Mage-speeltest en balans van de Wortelwachten

Uitgevoerd op 8 december 2026. De volledige Mage-speelronde gebruikte `main`
op commit `5ba5fc9071b3c3494d9d86c15e7f1daa90138f31`, vóór de hieronder
beschreven balansaanpassing. De eerdere [Wachter-speeltest](first-adventure-playtest.md)
is het vergelijkingspunt.

## Volledige hoofdroute met een nieuwe Mage

Een nieuw personage, **Manaproef**, is via de bestaande charactercreator als
Mage aangemaakt: niveau 1, 75 HP, 100 mana, 0 goud en drie dranken. Startpantser
en daadwerkelijk verzamelde betere uitrusting zijn via Inventaris uitgerust.
De Mage bleef met zijn staf vechten; Doornlicht is een zwaard en is in deze
ronde niet uitgerust. Het optionele introductievenster is met ‘Later’ gesloten.
Er zijn geen zijquests, magieopleiding, aankopen of extra oefenbeloningen gedaan.

De ronde doorliep de wolven, kristallen, Doornwachter, grot, beide Wortelwachten,
Sporenwachter, sleutel, deur, Wortelmoeder, altaar, terugreis en laatste beloning
bij Elin. Onderweg naar kristallen en Elin waren ook een vierde schemerwolf
en drie grijze wolven nodig ter verdediging: dezelfde **70 incidentele XP**
als in de Wachter-ronde. Er zijn tijdens deze volledige ronde geen HP, mana,
XP, vijandwaarden of questvlaggen door de test aangepast.

| Moment | Niveau / XP | HP / maximum | Mana / maximum | Stafschade | Dranken |
| --- | --- | --- | --- | --- | --- |
| Start, vóór pantser | 1 / 0 | 75/75 | 100/100 | 32 | 3 |
| Drie schemerwolven verslagen | 2 / 15 | 110/110 | 105/105 | 38 | 3 |
| Voor de Doornwachter | 3 / 45 | 184/184 | 110/110 | 81 | 3 |
| Binnenkomst Wortelgrotten | 4 / 45 | 261/261 | 115/115 | 85 | 5 |
| Voor de Wortelmoeder | 4 / 150 | 219/277 | 100,7/115 | 90 | 5 |
| Hoofdstuk ingeleverd en Hartamulet uitgerust | 5 / 240 | circa 329/339 | 120/120 | 107 | 5 |

Eindresultaat: **388 goud, vijf dranken over, geen sterfgevallen en geen
JavaScript-uitzonderingen uit de game**. Er is één levensdrank gebruikt op de
kristalroute. Herladen en het personage opnieuw kiezen behield class, staf,
niveau, XP, goud, dranken, uitgerust amulet en hoofdstukvoltooiing.

## Mana en bestaande vaardigheden

- Alle eerste drie wolven zijn zonder HP-schade verslagen, met voordeel van
  de afstand van de Vonkbol. Mana herstelde tijdens het verplaatsen en normaal
  herstel bij het kampvuur bleef actief.
- De normale ronde registreerde 45 Vonkbollen, twee Vrieskringen, vier
  Barrières en één Blink. De barrière absorbeerde in totaal 17 schade.
- De laagste mana na een echte cast was circa **32**. Er waren geen afgewezen
  casts wegens onvoldoende mana. Level-ups en Elins sterrenlicht herstelden
  mana volgens de bestaande regels.
- Barrière is tijdens de ronde op niveau 2 gebruikt. Beide knoppen waren na
  de vallei beschikbaar. Bij de Wortelmoeder is werkelijk 6,5 meter geblinkt
  voor 18 mana; ook Vrieskring en een gewone rol zijn gebruikt. De bestaande
  tests controleren de precieze ontgrendelgrenzen op niveau 2 en 3.
- De Wortelmoeder bereidde zowel wortelslag als zaadsalvo voor. Tijdens het
  gemeten baasgevecht kreeg de Mage 17 HP-schade en gebruikte geen drank.

## Vergelijking en beperkte aanpassing

Beide volledige rondes eindigden op niveau 5 met 240 XP. De Mage had vijf
dranken over; de Wachter drie. Dit bewijst niet dat de Mage in het algemeen
sterker is: uitrusting was willekeurig. De Mage kreeg onder andere legendarische
schouders met veel HP en andere schadebonussen. Ook afstand, vaardigheidskeuze
en de timing van vijanden verschillen.

Wel vielen de twee gewone Wortelwachten in beide rondes zeer snel. Daarom is
alleen hun gezondheid verhoogd:

| Vijand | Eerdere HP | Nieuwe HP | Schade | XP | Goud uit lichaam |
| --- | --- | --- | --- | --- | --- |
| Wortelwacht, eerste kamer (`d1`) | 95 | 240 | 14 | 35 | 14 |
| Wortelwacht, laatste kamer (`d3`) | 105 | 280 | 14 | 35 | 14 |

De normale typegegevens en de bestaande wereld-/spawndefinities gebruiken
dezelfde maxima. De waarden zijn afgestemd op het niveau-4-verhaalwapen en
de verdiende Sintelschouders: een volledige gewone zwaardcombo of enkele
Vonkbollen volstaan. Vaardigheden blijven helpen om het gevecht te verkorten.
De Sporenwachter, beide bazen, classwaarden en lootregels zijn niet aangepast.

## Hertest van de veranderde ontmoetingen

De opgeslagen meetpunten vóór `d1` en `d3` uit beide echte rondes zijn
afzonderlijk opnieuw geladen op de gewijzigde game. De helden behielden hun
verdiende niveau, uitrusting, dranken en gezondheid. Alleen de betreffende
Wortelwacht begon in deze testfixture met zijn nieuwe volledige spawn-HP.
Dit zijn gerichte hertests, geen twee nieuwe volledige speelrondes.

| Ontmoeting | Wachter eerder | Wachter hertest | Mage eerder | Mage hertest |
| --- | --- | --- | --- | --- |
| Eerste Wortelwacht | 0,57 s | 4,77 s | 1,13 s | 2,03 s |
| Laatste Wortelwacht | 0,47 s | 1,37 s | 1,13 s | 2,93 s |

Tijden lopen vanaf de eerste geraakte aanval tot de eindmeting. Ze omvatten
ook herstel, benadering en gebruikte vaardigheden tijdens dat meetvenster;
het zijn geen ideale DPS-benchmarks. Herladen start tijdelijke AI-timers
opnieuw, dus de verschillen zijn geen zuivere meting van alleen de HP-factor.

Alle vier ontmoetingen zijn gewonnen en normaal geloot: telkens 35 XP en
14 goud. Na de laatste wacht is met beide helden ook de aansluitende
Wortelmoeder verslagen. De Wachter gebruikte in die wacht-/baasreeks één drank,
de Mage geen; geen van beiden stierf. Er waren geen browser- of driverfouten
in de Mage-ronde en deze hertests.

## Opslag, controle en beperkingen

- Bestaande opgeslagen vijanden behouden hun huidige HP en identiteit.
  Een eerder opgeslagen wacht met 41 HP krijgt bij herladen geen gratis
  genezing. De nieuwe maxima gelden voor nieuwe personages en bij respawn.
  Eerder verslagen vijanden, buit en hoofdstukvoortgang worden niet gereset.
- `node --test tests/*.test.cjs`: **231 geslaagd, 0 mislukt** na de wijziging.
  Drie nieuwe tests bewaken de korte gevechtsduur met verhaaluitrusting,
  consistente spawnwaarden/beloningen en behoud van schade en voortgang
  bij herladen/respawn. Op de onderzochte basis slaagden alle 228 tests.
- JavaScript-syntax en whitespace zijn gecontroleerd. De cacheversies van
  `core.js` en `adventure-data.js` in `index.html` zijn bijgewerkt.
- De bestaande mobiele profielencontrole vergelijkt de HP van de laatste
  wacht nu vóór en na een echte aanval, in plaats van met zijn oude vaste
  105 HP. Telefoon-, tablet-, hybride input-, boog-, deur- en verdwijnende
  corpse-scenario's zijn opnieuw uitgevoerd op de gewijzigde game.
- Native Pointer Events in Chromium met Pixel 7-emulatie (915 × 412), plus
  bestaande toetsenbordinput voor richting/rollen. Geen fysieke Android,
  iPhone, iPad, Edge of Safari getest. Er worden geen hardware-FPS-claims gedaan.
- De simulatie gebruikte stappen van 1/30 seconde; tussen captures werd
  GPU-render overgeslagen. Reacties op waarschuwingen waren geautomatiseerd.
  Aanvallen, kosten, botsingen, cooldowns, Blink en opslag liepen via de
  bestaande gamefuncties. Er waren geen testteleportaties of toegevoegde
  beloningen in de volledige ronde.

Ruwe meetpunten en screenshots staan in de Cloud-werkmappen
`/workspace/emberwild-mage-adventure` en `/workspace/emberwild-root-guard-check`.
De volledige nieuwe ronde met de Woudloper staat nog open voor een volgende
vergelijking binnen ditzelfde hoofdstuk.
