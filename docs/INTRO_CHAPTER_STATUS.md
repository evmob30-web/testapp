# Introductiehoofdstuk: status van de drie classes

Bijgewerkt op 9 december 2026. De bestaande hoofdroute is met alle drie de
classes doorlopen: Lindehaard, wolven, lichtkristallen, Doornwachter,
Wortelgrotten, sleutel, worteldeur, Wortelmoeder, Hartamulet en terug naar Elin.
Het afronden en bewaren van dit hoofdstuk werkt in deze gecontroleerde rondes.

> Deze volledige rondes zijn uitgevoerd vóór de levelschaling en classwapens. Ze bewijzen niet de complete balans van de nieuwe schaling. [Actuele wijziging en gerichte controles](ENEMY_SCALING_REWARDS.md).

## Actuele balansronde met levelschaling

De hoofdroute is op 9 december 2026 opnieuw met alle drie de classes gespeeld,
en na een gerichte Doornwachter-aanpassing nogmaals herhaald. Alle zes rondes
eindigden zonder sterfgevallen. [Actuele meetresultaten, opslagcontroles en
beperkingen](CHAPTER_BALANCE.md). De tabellen hieronder blijven het historische
verslag van de eerdere rondes vóór de levelschaling.

## Volledige speelrondes

| Class | Onderzochte basis | Eindniveau / XP | Goud | Dranken over | Sterfgevallen | Herladen |
| --- | --- | --- | --- | --- | --- | --- |
| Wachter | `af8fc71` | 5 / 240 | 394 | 3 | 0 | Geslaagd |
| Mage | `5ba5fc9` | 5 / 240 | 388 | 5 | 0 | Geslaagd |
| Woudloper | `3100b97` | 5 / 225 | 388 | 6 | 0 | Geslaagd |

Dit zijn losse rondes met gewone willekeurige buit en verschillende
ontmoetingen onderweg. Wachter en Mage kregen 70 incidentele XP van verdediging
onderweg; de Woudloper 55. Dat verklaart het verschil van 15 XP aan het einde.
Geen van deze rondes gebruikte zijmissies, boogtraining, magieopleiding,
aankopen, toegevoegde XP of opgehoogde heldenwaarden.

De eerste twee rondes vonden vóór de HP-aanpassing van de Wortelwachten
plaats. Hun veranderde wacht-/baasontmoetingen zijn afzonderlijk herhaald
met de verdiende uitrusting. De volledige Woudloper-ronde gebruikt de nieuwe
240/280 HP. Deze resultaten zijn geen vergelijking onder identieke
uitrusting, omstandigheden of perfecte bediening.

Eerdere verslagen: [Wachter](first-adventure-playtest.md) en
[Mage en Wortelwachten](mage-balance-playtest.md).

## Nieuwe Woudloper van begin tot eind

De ronde gebruikte `main` op commit
`3100b97a978ff1c338cb57d11ba91d4b63649d8f`, vóór de tekstwijziging in deze PR.
**Pijlproef** is via de charactercreator aangemaakt als Woudloper, op niveau 1
met 85 HP, de Woudboog, drie dranken en 0 goud. Het optionele introductievenster
is met ‘Later’ gesloten. Startpantser en later betere, daadwerkelijk verdiende
buit zijn via Inventaris uitgerust. De boog bleef het hoofdwapen.

| Meetpunt | Niveau / XP | HP / maximum | Snelle / volledig geladen pijl | Dranken |
| --- | --- | --- | --- | --- |
| Nieuwe held, vóór pantser | 1 / 0 | 85/85 | 26 / 55 | 3 |
| Drie schemerwolven verslagen | 2 / 15 | 120/120 | 31 / 65 | 3 |
| Voor de Doornwachter | 3 / 30 | 159/159 | 59 / 124 | 4 |
| Binnenkomst Wortelgrotten | 4 / 30 | 194/194 | 72 / 151 | 6 |
| Voor de Wortelmoeder | 4 / 135 | 134/197 | 79 / 166 | 6 |
| Hoofdstuk ingeleverd en uitrusting bijgewerkt | 5 / 225 | circa 247/279 | 109 / 229 | 6 |

De hoofdquests leverden één en later twee extra dranken op; er is geen drank
gebruikt. Een vierde schemerwolf en twee grijze wolven zijn ter verdediging
verslagen. De einduitrusting bevatte onder andere legendarische handschoenen
uit de buit van de Wortelmoeder. De schade van 229 is dus een eindwaarde na
die overwinning, geen startwaarde voor dat baasgevecht.

De speler tikte echte doelen aan, benaderde ze via de bestaande navigatie,
hield Boogschot vast, liet los en gebruikte Vonkpijl wanneer beschikbaar.
In de ronde werden 29 pijlen geregistreerd: elf Vonkpijlen, negen volledig
geladen gewone pijlen en negen korte ladingen. Loslaten bij een doelwissel
of ontwijkreactie kan ook een kort schot afvuren; die tellen afzonderlijk mee.
De eerste drie wolven zijn zonder HP-schade verslagen.

