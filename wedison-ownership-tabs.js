(() => {
  document.querySelectorAll('.wo-tablist').forEach(bar=>{
  const buttons=[...bar.querySelectorAll('[role=tab]')];
  const activate=(selected,focus=false)=>{
    buttons.forEach(tab=>{
      const active=tab===selected;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
    });
    if(focus)selected.focus();
  };
  buttons.forEach((tab,index)=>{
    tab.addEventListener('click',()=>activate(tab));
    tab.addEventListener('keydown',e=>{
      const next={ArrowLeft:(index+buttons.length-1)%buttons.length,ArrowRight:(index+1)%buttons.length,Home:0,End:buttons.length-1};
      if(next[e.key]===undefined)return;
      e.preventDefault();activate(buttons[next[e.key]],true);
    });
  });
  if(buttons.length)activate(buttons[0]);
  });
})();
