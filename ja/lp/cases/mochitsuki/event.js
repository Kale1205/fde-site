(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const toggle = $('.hamburger');
  const nav = $('#nav');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  };
  toggle.hidden = false;
  toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });

  // A rehearsal only. Nothing here is stored or sent, even at the last step.
  const form = $('.ticket form');
  const confirm = $('#confirm');
  const receipt = $('#receipt');
  const done = $('#done');
  const nickname = $('#nickname');
  const slot = $('#slot');
  const rows = Array.from(form.querySelectorAll('.item'), row => ({
    name: row.dataset.flavour,
    price: Number(row.dataset.price),
    quantity: row.querySelector('select'),
    minus: row.querySelector('[data-step="-1"]'),
    plus: row.querySelector('[data-step="1"]')
  }));
  const yen = value => value.toLocaleString('ja-JP') + '円';
  function updateTotal() {
    let total = 0, count = 0;
    for (const {price, quantity, minus, plus} of rows) {
      const n = Number(quantity.value);
      count += n;
      total += n * price;
      minus.disabled = n === 0;
      plus.disabled = n === quantity.options.length - 1;
    }
    if (count > 0) $('#quantity-error').textContent = '';
    $('#total').textContent = count + '袋（' + count * 2 + '個）　' + yen(total);
    return count;
  }
  for (const {quantity, minus, plus} of rows) {
    quantity.onchange = updateTotal;
    for (const button of [minus, plus]) button.onclick = () => {
      quantity.selectedIndex += Number(button.dataset.step);
      updateTotal();
      if (button.disabled) quantity.focus({preventScroll:true});
    };
  }
  function show(step) {
    for (const panel of [form, confirm, done]) panel.hidden = panel !== step;
    (step.querySelector('h3') || rows[0].quantity).focus({preventScroll:true});
    $('.ticket').scrollIntoView({block:'start'});
  }
  function addLine(label, value) {
    const line = document.createElement('div');
    for (const [type, text] of [['dt',label],['dd',value]]) {
      const cell = document.createElement(type);
      cell.textContent = text;
      line.append(cell);
    }
    receipt.append(line);
  }
  // Keep the preview entirely local even on the site's send-disabled review build.
  form.onsubmit = event => event.preventDefault();
  nickname.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      $('#review-order').click();
    }
  });
  $('#review-order').onclick = () => {
    if (!form.reportValidity()) return;
    if (!updateTotal()) {
      $('#quantity-error').textContent = 'お餅を1袋以上お選びください。';
      rows[0].quantity.focus();
      return;
    }
    receipt.replaceChildren();
    addLine('お名前', nickname.value.trim() + ' 様');
    addLine('受け取り', '1月10日（日）' + slot.value);
    for (const {name, price, quantity} of rows) {
      if (+quantity.value) addLine(name, quantity.value + '袋　' + yen(quantity.value * price));
    }
    addLine('合計（税込）', $('#total').textContent);
    show(confirm);
  };
  $('#edit').onclick = () => show(form);
  $('#finish').onclick = () => {
    receipt.replaceChildren();
    form.reset();
    updateTotal();
    show(done);
  };
  $('#again').onclick = () => show(form);
  form.hidden = false;
  updateTotal();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const kine = $('#kine'), dough = $('#dough'), smile = $('#smile');
  const cheer = $('.cheer'), nod = $('.nod'), bits = $('.bits'), stars = $('.twinkle');
  let pounding = 0;
  const transform = (node, value) => node.setAttribute('transform', value);
  const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
  const exclaim = $('#exclaim');

  // The contact points follow the actual rotated end of the pestle.
  // Keep the bottom edge of the mochi seated inside the rim throughout.
  function pose(lift, hit = 0) {
    const angle = -2 + 40 * lift;
    const r = angle * Math.PI / 180;
    const x = 345 - 41 * lift, y = 416 - 182 * lift;
    const dx = 44 * Math.cos(r), dy = 44 * Math.sin(r);
    transform(kine, 'translate(' + x + ' ' + y + ') rotate(' + angle + ')');
    const waist = y + (437 - y) * .7;
    const left = x - dx, right = x + dx;
    dough.setAttribute('d', [
      'M231 437', 'C243', 391 + 13 * hit, left + 47 * lift, waist, left, y - dy,
      'Q', x, y - 30 + hit * 29, right, y + dy,
      'C', right + 15 * lift, waist, 448, 390 + 14 * hit, '462 437 Q367 475 231 437Z'
    ].join(' '));
    const size = .65 + .35 * lift;
    transform(smile, 'translate(' + (345 - 24 * lift) + ' ' + (430 - 100 * lift) + ') rotate(' + (-12 * lift) + ') scale(' + size + ')');
    smile.style.opacity = clamp(0,1,(lift - .06) * 5);
    transform(nod, 'translate(0 ' + (9 * (1 - lift) + hit * 3) + ') rotate(' + (-3 * hit) + ')');
    transform(cheer, 'translate(0 ' + (-11 * hit) + ') rotate(' + (hit * 7) + ')');
    transform(bits, 'translate(0 ' + (-16 * hit) + ')');
    stars.style.opacity = .45 + .55 * lift;
    transform(exclaim, 'translate(' + (hit * 5) + ' ' + (-8 * hit) + ')');
  }
  // One full stroke every 1.6 seconds, including after a skipped frame.
  // Round only the change of direction, keeping both strokes at the same rate.
  const period = 1600;
  const start = performance.now();
  function tick(now) {
    const phase = (Math.max(0, now - start) % period) / period;
    const distance = Math.abs(2 * phase - 1);
    const edge = Math.min(distance, 1 - distance);
    const arc = (edge < .12 ? edge * edge / .24 : edge - .06) / .88;
    const lift = distance < .5 ? arc : 1 - arc;
    const hit = Math.max(0, 1 - distance * 5) ** 2;
    pose(lift, hit);
    pounding = requestAnimationFrame(tick);
  }

  const flock = $('#flock');
  const colours = ['#d93b24','#16776b','#efae21','#28436d','#f06763'];
  const sheep = colours.map(colour => {
    const el = document.createElement('div');
    el.className = 'lamb';
    el.style.color = colour;
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const runner = $('#runner');
    icon.setAttribute('viewBox', runner.getAttribute('viewBox'));
    for (const part of runner.children) icon.append(part.cloneNode(true));
    el.append(icon);
    flock.append(el);
    return {el, x:0, y:0};
  });
  let run = 0, dismiss = 0;
  function hideFlock() {
    cancelAnimationFrame(run);
    clearTimeout(dismiss);
    run = 0;
    flock.hidden = true;
  }
  function gather(cx, cy, control) {
    const visible = !flock.hidden;
    cancelAnimationFrame(run);
    clearTimeout(dismiss);
    flock.hidden = false;
    const w = flock.clientWidth;
    const h = flock.clientHeight;
    const size = Math.min(64, w / 8.5, h / 6);
    // Cluster around the tap. Keep inputs and their values visible.
    const centre = clamp(size * 1.57, w - size * 1.57, cx);
    const direction = cy > 2.5 * size ? -1 : 1;
    const row = cy + direction * (control ? size * .99 : 0);
    const begin = performance.now();
    const offsets = [[-1.03,0],[-.53,.94],[0,0],[.53,.94],[1.03,0]];
    sheep.forEach((s, i) => {
      s.el.style.width = s.el.style.height = size + 'px';
      s.el.classList.remove('arrived');
      s.tx = centre + (offsets[i][0] - .5) * size;
      s.ty = clamp(0, h - size, row + (direction * offsets[i][1] - .5) * size);
      s.sx = visible ? s.x : (i < 2 || (i === 2 && cx > w / 2) ? -size : w);
      s.sy = visible ? s.y : Math.min(h, s.ty + size * (1.8 + i % 3));
      s.delay = [135,0,195,65,245][i];
      s.duration = Math.min(890, 420 + Math.hypot(s.tx - s.sx, s.ty - s.sy) * .34);
    });
    function move(now) {
      const elapsed = Math.max(0, now - begin);
      for (const s of sheep) {
        const u = reduced.matches ? 1 : clamp(0,1,(elapsed - s.delay) / s.duration);
        const progress = 1 - (1-u) ** 1.55;
        const bounce = Math.abs(Math.sin(Math.PI * u * 5));
        s.x = s.sx + (s.tx - s.sx) * progress;
        s.y = s.sy + (s.ty - s.sy) * progress - size * bounce * .29;
        s.el.classList.toggle('arrived',u >= 1);
        const facing = u < 1 ? s.tx > s.sx : s.tx + size / 2 <= centre;
        s.el.style.opacity = clamp(0,1,(2290 - elapsed) / 330);
        s.el.style.transform = 'translate3d(' + s.x + 'px,' + s.y + 'px,0) scaleX(' + (facing ? 1 : -1) + ') rotate(' + (-bounce * 10) + 'deg)';
      }
      if (reduced.matches) dismiss = setTimeout(hideFlock, 1500);
      else if (elapsed < 2290) run = requestAnimationFrame(move);
      else hideFlock();
    }
    move(begin);
  }

  // Capture taps, including non-interactive areas in mobile Safari. Do not
  // cancel the native gesture or turn a scroll, drag or pinch into a tap.
  let press = null;
  document.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0
      ? {id:event.pointerId, x:event.clientX, y:event.clientY} : null;
  }, {capture:true, passive:true});
  document.addEventListener('pointermove', event => {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) press = null;
  }, {capture:true, passive:true});
  document.addEventListener('pointercancel', () => { press = null; }, true);
  document.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    press = null;
    gather(event.clientX, event.clientY, event.target.closest('a,button,summary,input,select,label'));
  }, {capture:true, passive:true});

  function sync() {
    cancelAnimationFrame(pounding);
    if (reduced.matches) pose(1);
    else if (!document.hidden) pounding = requestAnimationFrame(tick);
  }
  function leave() {
    press = null;
    cancelAnimationFrame(pounding);
    hideFlock();
  }
  document.addEventListener('visibilitychange', () => document.hidden ? leave() : sync());
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', sync);
  window.addEventListener('resize', hideFlock);
  reduced.addEventListener('change', () => { hideFlock(); sync(); });
  sync();
})();
