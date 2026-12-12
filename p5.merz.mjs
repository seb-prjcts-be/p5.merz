// A sketch can load p5.merz inside async setup() in the p5 Web Editor.
// The script URL lets p5.merz find the fonts and the Fundsachen catalogue.
if (!globalThis.Merz) {
  const url = new URL('p5.merz.min.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url.href;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load p5.merz.'));
    document.head.append(script);
  });
}
await globalThis.Merz.ready().catch(() => console.warn('Using the browser fonts.'));
export default globalThis.Merz;
