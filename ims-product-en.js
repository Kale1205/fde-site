// The shared guide viewer has Japanese labels. Keep the English controls local to this page.
(() => {
  const showAnswer = () => {
    const answer = document.getElementById(location.hash.slice(1));
    if (answer?.matches('#ims-faq details')) answer.open = true;
  };
  showAnswer();
  window.addEventListener('hashchange', showAnswer);

  const dialog = document.querySelector('.bk-zoom');
  if (!dialog?.showModal) return; // The image and video links also work on their own.
  const title = dialog.querySelector('#bk-current');
  const media = dialog.querySelector('.bk-full');
  const paging = dialog.querySelector('[data-paging]');
  const shots = [...document.querySelectorAll('#receiving .bk-shot')];
  let index = 0;

  function clearMedia() {
    media.querySelector('video')?.pause();
    media.replaceChildren();
    media.classList.remove('enlarged');
  }

  function showShot(next) {
    clearMedia();
    index = (next + shots.length) % shots.length;
    const link = shots[index];
    title.textContent = link.closest('li').querySelector('h3').textContent;
    paging.hidden = false;
    paging.querySelector('span').textContent = (index + 1) + ' of ' + shots.length + ' · Select image to zoom';
    const img = new Image(900, 700);
    img.src = link.href;
    img.alt = link.querySelector('img').alt;
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Zoom image. ' + img.alt);
    img.setAttribute('aria-pressed', 'false');
    img.onclick = () => {
      const zoom = media.classList.toggle('enlarged');
      img.setAttribute('aria-pressed', String(zoom));
      // Keep the circled value in view on small screens.
      const [x, y] = [[730, 490], [480, 465], [592, 634]][index];
      media.scrollTo(zoom ? x - media.clientWidth / 2 : 0, zoom ? y - media.clientHeight / 2 : 0);
    };
    img.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        img.click();
      }
    };
    media.append(img);
    if (!dialog.open) dialog.showModal();
  }

  for (const link of document.querySelectorAll('#receiving a.bk-shot, #receiving a[data-recording]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (!link.dataset.recording) return showShot(shots.indexOf(link));
      paging.hidden = true;
      title.textContent = link.dataset.recording;
      const video = document.createElement('video');
      video.controls = video.playsInline = video.muted = true;
      video.setAttribute('aria-labelledby', 'bk-current ' + link.getAttribute('aria-describedby'));
      video.src = link.href;
      media.append(video);
      dialog.showModal();
      video.play().catch(() => { /* Native controls allow manual playback. */ });
    });
  }

  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.querySelector('[data-prev]').onclick = () => showShot(index - 1);
  dialog.querySelector('[data-next]').onclick = () => showShot(index + 1);
  dialog.addEventListener('keydown', event => {
    if (paging.hidden || media.classList.contains('enlarged')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showShot(index + (event.key === 'ArrowLeft' ? -1 : 1));
      if (event.target.matches('img')) media.firstElementChild.focus();
    }
  });
  dialog.addEventListener('close', clearMedia);
})();
