(() => {
  const rail = document.querySelector('#wedison-campaigns');
  const controls = document.querySelector('.mw-campaign-controls');
  if (!rail || !controls) return;
  const cards = [...rail.children];
  if (cards.length < 2) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const btns = [...controls.querySelectorAll('[data-campaign-step]')];
  const position = card => card.offsetLeft - cards[0].offsetLeft;
  const refresh = () => {
    btns[0].disabled = rail.scrollLeft < 3;
    btns[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 3;
  };
  controls.hidden = false;
  rail.addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', refresh);
  btns.forEach(button => button.addEventListener('click', () => {
    const step = Number(button.dataset.campaignStep);
    const target = (step > 0 ? cards : [...cards].reverse()).find(card =>
      step * (position(card) - rail.scrollLeft) > 4);
    if (target) rail.scrollTo({ left: position(target), behavior: reduce.matches ? 'instant' : 'smooth' });
  }));
  refresh();
})();
