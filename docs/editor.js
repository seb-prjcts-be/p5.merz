// Open a saved sketch directly. For other examples, copy the code into a new sketch.
window.MerzEditor = (() => {
  const editor = 'https://editor.p5js.org/?version=2.3.4&sound=false';
  const library = 'https://seb-prjcts-be.github.io/p5.merz/p5.merz.mjs';

  function standalone(source) {
    // All the sketches on these pages start in setup(). Keep draw() and the
    // mouse and key functions where p5 looks for them.
    const setup = /^(?:async )?function setup\(\) \{/m;
    if (!setup.test(source)) throw new Error('This sketch needs a setup() function.');
    return source.replace(setup, `async function setup() {\n  await import('${library}');`);
  }

  function copyButtons(pre, source, project) {
    const row = document.createElement('div');
    row.className = 'sketch-actions';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy sketch';
    const open = document.createElement(project ? 'a' : 'button');
    if (project) {
      open.href = project;
      open.target = '_blank';
      open.rel = 'noopener';
      open.textContent = 'Open in p5 Web Editor';
    } else {
      open.type = 'button';
      open.textContent = 'Copy and open p5 Web Editor';
      open.onclick = () => transfer(true);
    }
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
    row.append(copy, open, status, link, manual);
    pre.before(row);
  }
  return { copyButtons, standalone };
})();
