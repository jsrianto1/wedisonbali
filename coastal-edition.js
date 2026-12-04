(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-br-carousel]').forEach(section => {
    const track = section.querySelector('[data-br-track]');
    const prev = section.querySelector('[data-br-prev]'), next = section.querySelector('[data-br-next]');
    if (!track || !prev || !next) return;
    const counter = document.createElement('span');
    counter.className = 'br-progress-count'; counter.setAttribute('aria-hidden', 'true'); next.after(counter);
    function sync() {
      const max = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft < 3; next.disabled = track.scrollLeft >= max - 3;
      const width = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
      const index = Math.min(track.children.length, 1 + Math.round(track.scrollLeft / width));
      counter.textContent = String(index).padStart(2, '0') + ' / ' + String(track.children.length).padStart(2, '0');
    }
    function move(dir) {
      const width = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
      track.scrollBy({left:dir * width,behavior:reduced.matches ? 'auto' : 'smooth'});
    }
    prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', sync, {passive:true});
    new ResizeObserver(sync).observe(track); sync();
  });
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.animate([{opacity:.45,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}], {duration:600,easing:'cubic-bezier(.2,.7,.2,1)'});
    observer.unobserve(entry.target);
  }), {threshold:.12});
  document.querySelectorAll('.br-scene-copy,.br-scene-unit,.br-detail-heading,.ps-stats>div').forEach(el => observer.observe(el));
})();
