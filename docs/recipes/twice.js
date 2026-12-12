// Sarah Bernhardt by Félix Nadar, about 1864.
async function setup() {
  createCanvas(480, 400);
  noLoop();
  let paper = '#f0ebdd';
  background(paper);
  let file = 'https://seb-prjcts-be.github.io/p5.merz/examples/pluk/nadar.jpg';
  let photo = await loadImage(file);
  let w = photo.width;
  let h = photo.height;
  let cut = Merz.pluk(photo, w * .27, h * .12, w * .5, h * .16);
  let scale = 394 / cut.width;
  cut.riss(.8, 19);
  cut.duoton('#10294d', paper);
  cut.stempel(32, 40, { scale });
  cut.duoton('#b72f19', paper);
  cut.stempel(54, 222, { scale, mirror: true });
}
