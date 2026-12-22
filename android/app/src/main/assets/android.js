// Runs inside the app after the page loads: keeps the status and navigation bars the colour of the screen next to them.
(() => {
  const app = document.getElementById('app');
  const colour = y => {
    for (let e = document.elementFromPoint(innerWidth / 2, y); e; e = e.parentElement) {
      const [r, g, b, a = 1] = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
      if (a === 1) return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    }
    return '#ffffff';
  };
  let shown = '', waiting = false;
  const paint = () => {
    waiting = false;
    const top = colour(1), bottom = colour(innerHeight - 2);
    if (top + bottom !== shown) SixfoldApp.bars(top, bottom);
    shown = top + bottom;
  };
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(paint); } };
  new MutationObserver(soon).observe(app, { childList: true });
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', () => { soon(); setTimeout(soon, 300); });   // again once the turned page has settled
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', soon);
  paint();
})();
