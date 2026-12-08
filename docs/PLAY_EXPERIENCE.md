# Speelervaring op pc en touch

Deze wijziging op `feature/quest-loot-system` bouwt voort op de bestaande Three.js-game, questnavigatie en mobiele besturing. Er zijn geen externe assets, services, buildstappen of nieuwe gevechtsregels nodig.

## Actieknoppen

Zwaard, boog, Vonkbol, classvaardigheden, barrière, Blink, levensdrank en ontwijkrol krijgen originele Canvas-pictogrammen. De bestaande zes actieknoppen kiezen hun pictogram op basis van het huidige wapen en de class. Elk pictogram wordt gecachet en alleen bij een wissel opnieuw getekend.

Een aflopende ring volgt de werkelijke cooldown. Tekst en een toegankelijke knopomschrijving verklaren herstel, een ontbrekend niveau, onvoldoende mana, rollen, lege drankvoorraad of volle gezondheid. Een boog behoudt zijn laadindicatie. Onbeschikbare acties verbruiken geen nieuwe middelen; de bestaande gameplayfuncties beslissen of een actie doorgaat.

## Gevechtsfeedback en selectie

Werkelijke treffers, gemiste slagen of uitgevlogen projectielen, projectielen tegen een obstakel, barrièreabsorptie, ontweken vijandslagen en ontvangen schade sturen een korte gekleurde melding en een wereldinslag aan. Er wordt geen succes getoond alleen omdat een knop werd ingedrukt. De bestaande schadenummers en hitreacties blijven werken. Barrièreabsorptie gevolgd door resterende schade kan beide bestaande uitkomsten opleveren.

Op pc kiest **Tab** de volgende zichtbare levende vijand binnen 32 speleenheden; **Shift+Tab** kiest terug. De canvasfocus gebruikt deze sneltoets, terwijl normale knoppen en menu's hun toetsenbordnavigatie behouden. Met **1** richt je op het gekozen doel; je moet voor een melee-aanval zelf binnen bereik lopen. De gewone linkermuisknop gebruikt de bestaande vrije muisrichting. Touch gebruikt dezelfde bestaande selectie- en automatische benaderfuncties.

Geselecteerde vijanden krijgen stabiele grondhoeken. De vijandbalk toont HP/maximale HP en afstand; een laatste afstandstreffer houdt zijn bestaande korte focus. Ongeldige, verborgen of dode doelen verliezen hun markering. NPC's en voorwerpen houden de bestaande interactiering; het gouden questdoel blijft een afzonderlijke aanwijzer. Geen van deze visuele markeringen blokkeert selectie of botsingen.

De inslagen hergebruiken acht groepen met gedeelde geometrie, of maximaal vier gelijktijdige effecten bij lage beeldkwaliteit. Ze wijzigen geen aanvalstijden, schade, zwaartekracht, vijandgedrag of camerabeweging.

## Leven in het dorp

Elin, Bram, Mira, Rowan en Lyra lopen af en toe maximaal ongeveer één eenheid van hun bekende plek vandaan. Ze gebruiken de bestaande looprig en draaien naar de looprichting. De bestaande navigatiecontrole controleert het volledige loopsegment en dezelfde vrije straal van 0,55 als de speler; een geblokkeerde stap wordt overgeslagen. De korte routes hebben een begrensd aantal kandidaten en starten geen extra A*-zoeklus.

Binnen 6,2 speleenheden van de speler stoppen ze. Praten, menu's, pauze en een ander gebied stoppen eveneens hun wandeling. Na personage- of gebiedswissels worden tijdelijke wandelingen hersteld. Tovin blijft op zijn questplek in het bos; na redden staat hij thuis en pas na inleveren bij Mira mag hij rondlopen.

Naamplaatjes, questsymbolen, minimap, interactiebereik en automatische benadering lezen de echte positie. De bestaande quest- en handelsteksten blijven beschikbaar; een aparte begroeting reageert op onder andere de herstelde ruïne, voltooide wolvenplaag, magieopleiding, Vael, Tovins redding en de Wortelgrotten. Er zijn geen nieuwe opdrachten of beloningen toegevoegd.

## Optionele introductie

Nieuwe helden krijgen **Start de uitleg** en **Later**. De vijf stappen volgen echte invoer:

1. Twee speleenheden handmatig lopen met toetsen of joystick.
2. De camera werkelijk draaien met de muis of een veeg.
3. Een levende vijand selecteren met Tab, aantikken of Doelwit.
4. Een geslaagde ontwijkrol uitvoeren.
5. Een vijand daadwerkelijk raken met het huidige wapen.

De uitleg voert geen acties uit en beloont geen XP, goud of questvoortgang. Gewone gevechten tijdens het oefenen leveren wel hun normale effecten en beloningen op. Automatisch lopen, teleports, rollen en beweging tijdens menu's tellen niet als de looples. Een stap gaat alleen vooruit na de bijbehorende gebeurtenis.

**Overslaan** blijft beschikbaar. Via **Pauze → Beeld en uitleg → Start de uitleg** begin je opnieuw met je huidige held; een bestaande automatische loopopdracht stopt daarbij. De toestand wordt in het personage opgeslagen als `onboarding`. Oude saves zonder dit veld krijgen `skipped`, zodat een bestaand avontuur direct door kan gaan.

