(() => {
  'use strict';
  const one = s => document.querySelector(s);
  function revealFAQ() {
    if (location.hash === '#csv-import' && one('#csv-import')) one('#csv-import').open = true;
  }
  revealFAQ();
  window.addEventListener('hashchange',revealFAQ);
  for (const group of document.querySelectorAll('[data-methods]')) {
    const controls = group.querySelector('.bk-switches');
    const choices = Array.from(controls.querySelectorAll('button'));
    const show = button => {
      for (const choice of choices) {
        choice.setAttribute('aria-pressed', choice === button ? 'true' : 'false');
        document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
      }
    };
    for (const button of choices) button.addEventListener('click', () => show(button));
    show(choices[0]);
    controls.hidden = false;
  }
  const jumps = [...document.querySelectorAll('.bk-toc a')];
  if (jumps.length) {
    const sections = jumps.map(a => document.querySelector(a.hash));
    const current = () => {
      const i = sections.reduce((last,section,i) => section.getBoundingClientRect().top <= 190 ? i : last,0);
      jumps.forEach((a,n) => n === i ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    };
    current();
    window.addEventListener('scroll',current,{passive:true});
  }
  const thumbs = [...document.querySelectorAll('.bk-shot')];
  if (!thumbs.length || !window.HTMLDialogElement) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'bk-zoom';
  viewer.setAttribute('aria-labelledby','bk-current');
  viewer.innerHTML = '<div class="bk-bar"><b id="bk-current" aria-live="polite"></b><button type="button" data-close autofocus>閉じる ×</button></div><div class="bk-full"></div><div class="bk-bar"><button type="button" data-prev>← 前</button><span></span><button type="button" data-next>次 →</button></div>';
  document.body.append(viewer);
  const box = viewer.querySelector('.bk-full');
  const bar = viewer.lastElementChild;
  const title = viewer.querySelector('b');
  let pos = 0;
  const clear = () => {
    box.querySelector('video')?.pause();
    box.replaceChildren();
    box.classList.remove('enlarged');
  };
  function showFrame(n) {
    clear();
    pos = (n+thumbs.length) % thumbs.length;
    const a = thumbs[pos], img = new Image();
    title.textContent = a.parentElement.querySelector('h3').textContent;
    bar.hidden = false;
    bar.querySelector('span').textContent = (pos+1)+' / 3　画像を押すと拡大・縮小';
    img.src = a.href;
    img.alt = a.querySelector('img').alt;
    img.tabIndex = 0;
    img.setAttribute('role','button');
    img.setAttribute('aria-pressed','false');
    img.setAttribute('aria-label',img.alt+' 拡大・縮小');
    img.onclick = () => {
      const large = box.classList.toggle('enlarged');
      img.setAttribute('aria-pressed',String(large));
      if (large) {
        const [x,y]=[[730,490],[480,465],[592,634]][pos];
        box.scrollTo(x - box.clientWidth/2,y - box.clientHeight/2);
      } else box.scrollTo(0,0);
    };
    img.onkeydown = e => {if(e.key === ' '||e.key === 'Enter'){e.preventDefault();img.click()}};
    box.append(img);
    if (!viewer.open) viewer.showModal();
  }
  const normal = e => !(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey);
  thumbs.forEach((a,n)=>a.addEventListener('click',e=>{if(normal(e)){e.preventDefault();showFrame(n)}}));
  one('.bk-play').addEventListener('click',e=>{
    if (!normal(e)) return;
    e.preventDefault();
    clear();
    title.textContent = '開発版の入庫操作（12秒）';
    bar.hidden = true;
    const movie = document.createElement('video');
    movie.controls = true; movie.playsInline = true; movie.muted = true;
    movie.setAttribute('aria-label','デモ用ボールペンを探し、18本の入庫後に20本の在庫と履歴を確認する');
    movie.src = e.currentTarget.href;
    box.append(movie);viewer.showModal();movie.play().catch(()=>{});
  });
  viewer.querySelector('[data-prev]').onclick = ()=>showFrame(pos-1);
  viewer.querySelector('[data-next]').onclick = ()=>showFrame(pos+1);
  viewer.querySelector('[data-close]').onclick = ()=>viewer.close();
  viewer.addEventListener('keydown', e=>{
    if(bar.hidden || box.classList.contains('enlarged'))return;
    if (e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showFrame(pos+(e.key==='ArrowLeft'?-1:1))}
  });
  viewer.addEventListener('click', e=>{
    const r = viewer.getBoundingClientRect();
    if (e.target===viewer && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) viewer.close();
  });
  viewer.addEventListener('close',clear);
})();
