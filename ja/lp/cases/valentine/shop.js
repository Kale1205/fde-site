(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const menu = find('.menu');
  const header = find('header');
  function setMenu(open) {
    header.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  }
  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
  header.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  for (const name of ['pointerdown', 'focusin']) {
    document.addEventListener(name, event => {
      if (!header.contains(event.target)) setMenu(false);
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('expanded')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 1101px), (min-width: 801px) and (min-aspect-ratio: 11/10)').addEventListener('change', () => setMenu(false));

  const gallery = find('.slider');
  const photos = [...document.querySelectorAll('.slides img')];
  const captions = ['赤いハートが入ったショコラの詰め合わせ', '木苺のコンフィとガナッシュの断面', 'ボルドーのリボンで包んだギフト'];
  let active = 0;
  function showPhoto(direction) {
    active = (active + direction + photos.length) % photos.length;
    photos.forEach((photo, i) => photo.classList.toggle('on', active === i));
    find('#current').textContent = String(active + 1).padStart(2, '0');
    find('.bar').style.setProperty('--offset', active * 100 + '%');
    find('#slide-label').textContent = (active + 1) + '枚目、' + captions[active];
  }
  gallery.hidden = false;
  gallery.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => showPhoto(i ? 1 : -1)));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(-1);
    if (event.key === 'ArrowRight') showPhoto(1);
  });
  const cover = find('.cover');
  let start;
  cover.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  cover.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 2) showPhoto(dx < 0 ? 1 : -1);
    start = null;
  }, {passive: true});

  // Each box keeps the flavor descriptions in its native disclosure when scripting is off.
  const tasting = find('#tasting');
  if (typeof tasting.showModal !== 'function') return;
  const map = find('.map');
  const selectors = find('.flavors');
  const description = find('.flavor-text');
  function openBox(box) {
    const items = [...box.querySelectorAll('li')];
    const photo = box.querySelector('img').cloneNode();
    photo.loading = 'eager';
    map.replaceChildren(photo);
    selectors.replaceChildren();
    find('#box-title').textContent = box.querySelector('h3').textContent;
    tasting.querySelector('.price').replaceWith(box.querySelector('.price').cloneNode(true));

    function selectFlavor(index) {
      for (const group of [map, selectors]) {
        group.querySelectorAll('button').forEach((button, i) => {
          button.setAttribute('aria-pressed', String(index === i));
        });
      }
      description.replaceChildren(...items[index].cloneNode(true).childNodes);
    }
    items.forEach((item, index) => {
      const name = item.querySelector('b').textContent;
      const number = String(index + 1).padStart(2, '0');
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.textContent = number;
      choice.setAttribute('aria-label', number + ' ' + name);
      const pin = choice.cloneNode(true);
      pin.className = 'pin';
      pin.style.left = item.dataset.x + '%';
      pin.style.top = item.dataset.y + '%';
      pin.tabIndex = -1;
      pin.setAttribute('aria-label', '写真の' + number + ' ' + name);
      pin.addEventListener('click', () => selectFlavor(index));
      choice.addEventListener('click', () => selectFlavor(index));
      map.append(pin);
      selectors.append(choice);
    });
    selectFlavor(items.findIndex(item => item.querySelector('b').textContent === 'クール・ルージュ'));
    tasting.showModal();
    tasting.scrollTop = 0;
  }
  document.querySelectorAll('.boxes article').forEach(box => {
    const details = box.querySelector('details');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inspect';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label', box.querySelector('h3').textContent + ' を一粒ずつ見る');
    button.textContent = details.querySelector('summary').textContent;
    button.addEventListener('click', () => openBox(box));
    details.hidden = true;
    box.append(button);
  });
  find('.close').addEventListener('click', () => tasting.close());
  tasting.addEventListener('click', event => {
    if (event.target === tasting || event.target.closest('a')) tasting.close();
  });
})();
