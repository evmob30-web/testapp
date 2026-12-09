# Balansronde van het eerste hoofdstuk

Uitgevoerd op 9 december 2026. De uitgangsversie is `main` op
`c3a655cf4403900121c9fa9c1403d654911f1f05`, met vijandlevelschaling en de drie
Doornwachter-classwapens. Eerst zijn drie nieuwe personages via de creator
aangemaakt en volledig gespeeld. Na de gerichte wijziging hieronder is de
hele route opnieuw gespeeld vanuit hun vastgelegde niveau-1-beginopslag.

## Methode

Iedere held begon met 0 XP, 0 goud, drie levensdranken en het eigen startwapen.
Het beschikbare leren borstpantser en de reizigerslaarzen zijn via Inventaris
uitgerust. Daarna zijn alleen werkelijk verdiende betere voorwerpen gebruikt.
De passende Doornwachter-beloning is bij Elins beloningsvenster uitgerust;
het Hartamulet is na de Wortelmoeder via Inventaris aangetrokken.

De route was telkens: Elin, drie schemerwolven, drie lichtkristallen,
Doornwachter, Elin, Wortelgrotten, beide gewone wortelwachten, Sporenwachter,
sleutel, worteldeur, Wortelmoeder, Hartamulet, grot verlaten en inleveren bij Elin.
Aanvallende vijanden onderweg zijn normaal bestreden en geloot. Zijquests,
magieopleiding, boogtraining, aankopen en extra XP zijn niet gebruikt.

De rondes gebruikten de productiegame in Chromium met een telefoonviewport
van 915 × 412. Een testpiloot bediende de echte Pointer Events, joystick,
camera, actieknoppen en menu's. Rollen en enkele richtingskeuzes gebruikten
ook de bestaande toetsen. Het uitlezen van posities en een pad hielp de
testpiloot navigeren; lopen zelf verliep via de joystick. Achter muren en
bochten is eerst normaal verder gelopen voordat een doel werd aangetikt.

De spelklok liep met gecontroleerde stappen van 1/30 seconde. HP, mana,
schade, cooldowns, buit, quests en beweging zijn niet verhoogd of rechtstreeks
afgehandeld door de test. De complete level-1-beginopslag bewaarde ook de
oorspronkelijke buitseed voor de herhaling. De rondes bevatten wel verschillen
in pad, bediening, buit en incidentele gevechten; eindniveau en goud vormen
daarom geen ranglijst van de classes.

## Gevonden knelpunt

De Wachter moest de eerste eindbaas daadwerkelijk ontwijken. De Magiër en
Woudloper konden hem van afstand verslaan voordat hij een aanval inzette.
Zijn korte aanvalsbereik en late reactie op afstand maakten de aangekondigde
baasmechaniek voor deze classes vrijwel afwezig.

De gerichte wijziging geeft alleen de Doornwachter **Wortelgreep**:

- Na het aannemen van zijn hoofdquest merkt hij uitdagers tot 25 meter op,
  met een begrensde achtervolging van 30 meter. Tijdens het verzamelen van
  de kristallen blijven zijn eerdere zicht- en achtervolgingsafstand gelden.
- Op 6,5–24 meter kan hij een cirkel van 2,6 meter rond de gekozen plek maken.
  Er moet bij het kiezen een vrije lijn naar de speler zijn.
- De oranje markering blijft op die wereldpositie staan. Ze volgt de speler
  of camera niet. Na 1,15 seconde volgt de worteluitbarsting.
- Weglopen, rollen, Blink en de bestaande barrière blijven bruikbaar.
  De aanval gebruikt dezelfde basisschade van 30 en bestaande levelschaling,
  bescherming en schadeafhandeling als zijn slag van dichtbij.
- Een afzonderlijke cooldown van 4,5 seconde voorkomt dat snelle treffers
  steeds een nieuwe grondaanval oproepen. Pauze bevriest ook deze cooldown.
- Sterven, respawnen, herladen en van personage wisselen laten geen oude
  doelmarkering of uitgestelde aanval achter.

De cirkel, uitbarsting, geluiden en baasanimatie gebruiken bestaande effecten.
Zijn bestaande slag van dichtbij blijft beschikbaar. De algemene HP- en
schadecurves, classwapens, mana-economie, lootkansen en Wortelmoeder zijn gelijk.

## Doornwachter vóór en na

De aanvalswaarden en maximale HP vóór dit gevecht waren per class gelijk
in beide rondes. De tabel meet vanaf de eerste schadetreffer tot het einde
van het gevecht. Benaderen en de eerste laad-/vliegtijd vallen daarbuiten;
vooral bij de boog kan de eerste treffer al gevolgd worden door een pijl die
onderweg is. De tijden zijn spelkloktijden, geen frameratemeting.

| Class | HP bij start | Hoofdaanval | Tijd vóór → na | Aanvalswaarschuwingen vóór → na | Reactie na wijziging |
| --- | --- | --- | --- | --- | --- |
| Wachter | 199/199 | 52 zwaardschade | 4,17 → 4,27 s | 3 → 3 | Doorlopen bij de eerste cirkel en twee rollen |
| Magiër | 159/159 | 69 spreukschade | 2,67 → 3,83 s | 0 → 2 | Eén geslaagde Blink |
| Woudloper | 206/206 | 162 volledig geladen pijlschade | 0,43 → 2,63 s | 0 → 1 | Eén rol en opnieuw opladen |