| Ontmoeting | Tijd vanaf eerste geraakte aanval | Tijd vanaf aanvalspoging, inclusief benadering/laden |
| --- | --- | --- |
| Doornwachter | 2,03 s | 12,3 s |
| Eerste Wortelwacht, 240 HP | 1,57 s | 1,7 s |
| Laatste Wortelwacht, 280 HP | 1,67 s | 1,7 s |
| Wortelmoeder | 4,93 s | 6,2 s |

De Wortelmoeder bereidde zowel wortelslag als zaadsalvo voor. Twee rollen
zijn gebruikt; het meetvenster registreerde 18 HP-schade en geen drankgebruik.
De korte tijd tussen treffers is geen maat voor de volledige duur van een
booggevecht: laden en projectielvlucht gaan vooraf aan de eerste treffer.
Deze tijden zijn simulatiemetingen, geen menselijke speeltijden of hardware-FPS.

Het amulet is echt opgepakt en uitgerust, de eindbeloning is bij Elin
opgehaald en het personage is na herladen opnieuw gekozen. Class, boog,
amulet, niveau, 225 XP, 388 goud, zes dranken en voltooiing bleven bewaard.
Er waren geen sterfgevallen of JavaScript-uitzonderingen uit de game.

## Gevonden tekstfout en aanvullende bedieningscontrole

Elin noemde bij de Woudloper nog ‘Een zwaard van sterrenlicht’. De titel
noemt nu een boog; Mage en Wachter behouden hun staf/zwaard. Dit is op de
touch- en desktopinterface bekeken en geaccepteerd met afzonderlijke
geldige dialoogfixtures. De beloning bleef 40 XP, 20 goud, questfase 3 en de
uitgeruste boog. `index.html` verwijst naar de nieuwe cacheversie van `game.js`.

De bestaande browsercontrole is uitgebreid met twee echte gelijktijdige
touchcontacten: Boogschot ingedrukt houden, met een andere vinger de camera
bewegen, die cameravinger loslaten en daarna het volle schot afvuren. Ook
richten/laden/loslaten met de muis in desktopmodus raakt een echt oefendoel.
Wanneer het HUD een doel bedekt, gebruikt de test gewone rechtermuisgebaren
om een zichtbaar pixel te vinden.

Deze controle vond een fout in de Chromium-testdriver: `touchEnd` kreeg de
overblijvende contacten mee, waardoor de browser de aanvalvinger beëindigde
bij het bedoelde loslaten van de cameravinger. De pointertrace liet een pijl
met 1,1 seconde lading zien in plaats van de volledige 1,2 seconde. De helper
geeft nu het daadwerkelijk losgelaten contact mee en weigert onbekende ID's.
De native trace bevestigt daarna dat de cameravinger eindigt terwijl de
aanvalvinger blijft drukken; het volgende schot heeft volledige lading en
raakt het gekozen doel. Dit corrigeert de testaansturing.

Oudere metingen met meerdere testvingers kunnen door de verkeerde
loslaatvolgorde zijn beïnvloed. Daarom zijn de vier Wortelwachtontmoetingen
met de opgeslagen Wachter/Mage-uitrusting opnieuw gespeeld met de gecorrigeerde
driver, evenals beide aansluitende Wortelmoedergevechten. Alleen de betreffende
wacht begon in die afzonderlijke fixtures op zijn nieuwe spawn-HP. Alle
ontmoetingen slaagden, zonder sterfgevallen of browserfouten. In de laatste
wacht-/baasreeks gebruikte de Wachter twee dranken, de Mage geen. De eerdere
volledige rondes blijven logboeken van questdoorloop en daadwerkelijk
uitgevoerde acties; hun tijden bewijzen geen zuivere DPS-verhouding.

## Controle en praktische grenzen

- Alle **231 Node-tests** slagen op de onderzochte basis en na de tekstwijziging.
- De mobiele browserregressie omvat native multitouch, automatische benadering,
  handmatig onderbreken, echte wolven verslaan, individuele/volledige loot,
  tien questtanden, directe trackerupdate en inleveren. Ook telefoon/tablet,
  portret/landscape, hybride toetsenbord/muis, boog, deur en verdwijnende
  lichamen worden gecontroleerd. De boogtests bevatten nu onafhankelijke
  cameravingers en echte muisbediening.
- JavaScript-syntax en whitespace zijn gecontroleerd. De Woudloper-ronde
  veranderde geen HP, XP, cooldowns, questvlaggen of inventaris via testcode.
- Chromium met Pixel 7-emulatie (915 × 412), plus tablet-/desktopmodi. Geen
  fysieke telefoon, tablet, HP-laptop, Edge of Safari getest. Er worden geen
  hardwareprestatieclaims gedaan.
- De simulatie gebruikte stappen van 1/30 seconde en sloeg GPU-render tussen
  meetpunten over. Reacties op waarschuwingen waren geautomatiseerd. Willekeurige
  uitrusting en verschillende ontmoetingen beperken balansconclusies.

De drie class-routes en het bewaren van hun hoofdstukvoortgang zijn daarmee
afgevinkt in de browsercontroles. De volgende praktische controle is spelen
op echte apparaten en feedback van spelers; verdere class- of wereldsystemen
zijn geen onderdeel van deze wijziging.

Ruwe meetpunten en screenshots staan in `/workspace/emberwild-ranger-adventure`.
De gerichte hertests met de gecorrigeerde driver staan in
`/workspace/emberwild-pointer-regression`.
