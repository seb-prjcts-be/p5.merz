let specimen, chars;
function setup() {
  chars=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'+Merz.characters.replace(/[A-Z0-9]/g,''));
  const canvas = createCanvas(900, Math.ceil(chars.length/8)*120+40);
  const holder = document.getElementById('characters');
  if (holder) canvas.parent(holder);
  noLoop();
  const count = document.getElementById('count');
  if (count) count.textContent = chars.length+' characters. Curly quotation marks are also recognised.';
  document.getElementById('weight')?.addEventListener('input',()=>{build();redraw();});
  document.getElementById('save-characters')?.addEventListener('click',()=>specimen.downloadSVG('p5.merz-characters.svg'));
  describe('All letters, numbers and punctuation in p5.merz.');
  build();
}
function build(){
  const weight = Number(document.getElementById('weight')?.value ?? 0.65);
  const output = document.getElementById('weight-value');
  if (output) output.value = weight.toFixed(2);
  specimen=Merz.create({width:900,height:Math.ceil(chars.length/8)*120+40});
  chars.forEach((char,i)=>specimen.letter(char,28+(i%8)*110,25+Math.floor(i/8)*120,{size:70,weight}));
}
function draw(){
  specimen.draw();
  // The label under each drawing is the same character from the printer's case.
  chars.forEach((char,i)=>Merz.stempel(char,28+(i%8)*110,115+Math.floor(i/8)*120,{size:14,weight:500,color:'#62625b'}));
}
