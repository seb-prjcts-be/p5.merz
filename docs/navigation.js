// Shared by the landing page, studio, documentation and older sketch pages.
(() => {
  const script = document.currentScript;
  const base = new URL('../', script.src);
  const page = location.pathname.slice(base.pathname.length).replace(/index\.html$/, '');
  if (document.documentElement.classList.contains('sketch-preview')) return;
  if (!document.querySelector('link[href*="site.css"]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('site.css?v=4', script.src);
    document.head.append(css);
  }
  const entries = [
    ['Enter', ''],
    ['Openings', 'docs/openings.html'],
    ['Collage', 'docs/collage/'],
    ['Manifested', 'docs/manifested/'],
    ['System', 'docs/system.html'],
    ['Vision', 'docs/vision.html'],
    ['GitHub', 'https://github.com/seb-prjcts-be/p5.merz']
  ];
  const current = entries.find(([, path])=>path===page)?.[0] || 'Openings';
  document.querySelectorAll('nav.study-nav').forEach(nav=>nav.remove());
  document.body.classList.add('has-merz-nav');
  const nav = document.createElement('nav');
  nav.className = 'site-navigation';
  nav.id='navbar';
  nav.setAttribute('aria-label','p5.merz');
  nav.innerHTML = '<div class="nav-line"><a class="nav-logo"><span>p5</span>.merz</a><button type="button" class="nav-toggle" aria-controls="sections" aria-expanded="false">Menu +</button><ul class="nav-links" id="sections"></ul></div>';
  nav.querySelector('.nav-logo').href = base.href;
  entries.forEach(([text,path])=>{
    const item=document.createElement('li'), a=document.createElement('a');
    a.href=new URL(path,base).href;
    a.textContent=text;
    if(text===current) a.setAttribute('aria-current','page');
    if(text==='GitHub'){a.target='_blank';a.rel='noopener';}
    item.append(a);nav.querySelector('ul').append(item);
  });
  document.body.prepend(nav);
  const button=nav.querySelector('button');
  function toggle(open) {
    nav.classList.toggle('is-open',open);
    button.setAttribute('aria-expanded',String(open));
    button.textContent=open?'Close ×':'Menu +';
  }
  button.onclick=()=>toggle(!nav.classList.contains('is-open'));
  nav.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);button.focus();}});
  document.addEventListener('click',e=>{if(e.target!==button)toggle(false)});
  nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))toggle(false)});
})();
