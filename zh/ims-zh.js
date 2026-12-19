// Keep the Chinese controls independent of the Japanese-only viewer in ims-guides.js.
(() => {
  const revealQuestion = () => {
    const question = document.getElementById(location.hash.slice(1));
    if (question?.matches('#ims-faq details')) question.open = true;
  };
  revealQuestion();
  window.addEventListener('hashchange', revealQuestion);

  const viewer = document.querySelector('#ims-viewer');
  if (!viewer?.showModal) return; // Source links still work without dialog support.
  const title = viewer.querySelector('#ims-viewer-title');
  const frame = viewer.querySelector('.bk-full');
  const controls = viewer.lastElementChild;
  const shots = [...document.querySelectorAll('#receiving .bk-shot')];
  let index = 0;

  function reset() {
    frame.querySelector('video')?.pause();
    frame.replaceChildren();
    frame.classList.remove('enlarged');
  }

  function showShot(n) {
    reset();
    index = (n + shots.length) % shots.length;
    const link = shots[index];
    const image = new Image();
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', image.alt + ' 点击缩放');
    image.setAttribute('aria-pressed', 'false');
    image.onclick = () => {
      const large = frame.classList.toggle('enlarged');
      image.setAttribute('aria-pressed', String(large));
      // Center the field highlighted in each original 900 x 700 image.
      const [x, y] = [[730, 490], [480, 465], [592, 634]][index];
      frame.scrollTo(large ? x - frame.clientWidth / 2 : 0, large ? y - frame.clientHeight / 2 : 0);
    };
    image.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        image.click();
      }
    };
    title.textContent = link.parentElement.querySelector('h3').textContent;
    controls.hidden = false;
    frame.append(image);
    if (!viewer.open) viewer.showModal();
  }

  function showClip(link) {
    reset();
    controls.hidden = true;
    title.textContent = link.textContent.trim();
    const video = document.createElement('video');
    video.controls = video.playsInline = video.muted = true;
    video.src = link.href;
    video.setAttribute('aria-label', link.previousElementSibling.textContent);
    frame.append(video);
    viewer.showModal();
    video.play().catch(() => {}); // Native controls allow manual playback.
  }

  for (const link of document.querySelectorAll('#receiving .bk-shot, #receiving .bk-play')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (link.matches('.bk-play')) showClip(link);
      else showShot(shots.indexOf(link));
    });
  }
  viewer.querySelector('[data-close]').onclick = () => viewer.close();
  viewer.querySelector('[data-prev]').onclick = () => showShot(index - 1);
  viewer.querySelector('[data-next]').onclick = () => showShot(index + 1);
  viewer.addEventListener('keydown', e => {
    if (controls.hidden || frame.classList.contains('enlarged')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      showShot(index + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('close', reset);
})();
