let fork;

function setup() {
  createCanvas(480, 400, WEBGL);
  let part = Merz.bauteil('Y', 'fork', { size: 240 });
  fork = Merz.modell(part, 48);
}

function draw() {
  background('#edece5');
  orbitControl();
  lights();
  noStroke();
  fill('#bc4d39');
  rotateX(-0.4);
  rotateY(0.5);
  model(fork);
}
