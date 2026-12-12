function setup() {
  createCanvas(480, 400);
  noLoop();
  background('#edece5');
  noStroke();
  fill('#bc4d39');
  circle(280, 172, 246);
  noFill();
  stroke('#34216b');
  strokeWeight(2);
  for (let i = 0; i < 52; i++) {
    bezier(30, 50 + i * 4, 420, 10, 70, 360, 450, 365 - i * 4);
  }
  let strip = Merz.pluk(get(), 75, 120, 310, 64);
  strip.riss(.9, 17);
  strip.stempel(100, 292, { mirror: true });
}
