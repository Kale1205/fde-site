// Narrow headers use a native disclosure. No script is needed to open it.
for (const menu of document.querySelectorAll('.lp-site-nav')) {
  const desktop = matchMedia('(min-width: 1000px)');
  const summary = menu.querySelector('summary');
  const sync = () => {
    menu.open = desktop.matches;
    menu.classList.toggle('is-inline', desktop.matches);
  };
  const close = () => { if (!desktop.matches) menu.open = false; };
  sync();
  desktop.addEventListener('change', sync);
  window.addEventListener('pageshow', sync);
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) close();
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || desktop.matches || !menu.open) return;
    event.preventDefault();
    close();
    summary.focus({preventScroll:true});
  });
}
