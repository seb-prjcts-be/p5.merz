const ui = id => document.getElementById(id);
let canvasElement, original, drag;
const historyStack = [];
const prints = [];

function setup() {
  pixelDensity(1);
  canvasElement = createCanvas(900, 1080).parent('frame').elt;
  noLoop();
  makePrint();
  setOriginal();
  canvasElement.addEventListener('pointerdown', startDrag);
  canvasElement.addEventListener('pointermove', showDrag);
  canvasElement.addEventListener('pointerup', endDrag);
  canvasElement.addEventListener('pointerleave', hideCut);
  canvasElement.addEventListener('pointercancel', cancelDrag);
  canvasElement.addEventListener('lostpointercapture', cancelDrag);
  ui('open').onclick = () => ui('file').click();
  ui('file').onchange = loadSource;
  ui('size').oninput = syncControls;
  ui('flip').onchange = syncControls;
  ui('reset').onclick = resetPrint;
  ui('view').onclick = () => {
    ui('snippet').textContent = sketchCode();
    ui('clipboard').textContent = 'Copy function';
    ui('code').showModal();
    ui('snippet').scrollTop = ui('snippet').scrollHeight;
  };
  ui('close').onclick = () => ui('code').close();
  ui('clipboard').onclick = async () => {
    try {
      await navigator.clipboard.writeText(ui('snippet').textContent);
      ui('clipboard').textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(ui('snippet'));
      ui('clipboard').textContent = 'Copy the selection';
    }
  };
  ui('undo').onclick = undoPrint;
  ui('save').onclick = () => { if (!drag) saveCanvas('strips', 'png'); };
  window.addEventListener('keydown', event => {
    if (ui('code').open) return;
    if (event.key === 'Escape') cancelDrag();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      undoPrint();
    }
  });
}

// The circle and Bézier lines come from experiments/merz-materials/connections.js.
function makePrint() {
  background('#edece5');
  push();
  scale(1.5);
  noStroke();
  fill('#bc4d39');
  circle(351, 256, 365);
  stroke('#34216b');
  strokeWeight(2.4);
  noFill();
  for (let i = 0; i < 72; i++) {
    bezier(40, 100 + i * 5, 590, 12 + i * 6, 12, 598 - i * 4, 560, 656 - i * 5);
  }
  pop();
}

function setOriginal() {
  original = get();
  historyStack.length = 0;
  prints.length = 0;
  ui('frame').style.setProperty('--ratio', width / height);
  ui('message').textContent = '';
  syncControls();
}

function dimensions() {
  const w = Math.max(1, Math.round(width * Number(ui('size').value) / 100));
  return { w, h: Math.max(1, Math.min(Math.round(w / 3), Math.round(height / 3))) };
}
function syncControls() {
  ui('undo').disabled = historyStack.length === 0;
  ui('reset').disabled = ui('view').disabled = prints.length === 0;
  ui('measure').value = ui('size').value + '%';
}
function sketchCode() {
  const calls = prints.map(({x,y,w,h,dx,dy,mirror}) =>
    '  stamp(' + [x,y,w,h,dx,dy].join(', ') + (mirror?', true':'') + ');');
  return `function printStrips() {
  const sx = width / ${width};
  const sy = height / ${height};

  function stamp(x, y, w, h, toX, toY, mirror = false) {
    const left = floor(x * sx);
    const top = floor(y * sy);
    const right = min(width, ceil((x + w) * sx));
    const bottom = min(height, ceil((y + h) * sy));
    let piece = Merz.pluk(get(), left, top,
      right - left, bottom - top);
    piece.riss(0.9, 17);
    piece.stempel(round(toX * sx), round(toY * sy), {
      mirror: mirror
    });
  }

  // Source x, y, width, height, print x, y, mirror
${calls.join('\n')}
}`;
}
function cursorPosition(event) {
  const rect = canvasElement.getBoundingClientRect();
  return {x: Math.round((event.clientX - rect.left) * width / rect.width),
          y: Math.round((event.clientY - rect.top) * height / rect.height)};
}
function cutAt(point) {
  const {w,h} = dimensions();
  return {x: constrain(point.x - Math.floor(w / 2), 0, width - w),
          y: constrain(point.y - Math.floor(h / 2), 0, height - h), w, h};
}
function hideCut() { ui('cut').hidden = true; }
function startDrag(event) {
  if (drag || !event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  hideCut();
  const point = cursorPosition(event);
  const {x,y,w,h} = cutAt(point);
  const base = get();
  const piece = Merz.pluk(base,x,y,w,h).riss(0.9,17);
  drag = {base, piece, point, x, y, w, h, id:event.pointerId, mirror:ui('flip').checked};
  canvasElement.setPointerCapture(event.pointerId);
  showDrag(event);
}
function showDrag(event) {
  const point = cursorPosition(event);
  if (!drag) {
    if (event.pointerType === 'touch') return;
    const {x,y,w,h} = cutAt(point);
    const cut = ui('cut');
    Object.assign(cut.style, {left:x*100/width+'%', top:y*100/height+'%',
      width:w*100/width+'%', height:h*100/height+'%'});
    cut.hidden = false;
    return;
  }
  if (event.pointerId !== drag.id) return;
  image(drag.base,0,0);
  drag.piece.stempel(drag.x + point.x - drag.point.x, drag.y + point.y - drag.point.y, {mirror:drag.mirror});
}
function endDrag(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const point = cursorPosition(event);
  if (point.x<0 || point.x>=width || point.y<0 || point.y>=height) return cancelDrag();
  if (point.x===drag.point.x && point.y===drag.point.y && !drag.mirror) return cancelDrag();
  showDrag(event);
  const {x,y,w,h,mirror} = drag;
  const dx = x + point.x - drag.point.x;
  const dy = y + point.y - drag.point.y;
  prints.push({x,y,w,h,dx,dy,mirror});
  historyStack.push(drag.base);
  if (historyStack.length > 12) historyStack.shift();
  drag = null;
  syncControls();
}
function cancelDrag() {
  if (!drag) return;
  image(drag.base,0,0);
  drag = null;
  hideCut();
}
function undoPrint() {
  cancelDrag();
  if (historyStack.length) {
    image(historyStack.pop(),0,0);
    prints.pop();
  }
  syncControls();
}
function resetPrint() {
  cancelDrag();
  historyStack.length = 0;
  prints.length = 0;
  image(original,0,0);
  syncControls();
}
async function loadSource() {
  const file = ui('file').files[0];
  if (!file) return;
  ui('open').disabled = true;
  try {
    const bitmap = await createImageBitmap(file);
    const factor = Math.min(1, 1500/Math.max(bitmap.width, bitmap.height));
    cancelDrag();
    hideCut();
    resizeCanvas(Math.max(1,Math.round(bitmap.width*factor)), Math.max(1,Math.round(bitmap.height*factor)),true);
    background('#ffffff');
    drawingContext.drawImage(bitmap,0,0,width,height);
    bitmap.close();
    setOriginal();
    ui('message').textContent = 'Working size ' + width + ' × ' + height + ' px';
  } catch {
    ui('message').textContent = 'Choose a PNG, JPG or WebP file.';
  } finally {
    ui('file').value = '';
    ui('open').disabled = false;
  }
}
