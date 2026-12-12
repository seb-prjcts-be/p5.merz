const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function check(file) {
  const calls = [];
  let pages = {}, failure = false, failDecode = false;
  const img = { width: 40, height: 30, get() { return { width: 40, height: 30 }; } };
  const w = {
    URL, URLSearchParams,
    async fetch(input, options) {
      const url = new URL(input);
      calls.push(url);
      assert.equal(options.credentials, 'omit');
      options.signal?.throwIfAborted();
      if (failure) return { ok: false, status: 503 };
      if (url.hostname === 'commons.wikimedia.org') {
        return {ok: true, json: async () => ({ query: { pages } })};
      }
      assert.equal(url.hostname, 'upload.wikimedia.org');
      return {ok:true, blob:async () => new Blob(['test'])};
    },
    async loadImage(path) {
      assert.ok(path.startsWith('blob:'));
      if (failDecode) throw Error('decode');
      return img;
    }
  };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), w);
  const M = w.Merz;
  const page = (index, size = 123) => ({
    index, title: 'File:photo ' + index + '.jpg', imageinfo:[{
      width: 40, height: 30, size, mime: 'image/jpeg',
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:photo_' + index + '.jpg',
      url:'https://upload.wikimedia.org/photo' + index + '.jpg',
      thumburl:'https://upload.wikimedia.org/thumb' + index + '.jpg',
      extmetadata: { LicenseShortName:{value:'Public domain'}, Artist:{value:'<b>Félix</b> &amp; Co.'} }
    }]
  });
  assert.equal(calls.length, 0);
  await assert.rejects(M.archiv('  '), /search term/);
  await assert.rejects(M.archiv('X', {index:-1}), /index/);
  await assert.rejects(M.archiv.list('X', {limit:26}), /limit/);
  await assert.rejects(M.archiv('X', {seed:42}), /Unknown/);
  await assert.rejects(M.archiv('File:x|y'), /title/);
  assert.equal(calls.length, 0);
  await assert.rejects(M.archiv('empty'), /No supported/);
  pages={1:page(2, 20000000), 3:page(1), 9:{title:'File:missing'}, 11:page(3)};
  pages[11].imageinfo[0].url='https://invalid.example/photo.jpg';
  const hits=await M.archiv.list('Gent & 1900');
  assert.equal(hits.length,2);
  assert.equal(calls.at(-1).searchParams.get('gsrsearch'),'Gent & 1900 filetype:bitmap');
  assert.equal(hits[0].title,'File:photo 1.jpg');
  assert.equal(hits[0].artist,'Félix & Co.');
  assert.ok(Object.isFrozen(hits[0]));
  const count = calls.length;
  const source = await M.archiv(hits[1]);
  assert.equal(calls.length, count+1);
  assert.equal(calls.at(-1).pathname,'/thumb2.jpg');
  assert.equal(source.credit,hits[1]);
  assert.equal(source.image,img);
  assert.equal((await M.archiv('Gent')).credit.title,hits[0].title);
  assert.equal((await M.archiv('Gent',{index:1})).credit.title,hits[1].title);
  await M.archiv(hits[0].title);
  assert.equal(calls.at(-2).searchParams.get('titles'),hits[0].title);
  assert.equal(calls.at(-2).searchParams.has('generator'),false);
  await assert.rejects(M.archiv('Gent',{index:3}), /No Commons result/);
  await assert.rejects(M.archiv('X',{signal:AbortSignal.abort()}),{name:'AbortError'});
  failure=true;
  await assert.rejects(M.archiv('Gent'),/503/);
  await assert.rejects(M.archiv(hits[0]),/503/);
  failure=false;failDecode=true;
  await assert.rejects(M.archiv(hits[0]),/decode/);
  const a=M.pluk(source,1,1,30,20), before=a.fragment();
  assert.equal(a.credit,source.credit);
  assert.equal(M.pluk(img,0,0,40,30).credit,null);
  assert.equal(a.duoton('#10294d','#f7edd1').riss(.7,12),a);
  assert.notDeepEqual(before.outline(),a.fragment().outline());
  assert.equal(before.outline().length,4);
  const torn=a.fragment();
  a.duoton('#ffffff','#101315');
  assert.deepEqual(a.fragment().outline(),torn.outline());
  const updated=a.fragment();
  assert.throws(()=>a.duoton('pink','#ffffff'),/colour/);
  assert.throws(()=>a.riss(1.1),/amount/);
  assert.equal(a.fragment(),updated);
  assert.equal(M.pluk(img,0,0,40,30,{shape:'oval'}).fragment().outline().length,64);
  assert.throws(()=>M.pluk(img,0,0,40,30,{shape:'circle'}),/shape/);
  assert.throws(()=>M.pluk(img,-2,0,40,30),/fit/);
  assert.throws(()=>M.pluk(img,0,1,40,30),/fit/);
  assert.throws(()=>M.pluk(hits[0],0,0,10,10),/p5.Image/);
}
(async()=>{ for(const file of ['p5.merz.js','p5.merz.min.js'])await check(file);
  console.log('Commons and Pluk checks passed for both builds.');
})().catch(err=>{console.error(err);process.exitCode=1;});
