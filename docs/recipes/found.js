// The M on the cover of Merz 8/9, set by El Lissitzky.
async function setup() {
  createCanvas(480, 400);
  noLoop();
  background('#ecede5');
  let m = await Merz.fundsachen('016');
  Merz.stempel(m, 42, 40);
  noFill();
  stroke('#234b92');
  strokeWeight(3);
  for (let i = 0; i < 16; i++) {
    bezier(55, 60 + i * 8, 310, 30, 180, 360, 440, 210 + i * 8);
  }
  let half = Merz.ausschnitt(m, 0, 0, m.width, m.height / 2);
  Merz.stempel(half, 275, 46, { mirror: true });
}
