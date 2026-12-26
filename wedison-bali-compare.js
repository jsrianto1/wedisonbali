(() => {
  const root=document.querySelector('#banding-model');
  const data=document.querySelector('#wb-compare-data');
  if(!root||!data)return;
  const models=JSON.parse(data.textContent), english=document.documentElement.lang.startsWith('en');
  const select=side=>root.querySelector('[data-compare-select="'+side+'"]');
  const link=side=>root.querySelector('[data-compare-link="'+side+'"]');
  const sync=side=>{
    const id=select(side).value, data=models[id];
    if(!data)return;
    root.querySelector('[data-compare-name="'+side+'"]').textContent=data.name;
    root.querySelectorAll('[data-compare-'+side+']').forEach(td=>{td.textContent=data[td.getAttribute('data-compare-'+side)];});
    link(side).href=(english?'/en':'')+'/motor/'+id+'/';
    link(side).textContent=(english?'View ':'Detail ')+data.name;
  };
  for(const side of ['left','right']){
    sync(side);
    select(side).addEventListener('change',()=>sync(side));
  }
})();
