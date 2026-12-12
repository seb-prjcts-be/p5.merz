let bowl;
function setup() {
  createCanvas(480, 400, WEBGL);
  ortho();
  let part = Merz.bauteil('R', 'bowl', { size: 180, weight: 0.4 });
  bowl = Merz.modell(part, 7);
}
function draw() {
  background('#efece4');
  lights();
  noStroke();
  rotateX(0.85);
  translate(0, 0, -100);
  for (let i = 0; i < 11; i++) {
    fill(i === 5 ? '#bc4d39' : '#244f73');
    model(bowl);
    translate(0, 0, 20);
    rotateZ((mouseX - width / 2) / 900);
  }
}
