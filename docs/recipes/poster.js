function setup() {
  createCanvas(480, 400);
  background('#f7f7f2');
  Merz.satz('MERZ', 30, 38, { size: 96 });
  Merz.satz('8/9', 26, 160, { size: 158, color: '#b92d26' });
  frameRate(5);
}

function draw() {
  let x = floor(random(width - 180));
  let y = floor(random(height - 42));
  let strip = Merz.pluk(get(), x, y, 180, 42);
  strip.riss(.8, frameCount);
  strip.stempel(x + random(-60, 60), y + random(-40, 40));
  if (frameCount === 90) noLoop();
}
