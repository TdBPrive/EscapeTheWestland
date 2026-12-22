# Ontsnap uit het Westland

Een korte 3D escape game in de browser, in de stijl van een oud olieverfschilderij van het plein in Naaldwijk. Ongeveer tien minuten, plat Westlands, 16+.

**Spelen:** https://tdbprive.github.io/EscapeTheWestland/

- Telefoon: links slepen is lopen, rechts slepen is kijken, op de rode knop tikken om iets te doen.
- Computer: WASD, muis slepen om te kijken, E om iets te doen.
- `?` geeft een hint en wijst de weg. Je voortgang wordt in de browser bewaard.

## Zelf aanpassen

Er is geen bouwstap. Start een lokale server (`python3 -m http.server`) en open de pagina.

| Bestand | Wat |
| --- | --- |
| `js/story.js` | alle teksten, puzzels, volgorde en minigames |
| `js/world.js` | alle plekken en figuren |
| `js/paint.js` | verfstreken en olieverffilter |
| `js/audio.js` | de muziek, live gemaakt met Web Audio |
| `js/main.js` | besturing, camera en dialoog |

Personages zijn verzonnen. Het spel is satire en is niet verbonden aan de genoemde plekken.
[three.js](https://threejs.org) (MIT) staat in `vendor/`. Lettertypen: IM Fell DW Pica en Alegreya (SIL OFL).
