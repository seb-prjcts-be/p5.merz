// Real p5 pixels with local fixtures, including an archive request without an external dependency.
async function setup() {
  createCanvas(220, 160);
  pixelDensity(1);
  noLoop();
  const report = document.getElementById('result');
  const originalFetch = window.fetch;
  const check = (v, label) => {if (!v) throw Error(label);};
  const same = (v, a) => a.every((n,i)=>n===v[i]);
  try {
    const image = createGraphics(80, 60);
    image.pixelDensity(1);
    image.background(0);
    image.noStroke();image.fill(255);image.rect(40,0,40,60);
    const png = await new Promise(resolve=>image.canvas.toBlob(resolve));
    window.fetch = async (input, options) => {
      if (String(input).startsWith('https://commons.wikimedia.org/')) {
        return Response.json({query:{pages:{1:{index:1,title:'File:A.png',imageinfo:[{
          url:'https://upload.wikimedia.org/A.png',width:80,height:60,mime:'image/png',size:png.size
        }]}}}});
      }
      if (String(input)==='https://upload.wikimedia.org/A.png')return new Response(png);
      return originalFetch(input,options);
    };
    const source=await Merz.archiv('A');
    const pick=Merz.pluk(source,15,10,50,40);
    pick.duoton('#10294d','#f7edd1');
    const print=pick.bau();
    check(same(print.get(5,5),[16,41,77,255]),'ink');
    check(same(print.get(45,5),[247,237,209,255]),'paper');
    check(same(source.image.get(20,15),[0,0,0,255]),'source remains intact');
    const sheet=Merz.blatt({width:220,height:160});
    sheet.fund(pick,{x:0,y:0});
    pick.duoton('#ff0000','#00ff00');
    sheet.zeichne();
    check(same(get(10,10),[16,41,77,255]),'earlier sheet keeps its colours');
    pick.riss(.7,14);
    check(pick.stempel(60,0,{repeat:2,stepX:60})===2,'stamp count');
    check(same(get(130,20),[255,0,0,255]),'repeat and recolour');
    const oval=Merz.pluk(image,0,0,80,60,{shape:'oval'}).duoton('#0000ff','#ffeebb');
    check(oval.bau().get(0,0)[3]===0,'transparent corner');
    Merz.stempel(oval,5,75);
    check(same(get(27,105),[0,0,255,255]),'oval from graphics');
    const alternate=Merz.pluk(source,15,10,50,40).riss(.7,14).duoton('#ff0000','#00ff00');
    const a=alternate.bau(),b=pick.bau();a.loadPixels();b.loadPixels();
    check(a.pixels.every((x,i)=>x===b.pixels[i]),'tear and tone commute');
    report.textContent='PASS: archive load, crop, tones, alpha, snapshots, repeats and seeded tears.';
  } catch(e) {report.textContent='FAIL: '+e.message;} finally {window.fetch=originalFetch;}
}
