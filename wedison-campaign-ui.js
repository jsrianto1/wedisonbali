(() => {
  const tech = document.querySelector('[data-cp-tab="tech"]');
  if (!tech) return;
  const openTech = () => {
    if (location.hash === '#wd-battery-details' && tech.getAttribute('aria-selected') !== 'true') {
      tech.click();
      document.querySelector('#wd-battery-details').scrollIntoView({ block: 'start' });
    }
  };
  window.addEventListener('hashchange', openTech);
  document.querySelector('a[href="#wd-battery-details"]')?.addEventListener('click', () => tech.click());
  openTech();
})();
