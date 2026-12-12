// A local photograph first. Click the print to try a live Commons search.
let portrait;
let fetching = false;

async function setup() {
  createCanvas(600, 760).parent('drawing');
  pixelDensity(1);
  noLoop();
  portrait = await loadImage('nadar.jpg');
}

function draw() {
  if (!portrait) return;
  background('#f2ebd6');
  noStroke();
  fill('#d63b23');
  circle(410, 188, 338);

  const w = portrait.width, h = portrait.height;
  const piece = Merz.pluk(portrait, w * .27, h * .08, w * .58, h * .50);
  piece.duoton('#10294d', '#f7edd1', { contrast: 1.35 });
  piece.riss(.85, 1864);
  piece.stempel(31, 126, { scale: 480 / piece.width, angle: -7 });

  const strip = Merz.pluk(portrait, w * .28, h * .205, w * .48, h * .063);
  strip.duoton('#b72f19', '#fff1d2').riss(.55);
  strip.stempel(119, 515, { scale: 456 / strip.width, angle: 6 });
  strip.stempel(75, 618, { scale: 360 / strip.width, mirror: true });
}

async function mousePressed() {
  if (fetching || mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  fetching = true;
  const info = document.getElementById('credit');
  info.textContent = 'Searching Wikimedia Commons…';
  try {
    portrait = await Merz.archiv('Nadar Sarah Bernhardt');
    const link = document.createElement('a');
    link.href = portrait.credit.page;
    link.textContent = [portrait.credit.title, portrait.credit.artist, portrait.credit.license].filter(Boolean).join(' · ');
    info.replaceChildren(link);
    redraw();
  } catch (error) {
    info.textContent = error.message + ' Click to retry.';
  } finally { fetching = false; }
}
