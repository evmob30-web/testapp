# Speeltest: Lindehaard tot en met de Wortelmoeder

Uitgevoerd op 8 december 2026 op `main`-commit
`af8fc71ed99517fb7c4bcd6d7420c1d158c22044`.

## Resultaat

Eén nieuw aangemaakte Wachter heeft het bestaande hoofdstuk volledig afgerond:
drie schemerwolven, drie kristallen, Doornwachter, Wortelgrotten, sleutel,
worteldeur, Wortelmoeder, Hartamulet en de laatste beloning bij Elin.
Het personage eindigde op niveau 5 met 240/300 XP, 394 goud, drie levensdranken,
Doornlicht en een uitgerust Hartamulet. Herladen en opnieuw kiezen van het
personage herstelde deze voortgang. Er waren geen sterfgevallen of
JavaScript-uitzonderingen uit de game.

## Werkwijze en grenzen

- Een echt nieuw personage via de bestaande charactercreator, met normale
  startwaarden. Geen verhoogde HP, toegevoegde XP, gewijzigde vijand-HP,
  teleportatie of geforceerde questvoortgang tijdens deze speelronde.
- De startuitrusting en vervolgens betere, daadwerkelijk verzamelde buit zijn
  via Inventaris uitgerust. Doornlicht en het Hartamulet zijn ook via de
  bestaande interface uitgerust. Er zijn geen aankopen gedaan.
- Geen zijquests of boogtraining; het optionele introductievenster is met
  ‘Later’ gesloten. Onderweg naar de kristallen/Elin vielen ook een vierde
  schemerwolf en drie grijze wolven aan. Die zijn ter verdediging verslagen:
  **70 extra XP** ten opzichte van alleen de verplichte vijanden. Deze ronde
  vertegenwoordigt dus geen theoretische route zonder extra ontmoetingen.
- Playwright bestuurde Chromium met native touchinput in Pixel 7-emulatie,
  915 × 412 CSS-pixels. De bestaande automatische benadering werd gebruikt;
  achter muren of buiten beeld werd gewoon met de joystick gelopen en de
  camera versteld. Aanvallen werden vastgehouden, de classvaardigheid werd
  gebruikt en bij baaswaarschuwingen werd gericht weggerold. De reactie op
  waarschuwingen is geautomatiseerd en preciezer dan die van veel beginners.
- De simulatie liep met stappen van 1/30 seconde. Tussen meetpunten werd de
  GPU-render overgeslagen, terwijl beweging, botsingen, gevechten en timers
  doorliepen. De onderstaande tijden zijn **simulatietijden vanaf de eerste
  geraakte aanval**, geen meting van menselijke speeltijd of hardware-FPS.
- Gewone willekeurige buit, waaronder een zeldzame borstplaat en epische
  laarzen/kap, maakte dit personage sterker. Eén class en één buitverloop
  bewijzen geen volledige balans voor Wachter, Jager en Mage.
- Er is niet op een fysieke Android-telefoon, iPhone, iPad of HP-laptop getest.
  Dit is geen Safari-, Edge- of mobiele prestatietest.

## Gemeten voortgang

| Moment | Niveau / resterende XP | Gezondheid | Zwaardschade | Dranken |
| --- | --- | --- | --- | --- |
| Wolfquest aangenomen, startpantser uitgerust | 1 / 0 | 100/115 | 22 | 3 |
| Drie wolven ingeleverd | 2 / 55 | 153/153 | 35 | 4 |
| Klaar voor de Doornwachter, sterrenlicht en nieuwe borstplaat | 3 / 45 | 206/206 | 58 | 2 |
| Wortelgrotten aangenomen, Doornlicht uitgerust | 4 / 45 | 232/232 | 89 | 4 |
| Voor de Wortelmoeder | 4 / 150 | 129/248 | 89 | 4 |
| Hoofdstuk ingeleverd, Hartamulet uitgerust | 5 / 240 | 308/308 | 103 | 3 |

Er zijn in totaal drie levensdranken gebruikt: twee rond de kristalroute en
één bij de Wortelmoeder. De hoofdquests leverden naast de drie startdranken
nog één en later twee dranken op. Level-ups, Elins sterrenlicht en de bestaande
rustplaatsen leverden hun normale herstel.

| Gevecht | Gemeten gevechtsduur | Schade opgelopen tijdens meetvenster |
| --- | --- | --- |
| Eerste drie schemerwolven | circa 4,2–4,6 s per wolf | 20 per wolf |
| Doornwachter | circa 6,0 s | 0, met drie gerichte rollen |
| Eerste Wortelwacht | circa 0,6 s | 0 |
| Sporenwachter | circa 5,5 s | 65 |
| Tweede Wortelwacht | circa 0,5 s | 0 |
| Wortelmoeder | circa 9,2 s | 45, met vijf gerichte rollen en één drank |

Aanloop, camerabediening en eventuele schade vóór het meetvenster tellen niet
mee in deze gevechtstabel. De Wortelmoeder begon drie wortelslagen en twee
zaadsalvo's; beide bestaande patronen kwamen daadwerkelijk aan bod.

## Bevindingen en gerichte wijzigingen

1. De questketen is van begin tot eind uitvoerbaar, inclusief loot, sleutel,
   deur, altaar, terugreis, beloningen en bewaren van voortgang.
2. Na de Doornwachter zei Elin ten onrechte dat het avontuur voorbij was.
   Haar dialoog, beloningsknop en bevestiging verwijzen nu expliciet naar
   opnieuw praten met Elin en vervolgens de Wortelgrotten.
3. Op touch verwezen de grotingang en het voltooide hoofdstuk nog naar E en I.
   Deze aanwijzingen noemen nu tikken op de grotingang en Inventaris.
   Ook de aanwijzingen voor het looten van vijanden, bekijken van Doornlicht
   en uitrusten van het Hartamulet passen zich aan de besturingsmodus aan.
4. De startwolven vragen aandacht en dranken zijn bruikbaar. Met de verzamelde
   uitrusting vallen de twee gewone Wortelwachten erg snel. Ook de bazen zijn
   kort, maar hun waarschuwingen/patronen functioneren. Vijand-HP, schade,
   XP en beloningen zijn daarom in deze wijziging niet aangepast. Vergelijk
   eerst dezelfde route met de andere bestaande classes en minder gunstige
   buit voordat die waarden breed worden veranderd.

## Controle van de wijziging

- `node --check js/game.js` en `git diff --check`.
- `node --test tests/*.test.cjs`: **228 geslaagd, 0 mislukt**, zowel op de
  onderzochte basis als na de tekstwijzigingen.
- Afzonderlijke browsercontroles gebruiken opgeslagen meetpunten van deze
  ronde als fixtures; dat zijn geen aanvullende volledige speelrondes.
  Zowel Chromium desktop met muis/toetsenbord als Pixel 7-touch-emulatie
  controleren de overgang bij Elin, dezelfde XP/goud/drankbeloningen,
  de grotingangtekst, het verkrijgen van het amulet en de eindtekst.

De ruwe meetpunten, screenshots en browserbesturing staan in de Cloud-werkmap
`/workspace/emberwild-first-adventure`. Ze zijn geen productieassets.
Deze wijziging blijft beperkt tot questaanwijzingen en dit verslag.
