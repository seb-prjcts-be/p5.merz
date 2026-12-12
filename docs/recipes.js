(() => {
  const hints = {
    word: 'Move the mouse across the word, then down. Try your name in place of DRUK.',
    bowl: 'Click the drawing to keep the eight pieces as SVG. Try the whole bowl in place of the oval cut.',
    twice: "Two impressions of the same piece of Nadar’s portrait of Sarah Bernhardt. Add your own photograph to the sketch and replace the long address with the name of your file.",
    drawing: 'Move the line with get() just below circle(). The strip picks up the circle and the paper. The blue lines are still to come.',
    breath: 'The seven forks belong to a Y. Take out the + i * .45 and they all move together.',
    poster: 'Each strip comes out of the last print. After ninety impressions the drawing stops. Try ten.',
    found: 'The M comes from the cover of Merz 8/9, set by El Lissitzky. Move the first stempel() below the loop to lay the M over the lines.',
    fork: 'Drag to turn the fork of the Y. Change 48 to 4 in modell() and look at it from the side.',
    layers: 'Move the mouse across the drawing. The eleven layers line up in the middle. Try changing the depth from 7 to 20 to close the gaps.'
  };
  const links = document.querySelectorAll('.guide-toc a');
  const sketch = document.getElementById('sketch');
  const print = document.getElementById('print');
  const pause = document.getElementById('pause');
  const again = document.getElementById('again');
  let request;

  function showPrint(name, title, source) {
    const frame = document.createElement('iframe');
    frame.title = title;
    // Use the bundled portrait here. A pasted sketch needs the full image URL.
    const local = source.replace('https://seb-prjcts-be.github.io/p5.merz/examples/pluk/', '../examples/pluk/');
    const moving = name === 'poster' || name === 'breath';
    frame.srcdoc = `<!doctype html><meta charset="utf-8">
      <style>body{margin:0}canvas{display:block;width:100%!important;height:auto!important}</style>
      <script src="../vendor/p5-2.3.4.min.js"></script>
      <script src="../p5.merz.min.js?v=0.6.0"></script>
      <main></main><script>${local}</script>`;
    pause.hidden = !moving;
    again.hidden = name !== 'poster';
    pause.disabled = true;
    pause.textContent = 'Pause';
    frame.onload = () => {
      if (!moving) return;
      const p = frame.contentWindow;
      function toggle() {
        if (p.isLooping()) p.noLoop();
        else p.loop();
        pause.textContent = p.isLooping() ? 'Pause' : 'Resume';
      }
      pause.onclick = toggle;
      again.onclick = () => showPrint(name, title, source);
      function check() {
        if (!frame.isConnected) return;
        if (!p.frameCount) return requestAnimationFrame(check);
        if (pause.disabled) {
          pause.disabled = false;
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) toggle();
        }
        if (name === 'poster') {
          pause.hidden = p.frameCount >= 90;
          if (!pause.hidden) requestAnimationFrame(check);
        }
      }
      requestAnimationFrame(check);
    };
    print.replaceChildren(frame);
  }

  async function select() {
    const key = location.hash.slice(1);
    const name = Object.hasOwn(hints, key) ? key : 'word';
    let title, project;
    for (const link of links) {
      if (link.hash === '#' + name) {
        link.setAttribute('aria-current', 'true');
        title = link.textContent;
        project = link.dataset.editor;
      } else link.removeAttribute('aria-current');
    }
    request?.abort();
    request = new AbortController();
    try {
      const response = await fetch('recipes/' + name + '.js', { signal: request.signal });
      if (!response.ok) throw new Error();
      const source = await response.text();
      document.getElementById('change').textContent = hints[name];
      showPrint(name, title, source);
      const pre = document.createElement('pre');
      pre.textContent = source;
      sketch.replaceChildren(pre);
      MerzEditor.copyButtons(pre, source, project);
    } catch (error) {
      if (error.name === 'AbortError') return;
      print.replaceChildren();
      pause.hidden = again.hidden = true;
      document.getElementById('change').textContent = '';
      sketch.textContent = 'Could not load the sketch. Please reload the page.';
    }
  }
  window.addEventListener('hashchange', select);
  select();
})();
