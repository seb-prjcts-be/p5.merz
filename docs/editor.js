// The Web Editor accepts a p5 version in its URL. The sketch goes on the clipboard.
window.MerzEditor = (() => {
  const editor = 'https://editor.p5js.org/?version=2.3.4&sound=false';
  const library = 'https://seb-prjcts-be.github.io/p5.merz/p5.merz.min.js?v=0.5.0';

  function standalone(source) {
    // All the sketches on these pages start in setup(). Keep draw() and the
    // mouse and key functions where p5 looks for them.
    const setup = /^(?:async )?function setup\(\) \{/m;
    if (!setup.test(source)) throw new Error('This sketch needs a setup() function.');
    return source.replace(setup, 'async function setup() {\n  await loadMerz();') + `

// You can leave this out if you load p5.merz in index.html.
async function loadMerz() {
  if (!window.Merz) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '${library}';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load p5.merz.'));
      document.head.append(script);
    });
  }
  await Merz.ready().catch(() => console.warn('Using the browser fonts.'));
}
`;
  }

  function copyButtons(pre, source) {
    const row = document.createElement('div');
    row.className = 'sketch-actions';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy sketch';
    const open = document.createElement('button');
    open.type = 'button';
    open.textContent = 'Copy and open p5 Web Editor';
    const link = document.createElement('a');
    link.href = editor;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open the editor';
    link.hidden = true;
    const manual = document.createElement('textarea');
    manual.readOnly = true;
    manual.hidden = true;
    manual.setAttribute('aria-label', 'Sketch to copy');

    async function transfer(withLibrary) {
      const text = withLibrary ? standalone(source) : source;
      link.hidden = true;
      manual.hidden = true;
      try {
        await navigator.clipboard.writeText(text);
        if (withLibrary) {
          status.textContent = 'Replace sketch.js with the copy and press Play.';
          link.hidden = false;
          window.open(editor, '_blank', 'noopener');
        } else {
          status.textContent = 'Copied. This sketch uses p5.merz.';
        }
      } catch {
        manual.value = text;
        manual.hidden = false;
        manual.select();
        status.textContent = 'Copy the selected code and paste it into sketch.js.';
        link.hidden = !withLibrary;
      }
    }

    copy.onclick = () => transfer(false);
    open.onclick = () => transfer(true);
    row.append(copy, open, status, link, manual);
    pre.before(row);
  }
  return { copyButtons, standalone };
})();
