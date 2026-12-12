let strips;

function setup() {
  createCanvas(480, 400);
  let word = Merz.satz('DRUK', { size: 78 });
  strips = Merz.splitter(word, { rows: 5 });
  for (let i = 0; i < strips.length; i++) {
    strips[i] = Merz.riss(strips[i], { amount: 0.8, seed: i });
  }
}

function draw() {
  background('#efece4');
  Merz.stempel(strips, 30, 82, {
    repeat: strips.length,
    stepY: 23 + mouseY / 12,
    offsetX: mouseX / 6,
    color: ['#302151', '#b92d26']
  });
}