De kaart past zich aan pc, portret en landscape aan. Op een zeer kort telefoonvenster verbergt uitsluitend tijdens de uitleg de compacte questtracker om plaats te maken; HP, mana, kompas en bediening blijven zichtbaar. Menu's houden normale touchscroll en duidelijke sluitknoppen.

## Beeldkwaliteit

Open **Beeld en uitleg** op het startscherm of vanuit pauze. De instelling wordt onder `emberwild-graphics-v1` op dit apparaat bewaard, los van helden. Bij geblokkeerde opslag blijft de keuze voor de huidige sessie bruikbaar.

| Keuze | Pixelratio maximaal: pc / telefoon / tablet | Schaduwkaart | Decoratieve deeltjes |
| --- | --- | --- | --- |
| Automatisch | 1,6 / 1,2 / 1,35 | pc 1024, touch 512 | pc 100%, touch 75% |
| Laag | 1 / 0,85 / 0,85 | uit | 40% |
| Normaal | 1,4 / 1,1 / 1,25 | 512 | 80% |
| Hoog | 2 / 1,5 / 1,6 | 1024 | 100% |

De werkelijke ratio overschrijdt de apparaatpixelratio niet. Wisselen past bestaande rendererinstellingen en decoratieve effecten aan zonder de wereld opnieuw te laden. Vijanden, questobjecten, projectielen, botsingen en schademomenten blijven gelijk. Instellingen pauzeren de speeltijd, HP/mana, respawns en NPC-wandelingen. Een hogere keuze garandeert geen framerate; snelheid hangt af van hardware en browser.

## Bestanden

| Bestand | Verantwoordelijkheid |
| --- | --- |
| `js/action-ui.js` | Canvas-pictogrammen, bestaande beschikbaarheidsregels lezen, cooldownringen en labels. |
| `js/combat-feedback.js` | Herbruikbare inslagen, echte uitkomstmeldingen en vijandmarkering. |
| `js/player-onboarding.js` | Opgeslagen lesstatus, gebeurtenissen, instructies en weergave. |
| `js/graphics-quality.js` | Apparaatvoorkeur en bestaande rendererinstellingen. |
| `js/village-life.js` | Korte veilige wandelingen en voortgangsafhankelijke begroetingen. |
| `js/game.js`, `js/core.js` | Koppeling aan echte invoer, gevechten, dialogen, instellingen, opslag en minimap. |
| `js/world.js`, `js/forest-actors.js`, `js/village-actors.js`, `js/exploration.js` | Effectbudget, bestaande loopanimaties en Tovins thuispositie. |
| `index.html`, `style.css` | Pictogrammen, responsieve uitleg, instellingen en feedback. |
| `tests/*` en `scripts/browser-polish*.cjs` | Nieuwe unit- en echte browsercontroles; bestaande integratierunner uitgebreid. |

## Tests

Alle Node-tests, inclusief de bestaande pc-gameplaytest en twintig nieuwe tests:

```sh
node --test tests/*.cjs
```

Voor browsers: installeer Playwright en Chromium, start een statische server op `127.0.0.1:8765` en voer uit:

```sh
node scripts/browser-start.cjs --polish-only
```

De volledige `node scripts/browser-start.cjs` voert deze controles mee uit, naast de bestaande pc-, quest-, loot-, navigatie- en mobiele tests. `EMBERWILD_BASE_URL` kan een andere server kiezen; `EMBERWILD_CHROMIUM_PATH` kan een bestaande Chrome/Chromium aanwijzen. GitHub Actions bewaart de screenshots.

De nieuwe Chromium-controle gebruikt pc-, telefoon- en tabletprofielen met echte WebGL, toetsenbord/muis en native CDP-touch. Hij controleert verschillende werkelijk getekende Canvas-iconen, echte cooldownringen, missers en een projectiel tegen een huis, een wandelende NPC met looprig en volgend questsymbool, reactieve begroetingen, alle kwaliteitsstanden, opslag na herladen en stilstaande gameplay in instellingen. De complete introductie wordt op pc en touch doorlopen met echte beweging, camera, selectie, rol en treffer. Aanvullende gevechten controleren een echte wolfslag tijdens de rol, schildabsorptie en schade na aflopen van het schild. Portretcontrole controleert ook te weinig mana, vergrendeld niveau, lege drank, bereikbare sluitknoppen en duimgrote knoppen.

Met geïnstalleerde WebKit en bijbehorende libraries:

```sh
node scripts/browser-polish-webkit.cjs
```

Linux WebKit met iPhone- en iPad-profielen controleert werkelijke Canvas-art, cooldowns, uitkomsten, NPC-wandeling, dialoog, touchmenu's en kwaliteitsopslag. Native taps worden gebruikt waar de publieke Playwright-API dit ondersteunt; veeg- en joystickpaden worden voor WebKit als Pointer Events aangeboden. Chromium controleert die bewegingen met native multitouch. Optioneel wijst `EMBERWILD_WEBKIT_PATH` naar een bestaande compatibele startwrapper.

**Geen fysieke Android-telefoons, iPhones, iPads of Safari op iOS zijn in deze omgeving beschikbaar.** De browserprofielen zijn geen bewijs van echte apparaatframerate, thermisch gedrag of alle browserbalk-/safe-area-varianten. Een controle op echte apparaten blijft nodig. De bestaande GitHub Pages-site volgt `main`; een featurebranch of open pull request wordt daar niet vanzelf zichtbaar.
