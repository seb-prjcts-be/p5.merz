let fork;

function setup() {
  createCanvas(480, 400);
  fork = Merz.bauteil('Y', 'fork', { size: 72, weight: .4 });
}

function draw() {
  background('#1e2442');
  for (let i = 0; i < 7; i++) {
    let a = sin(frameCount / 45 + i * .45);
    Merz.stempel(fork, 32 + 58 * i, 170 + 95 * a, {
      angle: a * 25,
      color: '#f6dfaf',
      scale: .8 + .4 * a
    });
  }
}
