(() => {
  const rail = document.getElementById('wedison-campaigns');
  const nav = document.querySelector('.mw-campaign-controls');
  if (!rail || !nav) return;
  const cards = [...rail.children];
  const steps = nav.querySelector('.mw-campaign-steps');
  const buttons = [...steps.querySelectorAll('button')];
  const links = [...nav.querySelectorAll('.mw-campaign-select a')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const position = card => card.offsetLeft - cards[0].offsetLeft;
  const last = () => Math.max(0,rail.scrollWidth-rail.clientWidth);
  const nearest = () => cards.reduce((best, card) =>
    Math.abs(Math.min(last(),position(card))-rail.scrollLeft) < Math.abs(Math.min(last(),position(best))-rail.scrollLeft) ? card : best);
  const show = (card, animate=true) => rail.scrollTo({left:position(card),behavior:animate&&!reduce.matches?'smooth':'instant'});
  function refresh() {
    buttons[0].disabled = rail.scrollLeft < 4;
    buttons[1].disabled = rail.scrollLeft > last()-4;
    const active = cards.indexOf(nearest());
    links.forEach((link,i)=>i===active?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
  }
  steps.hidden = false;
  rail.addEventListener('scroll', refresh, {passive:true});
  addEventListener('resize', refresh);
  addEventListener('pageshow', refresh);
  buttons.forEach(button => button.addEventListener('click', () => {
    const step = Number(button.dataset.campaignStep);
    const target = (step > 0 ? cards : [...cards].reverse()).find(card => step*(Math.min(last(),position(card))-rail.scrollLeft)>4);
    if (target) show(target);
  }));
  links.forEach((link,i)=>link.addEventListener('click', e=>{
    if (e.metaKey||e.ctrlKey||e.altKey||e.shiftKey) return;
    e.preventDefault();
    show(cards[i]);
  }));
  function fallback(img) {
    if (!img.dataset.fallback) return;
    img.removeAttribute('srcset');
    img.classList.add('mw-card-fallback');
    img.src = img.dataset.fallback;
    delete img.dataset.fallback;
  }
  for (const img of rail.querySelectorAll('img[data-fallback]')) {
    img.addEventListener('error',()=>fallback(img),{once:true});
    if (img.complete && img.currentSrc && !img.naturalWidth) fallback(img);
  }
  let drag, suppressClickUntil=0;
  rail.addEventListener('pointerdown', e=>{
    suppressClickUntil=0;
    if (e.pointerType!=='mouse'||e.button!==0||drag||e.target.closest('.mw-campaign-actions')) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rail.scrollLeft,start:cards.indexOf(nearest()),moved:false};
  });
  rail.addEventListener('dragstart', e=>e.preventDefault());
  rail.addEventListener('pointermove', e=>{
    if (!drag||e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x;
    if (!drag.moved) {
      if (Math.abs(dx)<8||Math.abs(dx)<=Math.abs(e.clientY-drag.y)) return;
      drag.moved=true;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add('is-grabbing');
    }
    rail.scrollLeft=drag.left-dx;
    e.preventDefault();
  });
  function endDrag(e) {
    if (!drag||e.pointerId!==drag.id) return;
    if (drag.moved) {
      const dx=e.type==='pointerup'?e.clientX-drag.x:0;
      let next=cards.indexOf(nearest());
      if (next===drag.start&&Math.abs(dx)>48) next-=Math.sign(dx);
      rail.classList.remove('is-grabbing');
      if (rail.hasPointerCapture(e.pointerId)) rail.releasePointerCapture(e.pointerId);
      show(cards[Math.max(0,Math.min(cards.length-1,next))]);
      suppressClickUntil=performance.now()+300;
    }
    drag=undefined;
  }
  rail.addEventListener('pointerleave', e=>{if (!drag?.moved) endDrag(e)});
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',endDrag);
  rail.addEventListener('click', e=>{
    if (e.detail&&performance.now()<suppressClickUntil) {e.preventDefault();e.stopPropagation();}
  },true);
  refresh();
})();