De geslaagde ontwijkingen hielden HP-verlies in deze drie baasgevechten op nul.
Een afzonderlijke browsercontrole liet de aanval bewust raken: precies één
treffer van 30 HP, terwijl uit de vastgelegde cirkel lopen geen HP kostte.
Ook de Magiër betaalde daadwerkelijk de mana voor Blink.

## Volledige herhaling na de wijziging

| Class | Eindniveau / XP | Goud | Levensdranken gebruikt / over | Sterfgevallen | Opslaan en herladen |
| --- | --- | --- | --- | --- | --- |
| Wachter | 6 / 15 | 426 | 1 / 5 | 0 | Geslaagd |
| Magiër | 6 / 15 | 425 | 1 / 5 | 0 | Geslaagd |
| Woudloper | 5 / 275 | 410 | 0 / 6 | 0 | Geslaagd |

Er zijn tijdens de hoofdroute drie extra dranken verdiend: één bij de
wolvenopdracht en twee bij het aannemen van de Wortelgrotten. De aantallen
gebruikt zijn berekend uit deze normale voorraad. De Magiër bereikte in de
herhaling ongeveer 7 mana als laagste punt. Regeneratie, barrière en Blink
bleven bruikbaar; er waren geen afgewezen mana-uitgaven in die herhaling.

De Wortelmoeder duurde na de wijziging ongeveer 5,00 seconden voor de Wachter,
4,97 voor de Magiër en 4,43 voor de Woudloper, gemeten vanaf de eerste treffer.
Haar bestaande waarschuwingen kwamen tijdens alle drie de gevechten aan bod.
De Sporenwachter en vijanden tijdens reizen veroorzaakten eveneens werkelijke
schade. Het hoofdstuk bleef met de normale questvoorraad haalbaar.

De eerste rondes vóór de wijziging eindigden zonder sterfgevallen met
respectievelijk 6, 4 en 6 dranken. De Wachter eindigde toen op niveau 5 / 290 XP,
de Magiër op 6 / 15 en de Woudloper op 5 / 275. Een extra verdediging tegen een
teruggekeerde schemerwolf verklaart de 25 XP verschil bij de Wachter.

Bij de opslagcontrole zijn de werkelijk voltooide personagestaten in de game
geladen, via Pauze opgeslagen en vervolgens met een browserreload opnieuw
geopend. Class, questfase, kerkerfase, level, XP, goud, dranken, gekozen wapen,
staf-/boogvariant, sleutel, geopende deur, kills en uitgerust amulet bleven
behouden. De oorspronkelijke drie rondes zijn ook rechtstreeks herladen.

## Code en controles

- `js/enemy-ai.js`: questafhankelijke opmerkafstand, gekozen grondaanval en
  afzonderlijke cooldown.
- `js/game.js`: bestaande animatie, grondmarkering en schadeafhandeling op
  de vastgelegde plek.
- `js/adventure-world.js`: gerichte runtimevelden schoonmaken bij een nieuwe
  binding of herstel, en de actuele questfase aan gevechtsdetectie doorgeven.
- `index.html`: cacheversies van deze drie gewijzigde modules.
- `tests/thorn-pulse.test.cjs`: bereik, veilige kristalfase, onafhankelijke
  cooldown, vaste doelpositie en uitsluiting van andere vijanden.
- `scripts/browser-thorn-balance.cjs`: echte input voor pauze, camera,
  weglopen, raken, herladen en annuleren bij de dood van de baas.
- `scripts/browser-start.cjs` en `.github/workflows/browser-smoke.yml`:
  de nieuwe browsercontrole in de bestaande workflow opnemen en de reeds verslagen Doornwachter in de afzonderlijke modeltests in zijn normale respawnwachttijd houden.
- Dit verslag, `docs/INTRO_CHAPTER_STATUS.md`, `docs/ENEMY_SCALING_REWARDS.md`
  en `README.md`: actuele speelteststatus en werking.

**246/246 Node-tests geslaagd**, inclusief de bestaande volledige
gameplay-integratietest. De nieuwe browsercontrole en de drie afsluitende
opslag-/herlaadcontroles slaagden zonder pagina- of consolefouten. Syntax en
`git diff --check` zijn gecontroleerd. De complete GitHub-browserworkflow
wordt opnieuw gestart bij de pull request.

```sh
node --test tests/*.cjs
python3 -m http.server 8765 --bind 127.0.0.1
# In een tweede terminal, met Playwright beschikbaar:
node scripts/browser-thorn-balance.cjs
```

Dit betreft zes gecontroleerde introductierondes en aanvullende regressies.
Chromium draaide met software-WebGL. Fysieke telefoons/tablets, Edge en Safari,
menselijke reactietijden en mobiele framerate zijn niet gemeten. Levels 7–20,
alle buitcombinaties en alle zijquests zijn niet volledig opnieuw gespeeld.
