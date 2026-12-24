# Ontsnap uit het Westland

Een korte 3D escape game in de browser, in de stijl van een oud olieverfschilderij van het plein in Naaldwijk. Een eerste keer duurt ruim een halfuur. Plat Westlands, 16+.

**Spelen:** https://tdbprive.github.io/EscapeTheWestland/

- Telefoon: links slepen is lopen, rechts slepen is kijken, op de rode knop tikken om iets te doen.
- Computer: WASD, muis slepen om te kijken, E om iets te doen.
- `?` laat vijf seconden je volgende stap zien. Dat kost een minuut. Je voortgang wordt in je eigen browser bewaard, ook als je halverwege weggaat.
- Je hebt 30 minuten voordat je moet werken. Smeken om extra tijd mag. De klok loopt alleen als je rondloopt of met een puzzel bezig bent, niet tijdens gesprekken en uitleg.
- Pauze: de knop rechtsboven, of Escape of P op de computer.
- Extra tijd is te vinden. Hoe, dat zoek je zelf maar uit.

## Zelf aanpassen

Er is geen bouwstap. Start een lokale server (`python3 -m http.server`) en open de pagina.

| Bestand | Wat |
| --- | --- |
| `js/story.js` | alle teksten, puzzels, volgorde en minigames |
| `js/world.js` | alle plekken |
| `js/praat.js` | gezwets: extra gesprekken die nergens toe leiden |
| `js/uitslag.js` | titels aan het eind en het plaatje om te delen |
| `js/mens.js` | mensen en aliens: uiterlijk, skelet en beweging |
| `js/kit.js` | bouwdoos: huizen, bomen, mensen, spullen |
| `js/paint.js` | verfstreken en olieverffilter |
| `js/audio.js` | muziek en gemompel, live gemaakt met Web Audio |
| `js/main.js` | besturing, camera en dialoog |

**Nieuwe versie?** Verhoog `VERSIE` bovenin `js/main.js` als je de verhaallijn verandert. Opgeslagen spellen van een oudere versie beginnen dan opnieuw. De tijdslimiet staat als `LIMIET` in `js/story.js`.

Personages zijn verzonnen. Het spel is satire en is niet verbonden aan de genoemde plekken.
[three.js](https://threejs.org) (MIT) staat in `vendor/`. Lettertypen: IM Fell DW Pica en Alegreya (SIL OFL).

## Herrie

`♪` zet alleen de muziek uit. Stemmen en omgeving blijven dan over. In het pauzescherm kan ook al het geluid uit.

## Echt weg

Er is een echte uitgang. Die haal je niet in één ronde. De Kweker geeft tips, en de helft daarvan is onzin.
