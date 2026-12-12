# p5.merz

[Enter](https://seb-prjcts-be.github.io/p5.merz/) · [Small sketches](https://seb-prjcts-be.github.io/p5.merz/docs/recipes.html) · [Openings](https://seb-prjcts-be.github.io/p5.merz/docs/openings.html) · [Collage](https://seb-prjcts-be.github.io/p5.merz/docs/collage/) · [Manifested](https://seb-prjcts-be.github.io/p5.merz/docs/manifested/) · [System](https://seb-prjcts-be.github.io/p5.merz/docs/system.html) · [Vision](https://seb-prjcts-be.github.io/p5.merz/docs/vision.html)

`p5.merz` gives you graphic building blocks for your own p5.js sketches: a geometric alphabet drawn from paths, named letter parts you can pull apart in a loop, rectangular and oval cuts, inward-torn edges, text stamps from a small printer's case, subtle paper and ink variation, and 28 found pieces cut from scans of Kurt Schwitters' magazine *Merz* (1923–1932). The library handles the repeated mechanics; you draw, combine and place everything in ordinary p5 code. Take an R apart and keep only its bowl, tear a word into four strips, or put the M from the cover of *Merz* 8/9 (1924) next to an M of your own.

The German function names (`satz`, `bauteile`, `schnitt`, `riss`, `andruck`, `stempel`, `fundsachen`) are a nod to Schwitters' studio vocabulary, in the same spirit as `p5.gysin`. [Vision](https://seb-prjcts-be.github.io/p5.merz/docs/vision.html) tells where the affection comes from.

## Install

Open [Tear a word](https://editor.p5js.org/seb_prjcts.be/sketches/-dfW_wXo9) in the p5 Web Editor and press Play. Move the mouse across the word DRUK. The red strips move along with it. You can try all nine small sketches in the [MERZ collection](https://editor.p5js.org/seb_prjcts.be/collections/mn-WHAq6f).

If you have a p5.js 2.x sketch open already, put this line in `index.html` after p5.js and before `sketch.js`. **Copy sketch** then gives you the drawing on its own.

```html
<script src="https://seb-prjcts-be.github.io/p5.merz/p5.merz.min.js"></script>
```

Or put this line at the start of `async function setup()` in `sketch.js`. The longer [examples](https://seb-prjcts-be.github.io/p5.merz/docs/examples.html) include it when you choose **Copy and open p5 Web Editor**.

```js
await import('https://seb-prjcts-be.github.io/p5.merz/p5.merz.mjs');
```

For a local copy, load p5.js, then the library, then your sketch. Keep `assets/fonts/` next to the library file; it holds the two bundled fonts. `assets/fundsachen/` holds the found pieces, for sketches that use them.

```html
<script src="vendor/p5-2.3.4.min.js"></script>
<script src="p5.merz.js"></script>
<script src="sketch.js"></script>
```

The examples use p5.js 2.3.4. The hosted copy of p5.merz follows the site. Keep a local copy if you want to return to the same version. If the two fonts are missing, you can still draw. Text stamps fall back to a browser font. See [Instance mode and modules](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#instance-mode) for a late or module load. `p5.merz.min.js` is the built copy of `p5.merz.js`.

## Quick start

Slice a geometric word into strips, tear their edges, and stamp them alongside a repeated letter part:

```js
function setup() {
  createCanvas(600, 760);
  noLoop();
  const farbe = Merz.farbe;
  background(farbe.grau);

  const word = Merz.satz('MERZ', { size: 118, weight: 0.7 });
  const strips = Merz.splitter(word, { rows: 4 });
  for (let i = 0; i < strips.length; i++) {
    const torn = Merz.riss(strips[i], { amount: 0.35, seed: 3 + i });
    Merz.stempel(torn, 40 + i * 12, 50 + strips[i].y + i * 7, {
      color: i % 2 ? farbe.schwarz : farbe.rot
    });
  }

  const fork = Merz.bauteil('Y', 'fork', { size: 40, weight: 0.4 });
  Merz.stempel(fork, 40, 260, { repeat: 8, stepX: 44, color: farbe.blau });
}
```

Change the word, the number of strips or a seed and run again.

## Letters and parts

`Merz.satz('MERZ', { size: 100 })` returns the geometric alphabet as paths: our own drawings for 26 letters, numerals and punctuation. `Merz.bauteile('R')` returns a letter's named parts, and `Merz.bauteil('R', 'bowl')` picks one of them. Pass `x` and `y` to draw directly, pass them to `stempel()`, or draw the points yourself with `vertex()`. [Geometry](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#geometry) and [Bauteile](https://seb-prjcts-be.github.io/p5.merz/docs/bauteile.html).

## Cut your own drawing

Once you have drawn something on the canvas, `get()` gives you a copy. Take a strip out of it and turn it over.

```js
let strip = Merz.pluk(get(), 75, 120, 310, 64);
strip.riss(0.9, 17);
strip.stempel(100, 292, { mirror: true });
```

[Cut your drawing](https://seb-prjcts-be.github.io/p5.merz/docs/recipes.html#drawing) shows the whole sketch. In [Print a strip](https://seb-prjcts-be.github.io/p5.merz/docs/strips.html) you can drag strips across your own image and copy the function that makes those same cuts in another drawing.

## Cut and tear

`Merz.ausschnitt(source, x, y, width, height)` cuts a rectangle, `rundschnitt()` an oval, `schnitt()` your own convex outline, and `splitter()` a grid of pieces. `Merz.riss(piece, { amount, seed })` tears the edge inward. Sources can be images, graphics, geometry, letter parts or other fragments. `piece.bau()` returns a raster `p5.Image`. [Fragments](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#fragments).

## Stamps

`Merz.stempel(source, x, y, options)` stamps text from the printer's case: `font` is `grotesk` (Archivo, the default) or `antiqua` (Bodoni Moda), with `weight` from 100 to 900 and `stretch` from 62 to 125. Pass an array of strings for multiple lines, with `leading`, `spacing` and `align` (`left`, `center` or `right`). The same call stamps geometry, letter parts and cut fragments, repeated with `repeat`, `stepX`, `stepY` and `offsetX`. `mirror: true` turns a piece over left to right, in place; a list such as `mirror: [false, true]` turns every second copy. [Stempel](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#stempel).

## Surface

`Merz.andruck(image, { ink, paper, seed })` treats a raster layer on the CPU: ink loses a little coverage, paper gets subtle tonal clouds, fibre-like streaks and grain. Keep static surface layers in `setup()`. [Surface](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#surface).

## Pluk a photograph or newspaper

Open [Pluk](https://seb-prjcts-be.github.io/p5.merz/docs/collage/) to cut a photograph or newspaper by hand. Search Wikimedia Commons, load your own scan, or start with one of [nine editable prints](https://seb-prjcts-be.github.io/p5.merz/docs/manifested/). Print in two inks or halftone. Save the sheet as a PNG, take its layers into a p5.js sketch, or save the whole workspace as an offline HTML file.

In Pluk, choose **Save** and then **p5.merz sketch** to keep the scans you used. Move a crop a few pixels in `sketch.js` and run the sketch again. **p5.js sketch** keeps the printed cuts instead. You can move them about with p5.js alone.

The [Pluk sketch](https://seb-prjcts-be.github.io/p5.merz/examples/pluk/) starts with a portrait of Sarah Bernhardt by Félix Nadar. Click the print to try a live Wikimedia Commons search. In your own p5.js 2.x sketch you can use the same cuts with any image you loaded yourself.

```js
async function setup() {
  createCanvas(600, 760);
  noLoop();
  background('#f2ebd6');
  const source = await Merz.archiv('Gent 1900');
  const size = Math.floor(Math.min(source.width, source.height) * 0.6);
  const piece = Merz.pluk(source, 0, 0, size, size);
  piece.duoton('#10294d', '#f7edd1').riss(0.7);
  piece.stempel(40, 100, { scale: 520 / size });
  console.log(source.credit);
}
```

`Merz.archiv()` loads the first supported search result. Search order changes. Save `source.credit.title` and pass that exact `File:` title to load the same Commons entry again. For a permanent edition keep the scan itself, since files can be updated. Check the file page for credits and reuse terms. To choose a result before downloading it, use `await Merz.archiv.list('Nadar')`, then pass one of the returned entries to `Merz.archiv()`.

`Merz.pluk()` also accepts a local p5.Image or p5.Graphics. The crop uses the loaded image's coordinates. The two inks colour shadows and highlights and preserve transparency. The handle remembers edits even if you call its methods on separate lines. Each call to `piece.fragment()` gives you the current immutable cut and `piece.bau()` gives you a p5.Image. See the [archive guide](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#archiv).

## Fundsachen

`await Merz.fundsachen('001')` loads a found piece from the catalogue (28 cropped letters, numerals, words, rules and printed marks from *Merz* 2 and *Merz* 8/9) as a fragment for `stempel()` and `riss()`; `await Merz.fundsachen('001', x, y, width)` draws it straight away. Every piece has a transparent PNG download, and 17 also include an SVG silhouette. [Catalogue](https://seb-prjcts-be.github.io/p5.merz/docs/fundsachen.html).

## A letter part in 3D

In a WEBGL sketch, take the fork of a Y and give it a depth of 48.

```js
let part = Merz.bauteil('Y', 'fork', { size: 240 });
let fork = Merz.modell(part, 48);
```

Make the model once in `setup()`. In `draw()`, `model(fork)` draws the same `p5.Geometry` each time. [Turn the fork](https://seb-prjcts-be.github.io/p5.merz/docs/recipes.html#fork) or [stack eleven copies of the bowl of an R](https://seb-prjcts-be.github.io/p5.merz/docs/recipes.html#layers).

## A sheet that grows

`Merz.blatt({ seed })` keeps the pieces on a sheet with the year you added them. Place a piece with `blatt.fund(source, options)` and move on a year with `blatt.jahr()`. Cover part of the page with `blatt.ueberbauen({ deckend })`. With `blatt.zeichne({ jahr })` you can go back and see what was there before. [A sheet that grows](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#werk).

## Composition and SVG

With `Merz.create()` you can keep a letter, a line or a plane and move it later by its id. `work.fragment(piece, x, y)` adds a letter part or a cut from geometric letters. `work.exportSVG()` keeps the paths and clips them along the cut, tears included. For a photograph use `saveCanvas()`. [Composition](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#keep-a-composition).

## Colours

`Merz.farbe.grau`, `rot`, `schwarz`, `blau` and `gelb`, also available by index `0` to `4`. `Merz.settings({ rot: '#c4382d' })` returns a palette with your own six-digit hex values. [Colours](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#settings).

## Examples

- [Small sketches](https://seb-prjcts-be.github.io/p5.merz/docs/recipes.html): nine sketches of at most twenty lines each, including a [piece of an R you can save as SVG](https://seb-prjcts-be.github.io/p5.merz/docs/recipes.html#bowl).
- [Riss](https://seb-prjcts-be.github.io/p5.merz/examples/riss/): the geometric alphabet sliced into strips, torn and repeated.
- [Bauteile](https://seb-prjcts-be.github.io/p5.merz/examples/bauteile/): named letter parts set free in a p5 loop with rotation, scale and open space.
- [Fundsachen](https://seb-prjcts-be.github.io/p5.merz/examples/fundsachen/): five found pieces from the cover of *Merz* 8/9 beside a geometric M, torn, split and repeated.
- [Free composition](https://seb-prjcts-be.github.io/p5.merz/examples/free-composition/): two words from the cover of *Merz* 8/9, a blue plane and a red rule with SVG export.
- [Poster](https://seb-prjcts-be.github.io/p5.merz/examples/poster/): the cover facts of *Merz* 8/9 as a poster in geometric letters, numerals and punctuation, with SVG export.
- [Characters](https://seb-prjcts-be.github.io/p5.merz/examples/characters/): all supported characters in the geometric alphabet side by side.
- [Pluk](https://seb-prjcts-be.github.io/p5.merz/examples/pluk/): a portrait by Nadar and two impressions of the same pair of eyes.
- [Blatt](https://seb-prjcts-be.github.io/p5.merz/examples/blatt/): six years on one sheet. Use the arrow keys to go back a year.

Each page shows its code beside the drawing, with a button to copy the sketch. In [Research](https://seb-prjcts-be.github.io/p5.merz/docs/research.html#saeule) you can also turn the column in the Säule study and look under the plaster.

## Related work

[p5.gysin](https://github.com/seb-prjcts-be/p5.gysin) is the sister library: cut-up and permuted text, drawn for the pen plotter, with the same habit of naming functions after the studio. For the outlines of a real typeface in p5, `textToPoints()` in p5.js itself does that work; the geometric alphabet here is deliberately not a font but a drawing on a five-unit grid, so its parts can be taken out and used alone. The pages the found pieces come from are online in full at the [International Dada Archive](https://sdrc.lib.uiowa.edu/dada/merz/), which is the better place to look at Schwitters' typography itself.

## Public API

`Merz.ready()`, `settings()`, `satz()`, `bauteile()`, `bauteil()`, `ausschnitt()`, `rundschnitt()`, `schnitt()`, `splitter()`, `riss()`, `andruck()`, `stempel()`, `archiv()`, `archiv.list()`, `pluk()`, `fundsachen()`, `modell()`, `blatt()`, `bau()`, `schrift()`, `create()`, with `Merz.farbe`, `Merz.palette`, `Merz.characters` and `Merz.version`. The [function reference](https://seb-prjcts-be.github.io/p5.merz/docs/system.html#api-reference) lists arguments and return values.

## Test

```sh
npm ci
npm run build:min
npm test
```

`npm test` checks geometry, stable ids, SVG, cutting, surface, stamps, fonts and the catalogue for source and min-build. [tests/run-browser.html](tests/run-browser.html) runs the browser test pages, including eight examples, the Säule study and all eighteen sketches copied into an empty p5 page. After editing `assets/fundsachen/catalogue.json`, run `npm run sync:fundsachen`.

To run the examples locally, start `python3 -m http.server 3000` in the project folder and open `/docs/recipes.html` on that server.

## How this was made

Designed and directed by Sebastien Vanblaere, written with AI assistance; the responsibility is his.

## Licence and credits

The Pluk example includes a resized [portrait of Sarah Bernhardt by Félix Nadar, about 1864](https://commons.wikimedia.org/wiki/File:Sarah_Bernhardt,_par_Nadar,_1864,_sepia.jpg) from Wikimedia Commons (public domain). The studio also includes the [front page of L’Aurore, 13 January 1898](https://commons.wikimedia.org/wiki/File:J%27accuse_-_Gallica_-_page_1.jpg) from Gallica via Wikimedia Commons. Other files retrieved from Commons have their own credits and licences.

The library code is MIT. The scans and the pieces cut from them in `assets/fundsachen/` fall outside that licence; they come from *Merz* 2 and *Merz* 8/9, held by the International Dada Archive, University of Iowa Libraries, see [SOURCES.md](assets/fundsachen/SOURCES.md). The *Merz* 2 reuse record remains to be verified. The bundled p5.js 2.3.4 has its own licence.

The printer's case is bundled under the SIL Open Font License: [Archivo](assets/fonts/archivo/README.md) by Omnibus-Type and [Bodoni Moda](assets/fonts/bodoni-moda/README.md) by Owen Earl, both taken unmodified from the [Google Fonts repository](https://github.com/google/fonts). Our thanks to both designers, to the Google Fonts project, and to the International Dada Archive for keeping the scans available: [University of Iowa: Merz, 1923–1932](https://sdrc.lib.uiowa.edu/dada/merz/).
