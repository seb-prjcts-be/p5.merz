// The front page is a p5 sketch. Cut the portrait and its reflection from one scan.
let face, eyes, type, columns;
async function setup() {
  const holder = document.getElementById('cover');
  pixelDensity(1);
  createCanvas(holder.clientWidth, holder.clientHeight).parent(holder);
  noLoop();
  const [photo, paper] = await Promise.all([
    loadImage('examples/pluk/nadar.jpg'),
    loadImage('docs/images/aurore.webp')
  ]);
  face = Merz.pluk(photo, 258, 105, 520, 605).duoton('#102e4c', '#f4ecd3', {contrast: 1.28}).riss(.79, 62);
  eyes = Merz.pluk(photo, 269, 245, 456, 84).duoton('#b02a1b', '#f8ebce', {contrast:1.55}).riss(.56, 23);
  type = Merz.pluk(paper, 156, 42, 482, 76).duoton('#17181a','#f7eed8').riss(.66, 122);
  columns = Merz.pluk(paper, 143, 342, 245, 598).duoton('#342d28','#eee1bc').riss(.76, 80);
  describe('A torn blue portrait of Sarah Bernhardt sits on a news column and a red disc. A strip of the photograph repeats her gaze.');
}

function draw() {
  background('#f0efe9');
  if (!face) return;
  const narrow = windowWidth <= 720;
  const k = narrow ? Math.min(width/640, height/710) : Math.min(width/1220, height/716, 1.42);
  translate(narrow?width*.51:width*.5+300*k, height/2);
  scale(k);
  columns.stempel(-261,-224,{angle:7,scale:.94});
  fill('#c73f28'); noStroke(); circle(126,-150,365);
  face.stempel(-200,-216,{scale:.87,angle:-7});
  type.stempel(-305,-242,{scale:.85,angle:-5});
  eyes.stempel(-141,124,{angle:8,scale:1.09});
  eyes.stempel(-90,233,{angle:-2,scale:.75,mirror:true});
  Merz.stempel(Merz.bauteil('Y','fork',{size:29,weight:.48}),-276,201,
    {color:'#20201e',repeat:4,stepX:34,stepY:-6});
}
function windowResized(){
  const el=document.getElementById('cover');
  resizeCanvas(el.clientWidth,el.clientHeight);
}
