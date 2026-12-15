// Open the selected plan when arriving from the product comparison.
if (new URLSearchParams(location.search).get('plan') === 'license') {
  document.querySelector('[data-license-plan="license"]')?.click();
}

// On narrow screens keep both products discoverable and allow touch scrolling.
// The server renders the complete catalog even when JavaScript is unavailable.
function enableProductPicker(lineup) {
  const cards = [...lineup.querySelectorAll('.ims-choice')];
  const picker = document.createElement('div');
  picker.className = 'ims-picker';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-labelledby', 'hero-title');
  const narrow = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function show(i, behavior) {
    lineup.scrollTo({left: cards[i].offsetLeft - cards[0].offsetLeft, behavior});
  }
  const buttons = cards.map((card, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = card.querySelector('.ims-name').textContent;
    card.id = 'ims-choice-' + i;
    button.setAttribute('aria-controls', card.id);
    button.addEventListener('click', () => {
      show(i, reduced.matches ? 'instant' : 'smooth');
    });
    picker.append(button);
    return button;
  });
  lineup.before(picker);
  let width = lineup.clientWidth;
  let selected = lineup.scrollLeft > width / 2 ? 1 : 0;
  function render() {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === selected));
      cards[i].inert = narrow.matches && i !== selected;
    });
  }
  function realign() {
    // A smooth scroll can still be targeting the previous card width on rotation.
    width = lineup.clientWidth;
    if (narrow.matches) show(selected, 'instant');
    render();
  }
  lineup.addEventListener('scroll', () => {
    if (!narrow.matches || width !== lineup.clientWidth) return;
    const next = lineup.scrollLeft > width / 2 ? 1 : 0;
    if (next !== selected) { selected = next; render(); }
  }, {passive: true});
  narrow.addEventListener('change', realign);
  window.addEventListener('resize', () => {
    if (width !== lineup.clientWidth) realign();
  });
  render();
}
document.querySelectorAll('#product .ims-choices').forEach(enableProductPicker);
