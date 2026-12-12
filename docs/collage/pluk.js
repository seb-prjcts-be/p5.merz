(()=>{
'use strict';
const $=id=>document.getElementById(id);
const scan=$('scan'),sheet=$('sheet'),sc=scan.getContext('2d'),ctx=sheet.getContext('2d');
const archive=$('archive'),lib=JSON.parse($('library-data').textContent),sources=lib.sources;
// Measurements in the two contact prints, scaled to the original scans at render time.
// Source, crop, centre, width as a percentage of the sheet, rotation, ink, cut and process.
const editions=[
  ['aurore','L’Aurore','Two scans, six cuts',null],
  ['regards','Regards','Three strips from one negative',[
    [0,[57,38,311,420],390,455,84,-4,2,'tear','duo',124],
    [0,[100,85,200,200],486,412,60,0,1,'oval','duo',146],
    [0,[109,111,190,40],342,310,77,-10,0],
    [0,[109,111,190,40],405,486,77,-10,0],
    [0,[109,111,190,40],472,663,77,-10,0],
    [1,[7,117,396,28],433,862,81,0,2,'rect']]],
  ['columns','The column','Newsprint, circle, masthead',[
    [1,[10,168,325,380],335,513,81,0,2,'rect','duo',140],
    [0,[9,15,100,100],542,272,60,0,1,'oval','duo',217],
    [1,[79,19,250,42],443,505,107,-70,0],
    [1,[280,76,71,37],566,816,51,0,2,'tear','duo',154]]],
  ['profile','Profile','Two inks in half tone',[
    [0,[14,34,170,170],240,260,60,0,3,'rect','duo',154],
    [0,[88,45,239,265],414,440,92,0,0,'oval','dots',147],
    [1,[80,22,248,39],406,822,73,4,0],
    [1,[86,149,232,18],422,903,58,-4,2,'rect']]],
  ['echo','Echo','A headline repeated four times',[
    [0,[97,47,251,320],417,499,80,6,2,'tear','duo',151],
    [1,[66,78,282,34],220,169,97,-7,4],
    [1,[66,78,282,34],413,285,97,-7,4],
    [1,[66,78,282,34],595,400,97,-7,4],
    [1,[66,78,282,34],396,872,97,-7,1]]],
  ['stage','Stage left','Printing the paper in green',[
    [1,[9,168,318,389],379,472,82,-5,5,'tear','duo',164],
    [0,[8,40,110,110],252,543,72,0,5,'oval','duo',220],
    [0,[119,54,151,284],512,471,52,5,5,'tear','duo',148],
    [1,[74,23,255,37],371,819,78,-9,2]]],
  ['fragments','Interrupted','A portrait in four pieces',[
    [1,[14,177,177,303],383,496,75,3,1,'tear','duo',120],
    [0,[92,47,252,62],354,184,81,0,0],
    [0,[92,109,252,65],447,377,81,-3,2],
    [0,[92,174,252,67],353,567,81,0,0],
    [0,[92,241,252,71],447,767,81,3,2],
    [1,[83,148,228,19],352,917,54,0,1]]],
  ['margin','Margin','The small print takes the lead',[
    [0,[101,47,204,290],335,460,79,0,1,'rect','duo',176],
    [1,[75,175,126,356],630,523,35,3,2,'tear','duo',124],
    [1,[66,76,284,39],235,375,70,-90,2],
    [0,[134,104,161,53],349,850,72,-6,3]]],
  ['cinq','Cinq centimes','A price, a face, a signature',[
    [1,[4,25,403,34],362,161,116,8,2],
    [0,[115,65,161,161],413,509,92,0,3,'oval','duo',135],
    [1,[168,7,82,12],461,699,87,-8,2,'rect'],
    [1,[95,146,222,21],363,929,62,0,2]]]
];
function loadEdition(name){
  const entry=editions.find(item=>item[0]===name);
  if(!entry||!entry[3])return false;
  stack=entry[3].map(([src,[x,y,w,h],...rest])=>{
    const height=src?573:546;
    return create(src,[x/412,y/height,w/412,h/height],...rest);
  });
  active=stack.at(-1).id;
  return true;
}

const W=800,H=1000,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),clone=o=>JSON.parse(JSON.stringify(o));
const pal=[['#10294d','#f7edd1','Prussian blue'],['#bb2d18','#fbefd7','Vermilion'],['#1b1b19','#f9f1dc','Letterpress'],['#222038','#ffba29','Ochre'],['#492762','#fba9ad','Raspberry'],['#004d4a','#c8eed1','Sea green']];
const frames=new Map(),undos=[],pictures=[],thumbs=new Map();
let active,stack,serial=10,view={z:1,u:.5,v:.5},drag=null,mode=null,scheduled=0,toast,showFrame=0;
const current=()=>stack.find(j=>j.id===active);
const currentSource=()=>sources[current().src];
const currentImage=()=>pictures[current().src];
const pic=(w,h)=>{const a=document.createElement('canvas');a.width=Math.max(1,Math.round(w));a.height=Math.max(1,Math.round(h));return a};
function notify(s){clearTimeout(toast);$('note').textContent=s;$('note').hidden=false;toast=setTimeout(()=>$('note').hidden=true,4200)}
function create(src,box,x,y,width,angle,k,cut='tear',printing='duo',contrast=115){
  return {id:serial++,src,box:[...box],x,y,width,angle,dark:pal[k][0],light:pal[k][1],cut,mode:printing,contrast};
}
function demo(){
  const news=(x,y,w,h)=>[x/412,y/573,w/412,h/573];
  stack=[
    create(1,news(73,175,126,356),198,550,44,7,2,'tear','duo',125),
    create(0,[.01,.07,.217,.167],578,223,53,0,1,'oval','duo',176),
    create(1,news(8,118,397,27),417,884,92,-5,2,'rect','duo',132),
    create(0,sources[0].crop,455,491,70,-7,0,'tear','duo',134),
    create(1,news(82,21,245,40),340,127,74,-5,2,'tear','duo',132),
    create(1,news(62,76,290,38),378,772,84,8,1,'tear','duo',137)
  ];
  active=stack[3].id;
}
function remember(){
  const state=JSON.stringify({stack,active});
  if(undos.at(-1)!==state)undos.push(state);
  if(undos.length>45)undos.shift();
  $('undo').disabled=!undos.length;
}
function restore(){
  if(!undos.length)return;
  const last=JSON.parse(undos.pop());stack=last.stack;active=last.active;
  frames.clear();focusOn(true);$('undo').disabled=!undos.length;
}
function loadImage(data){
  return new Promise((ok,fail)=>{
    const img=new Image();img.onload=()=>ok(img);img.onerror=()=>fail(new Error('The file could not be opened as an image.'));img.src=data;
  });
}
function crop(j){
  const im=pictures[j.src],[a,b,w,h]=j.box,x=clamp(Math.round(a*im.width),0,im.width-1),y=clamp(Math.round(b*im.height),0,im.height-1);
  return [x,y,clamp(Math.round(w*im.width),1,im.width-x),clamp(Math.round(h*im.height),1,im.height-y)];
}
function bounds(j){
  const [, ,w,h]=crop(j),bw=j.width*8;
  return [bw,bw*h/w];
}
// Canvas surface for the two p5.Image operations used by fragment.bau().
const outputSurface={
  createImage(w,h){
    const canvas=pic(w,h),ctx=canvas.getContext('2d',{willReadFrequently:true}),buffer=ctx.createImageData(w,h);
    return {canvas,pixels:buffer.data,loadPixels(){},updatePixels(){ctx.putImageData(buffer,0,0)}};
  }
};
function asSource(image){
  return {width:image.width,height:image.height,get:()=>({canvas:image,width:image.width,height:image.height})};
}
function print(j,target){
  const [x,y,w,h]=crop(j),image=pictures[j.src],k=Math.min(1,target/Math.max(w,h));
  const shape=j.cut==='oval'?'oval':'rect';
  let piece;
  if(k<1){
    const small=pic(w*k,h*k),brush=small.getContext('2d');brush.imageSmoothingQuality='high';
    brush.drawImage(image,x,y,w,h,0,0,small.width,small.height);
    piece=Merz.pluk(asSource(small),0,0,small.width,small.height,{shape});
  }else piece=Merz.pluk(asSource(image),x,y,w,h,{shape});
  if(j.cut==='tear')piece.riss(.95*k,1931+j.id);
  if(j.mode==='duo')piece.duoton(j.dark,j.light,{contrast:j.contrast/100});
  const a=piece.bau(outputSurface).canvas;
  finishInk(a, j.mode, j.contrast, j.dark, j.light);
  return a;
}
function finishInk(canvas, mode, contrast, shadow, highlight) {
  if (mode === 'duo' || (mode === 'raw' && contrast === 100)) return;
  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  const ctx = canvas.getContext('2d');
  const {width, height} = canvas;
  const buffer = ctx.getImageData(0,0,width,height);
  const pixels = buffer.data;
  const dark = rgb(shadow), light = rgb(highlight);
  const gain = contrast / 100;
  const pitch = Math.max(3, Math.max(width,height) / 83);
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i+3]) continue;
    if (mode === 'raw') {
      for (let c = 0; c < 3; c++) pixels[i+c] = (pixels[i+c]-128) * gain + 128;
      continue;
    }
    const grey = (54 * pixels[i] + 183 * pixels[i+1] + 19 * pixels[i+2]) / 256;
    const value = Math.max(0, Math.min(255, (grey-128) * gain + 128));
    const u = (i/4 % width) / pitch, v = Math.floor(i/4/width) / pitch;
    const s = u * .94 + v * .342, t = -u * .342 + v * .94;
    const r = (s-Math.round(s))**2 + (t-Math.round(t))**2;
    const tone = (value/255 + r*2.35 - 1) * Math.min(12,pitch) * 255 + 127;
    const mix = Math.round(Math.max(0, Math.min(255, tone))) / 255;
    for (let c = 0; c < 3; c++) pixels[i+c] = dark[c] + (light[c]-dark[c]) * mix;
  }
  ctx.putImageData(buffer,0,0);
}
function raster(j,preview=false){
  const max=preview?690:1900;
  const key=[j.src,...j.box,j.mode,j.cut,j.contrast,j.dark,j.light,max].join(',');
  if(frames.get(j.id)?.key!==key)frames.set(j.id,{key,img:print(j,max)});
  return frames.get(j.id).img;
}
function paint(preview=false){
  ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#efe9d8';ctx.fillRect(0,0,W,H);
  for(const j of stack){
    const img=raster(j,preview&&j.id===active),[w,h]=bounds(j);
    ctx.save();ctx.translate(j.x,j.y);ctx.rotate(j.angle*Math.PI/180);
    ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
    const thumb=thumbs.get(j.id);
    if(thumb&&thumb.last!==img){
      const t=thumb.getContext('2d'),r=Math.min(74/img.width,76/img.height);
      t.clearRect(0,0,76,78);t.drawImage(img,(76-img.width*r)/2,(78-img.height*r)/2,img.width*r,img.height*r);thumb.last=img;
    }
  }
  const [x,y,w,h]=crop(current());
  $('dimensions').textContent=w+' × '+h+' px in source';
}
function drawSoon(){
  if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;drawScan();paint(true)});
}
function finish(){
  if(scheduled){cancelAnimationFrame(scheduled);scheduled=0}
  drawScan();paint();
}
function resetZoom(){view={z:1,u:.5,v:.5}}
function layout(){
  const img=currentImage(),w=scan.clientWidth,h=scan.clientHeight;
  const k=Math.min((w-26)/img.width,(h-26)/img.height)*view.z,iw=img.width*k,ih=img.height*k;
  view.u=iw<=w?.5:clamp(view.u,w/(2*iw),1-w/(2*iw));
  view.v=ih<=h?.5:clamp(view.v,h/(2*ih),1-h/(2*ih));
  return {w,h,x:w/2-iw*view.u,y:h/2-ih*view.v,iw,ih};
}
function drawScan(){
  const {w,h,x,y,iw,ih}=layout(),d=Math.min(2,devicePixelRatio||1);
  if(scan.width!==Math.round(w*d)||scan.height!==Math.round(h*d)){scan.width=Math.round(w*d);scan.height=Math.round(h*d)}
  sc.setTransform(d,0,0,d,0,0);sc.clearRect(0,0,w,h);
  sc.drawImage(currentImage(),x,y,iw,ih);
  const [a,b,u,v]=current().box,L=x+a*iw,T=y+b*ih,U=u*iw,V=v*ih;
  sc.beginPath();sc.rect(x,y,iw,ih);
  if(current().cut==='oval'){sc.moveTo(L+U,T+V/2);sc.ellipse(L+U/2,T+V/2,U/2,V/2,0,0,2*Math.PI)}
  else sc.rect(L,T,U,V);
  sc.fillStyle='rgba(12,13,16,.39)';sc.fill('evenodd');
  sc.strokeStyle='#ff4a19';sc.lineWidth=2;sc.strokeRect(L,T,U,V);
  for(const m of [L,L+U])for(const n of [T,T+V]){
    sc.fillStyle='#fffef6';sc.fillRect(m-4,n-4,8,8);sc.strokeRect(m-4,n-4,8,8);
  }
  $('fit').textContent=Math.round(view.z*100)+'%';$('zoomout').disabled=view.z<=1;$('zoomin').disabled=view.z>=12;
}
function zoom(f,px,py){
  const l=layout(),[a,b,u,v]=current().box;
  const q=px===undefined?a+u/2:(px-l.x)/l.iw,r=py===undefined?b+v/2:(py-l.y)/l.ih;
  const next=clamp(view.z*f,1,12),ratio=next/view.z;
  view.u=q-((px??l.w/2)-l.w/2)/(l.iw*ratio);view.v=r-((py??l.h/2)-l.h/2)/(l.ih*ratio);view.z=next;drawScan();
}
function resize(){
  const r=$('sheetBox').getBoundingClientRect(),width=Math.min(r.width-28,(r.height-28)*.8);
  sheet.style.width=width+'px';sheet.style.height=width*1.25+'px';drawScan();
}
function strip(){
  $('strip').replaceChildren();thumbs.clear();
  stack.forEach((j,i)=>{
    const b=document.createElement('button'),c=pic(76,78);b.append(c);thumbs.set(j.id,c);
    b.title='Layer '+(i+1)+' · '+sources[j.src].name;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',j.id===active);
    b.onclick=()=>{active=j.id;focusOn(true,true)};$('strip').append(b);
  });
}
function indicate(){
  const j=current(),pos=stack.indexOf(j);
  $('sources').value=String(j.src);const s=sources[j.src];
  $('credit').textContent=s.by;$('credit').title=s.by+' · '+s.rights;
  $('origin').hidden=!s.url;if(s.url)$('origin').href=s.url;
  for(const id of ['cut','mode'])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===j[id]);
  $('inks').hidden=j.mode==='raw';
  for(const name of ['dark','light','contrast','angle','width'])$(name).value=j[name];
  $('angleVal').value=j.angle+'°';$('widthVal').value=j.width+'%';$('contrastVal').value=j.contrast+'%';
  for(const [k,b] of [...$('palette').children].entries())b.setAttribute('aria-pressed',j.dark===pal[k][0]&&j.light===pal[k][1]);
  $('front').disabled=pos===stack.length-1;$('back').disabled=pos===0;$('delete').disabled=stack.length===1;
  $('solo').hidden=stack.length===1;
}
function focusOn(reset=false,outline=false){
  if(reset)resetZoom();
  strip();indicate();finish();
  const stripEl=$('strip'),b=stripEl.querySelector('[aria-pressed=true]');
  stripEl.scrollLeft+=b.getBoundingClientRect().left-stripEl.getBoundingClientRect().left-stripEl.clientWidth/2+25;
  if(outline){
    const j=current(),[w,h]=bounds(j),el=document.createElement('div'),r=sheet.clientWidth/W;
    const parent=$('sheetBox');parent.querySelector('.outline')?.remove();
    el.className='outline';el.style.cssText='position:absolute;pointer-events:none;border:1.6px dashed #e53716;box-shadow:0 0 0 1px #fffd;left:'+(sheet.offsetLeft+(j.x-w/2)*r)+'px;top:'+(sheet.offsetTop+(j.y-h/2)*r)+'px;width:'+w*r+'px;height:'+h*r+'px;transform:rotate('+j.angle+'deg)';
    parent.append(el);clearTimeout(showFrame);showFrame=setTimeout(()=>el.remove(),980);
  }
}
function edit(values){remember();Object.assign(current(),values);indicate();finish()}
function addLayer(src){
  if(stack.length>=32){notify('Your sheet has 32 cuts. Save it or remove a layer.');return}
  remember();const j=create(src,sources[src].crop,400,485,53,-3,2,'tear','raw',100);
  if(bounds(j)[1]>850)j.width=Math.max(3,Math.round(j.width*800/bounds(j)[1]));
  stack.push(j);active=j.id;focusOn(true,true);
}
function deleteLayer(){
  if(stack.length===1)return;
  remember();const i=stack.indexOf(current());frames.delete(active);stack.splice(i,1);active=stack[Math.min(i,stack.length-1)].id;focusOn(true,true);
}
function order(step){
  const a=stack.indexOf(current()),b=a+step;if(!stack[b])return;
  remember();[stack[a],stack[b]]=[stack[b],stack[a]];focusOn(false,true);
}
function pos(e,can){
  const r=can.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];
}
function part(x,y){
  const l=layout(),[a,b,u,v]=current().box,px=(x-l.x)/l.iw,py=(y-l.y)/l.ih;
  for(const i of [0,1])for(const k of [0,1])if(Math.abs((a+u*i-px)*l.iw)<10&&Math.abs((b+v*k-py)*l.ih)<10)return {action:'resize',ox:a+(1-i)*u,oy:b+(1-k)*v,cur:i===k?'nwse-resize':'nesw-resize'};
  if(px>=a&&px<=a+u&&py>=b&&py<=b+v)return {action:'move',cur:'move'};
  return {action:'draw',cur:'crosshair'};
}
function onScanDown(e){
  if(drag||e.button>1)return;
  const [x,y]=pos(e,scan),l=layout();
  const pan=e.shiftKey||e.button===1;
  if(!pan&&(x<l.x||x>l.x+l.iw||y<l.y||y>l.y+l.ih))return;
  const target=pan?{action:'pan'}:part(x,y);
  drag={...target,el:scan,id:e.pointerId,x,y,l,box:current().box.slice(),u:view.u,v:view.v};
  scan.setPointerCapture(e.pointerId);e.preventDefault();scan.focus({preventScroll:true});
}
function onScanMove(e){
  const [x,y]=pos(e,scan);
  if(!drag){scan.style.cursor=e.shiftKey?'grab':part(x,y).cur;return}
  if(drag.el!==scan||drag.id!==e.pointerId)return;
  const d=drag,l=d.l,dx=(x-d.x)/l.iw,dy=(y-d.y)/l.ih;
  if(d.action==='pan'){view.u=d.u-dx;view.v=d.v-dy;drawScan();return}
  if(!d.changed&&Math.hypot(x-d.x,y-d.y)<3)return;
  const [a,b,u,v]=d.box,j=current();
  let box;
  if(d.action==='move')box=[clamp(a+dx,0,1-u),clamp(b+dy,0,1-v),u,v];
  else{
    const ox=d.ox??(d.x-l.x)/l.iw,oy=d.oy??(d.y-l.y)/l.ih,px=clamp((x-l.x)/l.iw,0,1),py=clamp((y-l.y)/l.ih,0,1);
    if(Math.abs(px-ox)*l.iw<5||Math.abs(py-oy)*l.ih<5)return;
    box=[Math.min(px,ox),Math.min(py,oy),Math.abs(px-ox),Math.abs(py-oy)];
  }
  if(!d.changed){d.changed=true;remember()}
  j.box=box;drawSoon();
}
function atPoint(x,y){
  for(const j of stack.slice().reverse()){
    const t=-j.angle*Math.PI/180,[w,h]=bounds(j),dx=x-j.x,dy=y-j.y,u=(dx*Math.cos(t)-dy*Math.sin(t))/w+.5,v=(dx*Math.sin(t)+dy*Math.cos(t))/h+.5;
    if(u<0||u>=1||v<0||v>=1)continue;
    const img=frames.get(j.id).img;
    if(img.getContext('2d').getImageData(Math.floor(u*img.width),Math.floor(v*img.height),1,1).data[3]>15)return j;
  }
}
function onSheetDown(e){
  if(drag||e.button!==0)return;
  const [x,y]=pos(e,sheet),s=W/sheet.clientWidth,j=atPoint(x*s,y*s);
  if(!j)return;
  sheet.focus({preventScroll:true});e.preventDefault();
  if(active!==j.id){active=j.id;focusOn(true,true)}
  drag={el:sheet,id:e.pointerId,x,y,ox:j.x,oy:j.y,s};sheet.setPointerCapture(e.pointerId);
}
function onSheetMove(e){
  if(!drag||drag.el!==sheet||drag.id!==e.pointerId)return;
  const [x,y]=pos(e,sheet),d=drag,j=current();
  if(!d.changed){if(Math.hypot(x-d.x,y-d.y)<2)return;remember();d.changed=true;$('sheetBox').querySelector('.outline')?.remove()}
  j.x=clamp(Math.round(d.ox+(x-d.x)*d.s),0,W);j.y=clamp(Math.round(d.oy+(y-d.y)*d.s),0,H);paint();
}
function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  if(drag.action==='draw'&&drag.changed){
    const j=current(),h=bounds(j)[1];if(h>940)j.width=Math.max(3,Math.round(j.width*850/h));indicate();
  }
  drag=null;finish();
}
const template='<!doctype html>'+document.documentElement.outerHTML;
function dataFor(blob){
  return new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=bad;reader.readAsDataURL(blob)});
}
function setSources(){
  $('sources').replaceChildren();sources.forEach((s,i)=>$('sources').add(new Option(s.name,String(i))));
}
async function addScan(blob,s){
  if(blob.size>42000000||!/^image\/(jpeg|webp|png|avif)$/i.test(blob.type))throw new Error('Choose a JPG, PNG, WebP or AVIF up to 42 MB.');
  const tmp=URL.createObjectURL(blob);
  let img;
  try{img=await loadImage(tmp)}finally{URL.revokeObjectURL(tmp)}
  const k=Math.min(1,3700/Math.max(img.width,img.height)),target=pic(k*img.width,k*img.height);
  if(target.width<15||target.height<15)throw new Error('This image is too small to cut.');
  if(k<1){
    const c=target.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(img,0,0,target.width,target.height);
    s.data=target.toDataURL('image/webp',.94);
  }else s.data=await dataFor(blob);
  s.crop=[.12,.15,.76,.66];const im=await loadImage(s.data);
  sources.push(s);pictures.push(im);setSources();archive.close();addLayer(sources.length-1);
}
function tile(name,hint,thumb,action){
  const b=document.createElement('button'),img=new Image(),label=document.createElement('span'),credit=document.createElement('small');
  b.className='hit';img.src=thumb;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';
  label.textContent=name;credit.textContent=hint;b.title=name+' · '+hint;b.append(img,label,credit);b.onclick=action;return b;
}
function openArchive(){
  $('local').replaceChildren(...sources.map((s,i)=>tile(s.name,s.by,s.data,()=>{archive.close();addLayer(i)})));
  $('message').textContent='';archive.showModal();$('query').focus();
}
function webURL(s){
  const u=new URL(s);
  if(u.protocol!=='https:'||u.username||u.password)throw new Error('Use a public HTTPS image URL.');
  return u.href;
}
const message=s=>$('message').textContent=s;
let fetching=false;
async function online(urls,meta){
  if(fetching)return;
  fetching=true;message('Loading the scan…');
  try{
    for(const u of urls){
      try{
        const r=await fetch(webURL(u),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
        if(!r.ok||Number(r.headers.get('content-length'))>42000000)continue;
        const blob=await r.blob();if(!archive.open)return;
        await addScan(blob,meta);message('');return;
      }catch{}
    }
    message('The server did not share this scan. Try a different image or use a local file.');
  }finally{fetching=false}
}
function result(page){
  const item=page.imageinfo[0],name=page.title.replace(/^File:/,''),rights=item.extmetadata?.LicenseShortName?.value||'Check the source';
  return tile(name,rights,item.thumburl||item.url,async()=>{
    if(fetching)return;
    fetching=true;message('Loading the scan…');
    try{
      let blob;
      const source=await Merz.archiv(page.title,{signal:AbortSignal.timeout(25000)},{
        async loadImage(objectURL){
          blob=await (await fetch(objectURL)).blob();
          return asSource(await loadImage(objectURL));
        }
      });
      if(!archive.open)return;
      const {artist,license,page:ref,title}=source.credit;
      await addScan(blob,{name:title.replace(/^File:/,''),by:[artist,'Wikimedia Commons',license].filter(Boolean).join(' · '),url:webURL(ref),rights:license||rights});
      message('');
    }catch{message('Could not load this scan. Try another result or use your own file.')}
    finally{fetching=false}
  });
}
async function search(e){
  e.preventDefault();if(fetching)return;
  const q=$('query').value.trim();if(!q)return;
  $('results').replaceChildren();
  if(/^https?:/i.test(q)){
    try{const u=webURL(q);await online([u],{name:new URL(u).pathname.split('/').pop()||'Online image',by:new URL(u).hostname,url:u,rights:'Check the source'})}
    catch(err){message(err.message)}return;
  }
  message('Searching Commons…');fetching=true;
  try{
    const params=new URLSearchParams({action:'query',generator:'search',gsrnamespace:'6',gsrlimit:'12',gsrsearch:q+' filetype:bitmap',prop:'imageinfo',iiprop:'url|size|extmetadata|mime',iiextmetadatafilter:'LicenseShortName',iiurlwidth:'250',format:'json',origin:'*'});
    const r=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{credentials:'omit',signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error();
    const data=await r.json();if(data.error)throw Error();
    const pages=Object.values(data.query?.pages||{}).filter(p=>/^image\/(jpeg|png|webp|avif)$/i.test(p.imageinfo?.[0]?.mime||'')).sort((a,b)=>a.index-b.index);
    $('results').replaceChildren(...pages.map(result));
    message(pages.length?'Choose a scan. The licence appears below each result.':'No suitable images found. Try another search.');
  }catch{message('Commons could not be reached. Choose a scan on your desk or use a local file.')}
  finally{fetching=false}
}
function record(){
  return {tool:'Pluk · p5.merz '+Merz.version,size:[1600,2000],paper:'#efe9d8',units:'Crop in working image pixels. Centre in sheet pixels. Rotation in degrees.',
    layers:stack.map((j,i)=>{
      const {name,by,url,rights}=sources[j.src],im=pictures[j.src];
      return {layer:i+1,source:{title:name,credit:by,link:url,licence:rights,scan:[im.width,im.height]},crop:crop(j),relative:j.box,edge:j.cut,seed:1931+j.id,print:j.mode,dark:j.dark,light:j.light,contrast:j.contrast,x:j.x*2,y:j.y*2,width:j.width*16,angle:j.angle};
    })};
}
async function download(blob,name){
  if($('choose').checked&&typeof window.showSaveFilePicker==='function'){
    try{
      const handle=await window.showSaveFilePicker({suggestedName:name});
      const writer=await handle.createWritable();await writer.write(blob);await writer.close();
      notify('Saved as '+handle.name);return;
    }catch(error){
      if(error.name==='AbortError')return;
      notify('Could not write there. Trying a standard download.');
    }
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function saveText(text,name,mime){download(new Blob([text],{type:mime+';charset=utf-8'}),name)}
function savePNG(canvas,name){canvas.toBlob(b=>{if(b)download(b,name);else notify('Could not create the PNG.')},'image/png')}
function saveSketch(){
  const layers=record().layers.map((entry,i)=>({...entry,height:bounds(stack[i])[1]*2}));
  const images=stack.map(j=>raster(j).toDataURL('image/png'));
  const code=[
    '// Pluk · p5.js 2.x · Replace sketch.js with this file.',
    '// The cuts are embedded. Adjust x, y, width and angle for each layer.',
    'const layers = '+JSON.stringify(layers,null,2)+';',
    'let prints;',
    'async function setup() {',
    '  pixelDensity(1);',
    '  createCanvas(1600, 2000);',
    '  imageMode(CENTER);',
    '  prints = await Promise.all(images.map(src => loadImage(src)));',
    '  noLoop();',
    '}',
    'function draw() {',
    '  background("#efe9d8");',
    '  if (!prints) return;',
    '  layers.forEach((layer, i) => {',
    '    push();',
    '    translate(layer.x, layer.y);',
    '    rotate(radians(layer.angle));',
    '    image(prints[i], 0, 0, layer.width, layer.height);',
    '    pop();',
    '  });',
    '}',
    '// Printed cuts with transparent edges.',
    'const images = '+JSON.stringify(images,null,1)+';'
  ].join(String.fromCharCode(10));
  saveText(code,'sketch.js','text/javascript');
}
// This function also goes into the p5 sketch. Its arguments are the values
// a maker can change in sketch.js.
function makePrint(photo, layer) {
  let [x, y, w, h] = layer.crop;
  let shape = layer.edge === 'oval' ? 'oval' : 'rect';
  let scale = Math.min(1, 1900 / Math.max(w, h));
  if (scale < 1) {
    photo = photo.get(x, y, w, h);
    photo.resize(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)));
    x = y = 0;
    w = photo.width;
    h = photo.height;
  }
  let piece = Merz.pluk(photo, x, y, w, h, { shape });
  if (layer.edge === 'tear') piece.riss(.95 * scale, layer.seed);
  if (layer.print === 'duo') {
    piece.duoton(layer.dark, layer.light, { contrast: layer.contrast / 100 });
  }
  let cut = piece.bau();
  finishInk(cut.canvas, layer.print, layer.contrast, layer.dark, layer.light);
  return cut;
}

async function saveEditableSketch() {
  // A scan can supply several cuts. Keep one copy, and leave unused scans out.
  const used = [...new Set(stack.map(item => item.src))];
  const layers = record().layers.map((layer, i) => ({
    source: used.indexOf(stack[i].src),
    crop: layer.crop,
    edge: layer.edge, seed: layer.seed, print: layer.print,
    dark: layer.dark, light: layer.light, contrast: layer.contrast,
    x: layer.x, y: layer.y, width: layer.width, angle: layer.angle
  }));
  const scans = used.map(index => sources[index]);
  const credits = scans.map(({ name, by, url, rights }) => ({ name, by, url, rights }));
  try {
    const images = await Promise.all(scans.map(async scan => {
      if (scan.data.startsWith('data:')) return scan.data;
      const response = await fetch(scan.data);
      if (!response.ok) throw new Error('Missing scan');
      return dataFor(await response.blob());
    }));
    const code = `// Pluk · p5.js 2.x and p5.merz
// Each crop starts at the top left of the scan, in pixels.
// The x and y of the print mark its centre on the sheet.
// Try 'oval' in place of 'tear', or change the dark ink.
// Edges: rect, oval, tear. Prints: duo, dots, raw.
let layers = ${JSON.stringify(layers, null, 2)};

async function setup() {
  pixelDensity(1);
  createCanvas(1600, 2000);
  noLoop();
  imageMode(CENTER);
  background('#efe9d8');
  let scans = [];
  for (let file of images) scans.push(await loadImage(file));
  for (let layer of layers) {
    let cut = makePrint(scans[layer.source], layer);
    let height = layer.width * layer.crop[3] / layer.crop[2];
    push();
    translate(layer.x, layer.y);
    rotate(radians(layer.angle));
    image(cut, 0, 0, layer.width, height);
    pop();
  }
}

${makePrint.toString()}

${finishInk.toString()}

// Each source number refers to the same entry in both lists.
let credits = ${JSON.stringify(credits, null, 2).replaceAll('<', '\\u003c')};
let images = ${JSON.stringify(images, null, 2)};
`;
    saveText(MerzEditor.standalone(code), 'sketch.js', 'text/javascript');
  } catch {
    notify('Could not include the scans. Check your connection and try again.');
  }
}

async function saveProject(){
  if(!$('desk-js').src){saveDocument(template,sources);return}
  try{
    const local=async url=>{
      const request=await fetch(url,{credentials:'omit'});
      if(!request.ok)throw Error('Missing local asset');
      return request;
    };
    const copies=await Promise.all(sources.map(async s=>s.data.startsWith('data:')?s:
      {...s,data:await dataFor(await (await local(s.data)).blob())}));
    const doc=new DOMParser().parseFromString(template,'text/html');
    doc.querySelectorAll('[data-online]').forEach(n=>n.remove());
    for(const id of ['desk-css','merz-lib','editor-js','desk-js']){
      const node=doc.getElementById(id);
      const inline=doc.createElement(id==='desk-css'?'style':'script');
      inline.id=id;
      inline.textContent=await (await local(node.href||node.src)).text();
      node.replaceWith(inline);
    }
    saveDocument('<!doctype html>'+doc.documentElement.outerHTML,copies);
  }catch{notify('Could not package this workspace. Check your connection and try again.')}
}
function saveDocument(template,sources){
  const json=JSON.stringify({sources,stack,active,serial}).replaceAll('<','\\u003c');
  const start=template.indexOf('>',template.indexOf('<script id="library-data"'))+1;
  const end=template.indexOf('<'+'/script>',start);
  saveText(template.slice(0,start)+json+template.slice(end),'Pluk-workspace.html','text/html');
}
function bind(){
  $('location').hidden=typeof window.showSaveFilePicker!=='function';
  $('solo').onclick=()=>{
    const piece=current();remember();stack=[piece];frames.clear();piece.x=W/2;piece.y=H/2;
    focusOn();notify('One cut left. Use Undo to restore the other layers.');
  };
  $('browse').onclick=openArchive;$('lookup').onsubmit=search;
  $('import').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{await addScan(file,{name:file.name,by:'Local file',url:null,rights:'Local source'})}catch(err){notify(err.message)}
    e.target.value='';
  };
  $('sources').onchange=e=>{const src=Number(e.target.value);remember();const j=current();j.src=src;j.box=sources[src].crop.slice();focusOn(true)};
  $('new').onclick=()=>addLayer(current().src);
  $('front').onclick=()=>order(1);$('back').onclick=()=>order(-1);$('delete').onclick=deleteLayer;$('undo').onclick=restore;$('undo').disabled=true;
  $('zoomin').onclick=()=>zoom(1.55);$('zoomout').onclick=()=>zoom(1/1.55);$('fit').onclick=()=>{resetZoom();drawScan()};
  scan.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?.8:1.25,...pos(e,scan))},{passive:false});
  scan.onpointerdown=onScanDown;scan.onpointermove=onScanMove;sheet.onpointerdown=onSheetDown;sheet.onpointermove=onSheetMove;
  for(const canvas of [scan,sheet]){
    canvas.onpointerup=endDrag;canvas.onpointercancel=endDrag;canvas.onlostpointercapture=endDrag;
  }
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||drag||e.target.matches('input[type=search]'))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();restore();return}
    if(e.target!==scan&&e.target!==sheet)return;
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deleteLayer();return}
    const xy={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!xy)return;
    e.preventDefault();if(!e.repeat)remember();
    const [u,v]=xy.map(n=>n*(e.shiftKey?10:1)),j=current();
    if(e.target===sheet){j.x=clamp(j.x+u,0,W);j.y=clamp(j.y+v,0,H);paint();return}
    const [x,y,w,h]=j.box,im=currentImage();
    j.box=[clamp(x+u/im.width,0,1-w),clamp(y+v/im.height,0,1-h),w,h];finish();
  });
  for(const name of ['mode','cut'])for(const b of $(name).children)b.onclick=()=>edit({[name]:b.dataset.v});
  pal.forEach(([dark,light,name])=>{
    const b=document.createElement('button');b.style.background='linear-gradient(to right,'+dark+' 50%,'+light+' 50%)';b.title=name;b.setAttribute('aria-label',name);
    b.onclick=()=>edit({dark,light});$('palette').append(b);
  });
  $('swapInk').onclick=()=>edit({dark:current().light,light:current().dark});
  for(const name of ['dark','light','contrast','angle','width']){
    const field=$(name);
    field.oninput=()=>{
      if(mode!==name){mode=name;remember()}
      current()[name]=field.type==='color'?field.value:Number(field.value);indicate();
      if(name==='width'||name==='angle')paint();else drawSoon();
    };
    field.onchange=field.onblur=()=>{if(mode===name){mode=null;finish()}};
  }
  document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  $('save').onclick=()=>$('export').showModal();
  const close=()=>$('export').close();
  $('png').onclick=()=>{close();finish();savePNG(sheet,'Pluk.png')};
  $('record').onclick=()=>{close();saveText(JSON.stringify(record(),null,2),'Pluk-sources.json','application/json')};
  $('editable').onclick=()=>{close();saveEditableSketch()};
  $('sketch').onclick=()=>{close();saveSketch()};
  $('project').onclick=()=>{close();saveProject()};
  $('fragment').onclick=()=>savePNG(print(current(),3700),'Pluk-cut-'+(stack.indexOf(current())+1)+'.png');
  new ResizeObserver(resize).observe($('scanBox'));
}
async function init(){
  pictures.push(...await Promise.all(sources.map(s=>loadImage(s.data))));
  if(lib.stack){stack=lib.stack;serial=lib.serial;active=lib.active}
  else {
    const slug=new URLSearchParams(location.search).get('print');
    if(!loadEdition(slug))demo();
    const edition=editions.find(item=>item[0]===slug);
    if(edition)$('edition').textContent=edition[1];
  }
  bind();setSources();resize();focusOn();
}
init().catch(err=>{console.error(err);notify('Could not load the workspace. Check the image files and reload.')});
})();
