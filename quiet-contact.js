(() => {
  'use strict';
  if (!document.body.classList.contains('contact-renewal')) return;
  const list = document.getElementById('cmsFaqList');
  if (!list) return;
  const linkAnswers = () => {
    list.querySelectorAll('.faq-item').forEach((item, index) => {
      const button = item.querySelector('.faq-q');
      const answer = item.querySelector('.faq-a');
      if (!button || !answer) return;
      answer.id ||= `contact-faq-answer-${index}`;
      button.setAttribute('aria-controls', answer.id);
    });
  };
  linkAnswers();
  new MutationObserver(linkAnswers).observe(list, {childList: true});

  // The LP draft is loaded only from a Japanese service estimate.
  if (document.documentElement.lang === 'ja') {
    const preview = () => {
      if (location.hash.startsWith('#lp-consult-') || document.getElementById('lp-draft'))
        import('./ja/lp/consultation.js').then(module => module.consultationPreview());
    };
    preview();
    window.addEventListener('hashchange', preview);
  }

  // Shared three-language search/disclosure behavior lives in faq-cms.js.
})();
