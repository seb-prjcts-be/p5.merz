let sheet;

function setup() {
  createCanvas(480, 400);
  noLoop();
  sheet = Merz.create({ width, height });
  let bowl = Merz.bauteil('R', 'bowl', { size: 128 });
  let piece = Merz.rundschnitt(bowl, 8, 0, 115, 88);
  for (let i = 0; i < 8; i++) {
    sheet.fragment(piece, 48 + i * 36, 44 + i * 26, {
      color: i === 4 ? '#b92d26' : '#234b92',
      mirror: i % 2 === 0
    });
  }
  sheet.draw();
}

function mousePressed() {
  sheet.downloadSVG('bowl.svg');
}
