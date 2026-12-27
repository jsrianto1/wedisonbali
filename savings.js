/* Published inputs, adjustable assumptions. No personal data leaves this calculator. */
(function (root) {
  'use strict';
  // Battery capacities and speed-qualified ranges: Wedison product sheet, 18 Nov 2026.
  const models = {
    edpower:{name:'EdPower',kwh:5.068,range:140,speed:60,img:'/assets/paints/edpower-black-glossy.webp'},
    victory:{name:'Victory',kwh:3.456,range:100,speed:60,img:'/assets/paints/victory-silver-glossy.webp'},
    athena:{name:'Athena',kwh:3.456,range:100,speed:60,img:'/assets/lineup-preview/athena-green.webp'},
    bees:{name:'Bees',kwh:1.6,range:70,speed:50,img:'/assets/bees.webp'},
    'bees-pro':{name:'Bees Pro',kwh:2.534,range:70,speed:60,img:'/assets/coming-soon/bees-pro-catalog-1536.webp'},
    tank:{name:'Tank',kwh:3.456,range:100,speed:60,img:'/assets/lineup-preview/tank-catalogue-alpha.webp'}
  };
  function calculate(v) {
    const m=models[v.model];
    if (!m) throw new RangeError('Invalid model');
    for (const [key,min,max] of [['distance',1,500],['days',1,31],['petrol',1,100000],['efficiency',1,200],['electricity',1,20000],['overhead',0,50],['range',1,400],['engine-cost-year',0,10000000]]) {
      if (!Number.isFinite(v[key]) || v[key]<min || v[key]>max) throw new RangeError('Invalid '+key);
    }
    const fixed=(key)=>{const value=v[key]??0;if(!Number.isFinite(value)||value<0||value>100000000)throw new RangeError('Invalid '+key);return value;};
    const petrolFixed=fixed('petrol-fixed'),electricFixed=fixed('electric-fixed');
    const km=v.distance*v.days;
    const litres=km/v.efficiency, meterKwh=km/v.range*m.kwh*(1+v.overhead/100);
    const fuel=litres*v.petrol, oil=v['engine-cost-year']/12, energy=meterKwh*v.electricity;
    const petrol=fuel+oil+petrolFixed, electric=energy+electricFixed, saving=petrol-electric;
    return {km,litres,meterKwh,fuel,oil,petrol,energy,electric,petrolFixed,electricFixed,saving,annual:saving*12};
  }
  function outlook(result, years) {
    if (![1,2,3,4].includes(years)) throw new RangeError('Invalid projection period');
    const monthly=result.fuel+result.oil-result.energy;
    // EPA gasoline factor per US gallon; urban tree annual average over its first ten years.
    const tailpipe=result.litres*12*years*8.887/3.785411784;
    return {monthly,total:monthly*12*years,tailpipe,trees:tailpipe/60};
  }
  function instalment(principal, apr, months) {
    if (![principal,apr,months].every(Number.isFinite) || principal<0 || principal>200000000 || apr<0 || apr>60 || !Number.isInteger(months) || months<1 || months>84) throw new RangeError('Invalid financing assumptions');
    const rate=apr/1200;
    return rate===0 ? principal/months : principal*rate/(-Math.expm1(-months*Math.log1p(rate)));
  }
  if (typeof module!=='undefined' && module.exports) module.exports={calculate,models,outlook,instalment};
  if (!root.document) return;
  document.querySelectorAll('[data-calculator]').forEach(panel=>{
    const en=panel.dataset.lang==='en', el=n=>panel.querySelector('[name="'+n+'"]'), currency=new Intl.NumberFormat(en?'en-GB':'id-ID',{maximumFractionDigits:0});
    const money=n=>'Rp'+currency.format(n), units=new Intl.NumberFormat(en?'en-GB':'id-ID',{maximumFractionDigits:2}), out=(n,s)=>{const target=panel.querySelector('[data-result="'+n+'"]');if(target)target.textContent=s};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),total=panel.querySelector('[data-result="saving"]');
    const accessible=document.createElement('span');accessible.className='retail-sr-only';total.after(accessible);total.setAttribute('aria-hidden','true');
    let displayValue=0,frame=0;
    function animateTotal(value){cancelAnimationFrame(frame);accessible.textContent=money(value);if(reduced.matches){displayValue=value;out('saving',money(value));return}const from=displayValue,start=performance.now();function tick(now){const progress=Math.min(1,(now-start)/550);displayValue=from+(value-from)*(1-Math.pow(1-progress,3));out('saving',money(displayValue));if(progress<1)frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)}
    const modelInput=el('ev-model'), requested=new URLSearchParams(location.search).get('model');
    if(requested && Object.hasOwn(models,requested) && modelInput.querySelector('option[value="'+requested+'"]')) modelInput.value=requested;
    function setModel(){
      const model=models[modelInput.value];
      el('range').value=model.range;
      const stationFee=modelInput.value==='bees'?null:(modelInput.value==='edpower'?27000:16500);
      out('supercharge-session',stationFee===null?(en?'Not available for Bees':'Tidak tersedia untuk Bees'):money(stationFee));

      const bike=document.querySelector('[data-savings-bike]');
      if(bike){bike.src=model.img;bike.alt='Wedison '+model.name}
      out('basis',model.kwh.toLocaleString(en?'en-GB':'id-ID')+' kWh · '+model.range+' km '+(en?'at':'pada')+' '+model.speed+' km/h');
    }
    setModel();
    const goals=[...panel.querySelectorAll('[data-savings-goal]')];
    const signed=n=>n<-.5?'−'+money(-n):money(Math.abs(n)<.5?0:n);
    function renderOutlook(result) {
      if(!el('savings-years'))return;
      const years=Number(panel.querySelector('[name="savings-years"]:checked').value);
      const p=result?outlook(result,years):null;
      const show=(key,value)=>out(key,p?value:'—');
      show('outlook-total',p&&signed(p.total));
      show('tailpipe',p&&units.format(p.tailpipe)+' kg CO₂');
      show('trees',p&&units.format(p.trees));
      goals.forEach(goal=>{
        const target=Number(goal.dataset.savingsGoal);
        let msg='—';
        if(p) {
          if(p.monthly<=0)msg=en?'No savings at these settings':'Tidak ada penghematan dengan pengaturan ini';
          else if(p.total>=target){
            const months=Math.max(1,Math.ceil(target/p.monthly));
            msg=en?'Reached in '+months+(months===1?' month':' months'):'Tercapai dalam '+months+' bulan';
          }else msg=en?money(target-p.total)+' to go': 'Kurang '+money(target-p.total);
        }
        goal.querySelector('.wi-goal-status').textContent=msg;
      });
      if (!p || !el('loan-principal').value.trim()){out('loan-monthly','—');out('loan-after-saving','—');out('loan-status','');return;}
      try{
        if(!el('loan-apr').value.trim())throw new RangeError();
        const payment=instalment(Number(el('loan-principal').value),Number(el('loan-apr').value),Number(el('loan-months').value));
        out('loan-monthly',money(payment));out('loan-after-saving',signed(payment-p.monthly));out('loan-status','');
      } catch(_){
        out('loan-monthly','—');out('loan-after-saving','—');out('loan-status',en?'Check the loan amount, rate and term.':'Cek nominal pinjaman, bunga, dan tenor.');
      }
    }
    function update(event) {
      if(event?.target===modelInput)setModel();
      if(event?.target===el('distance-slider'))el('distance').value=el('distance-slider').value;
      if(el('distance-slider')){
        const slider=el('distance-slider');
        slider.value=el('distance').value;
        slider.style.setProperty('--range-fill',((Number(slider.value)-Number(slider.min))/(Number(slider.max)-Number(slider.min))*100)+'%');
      }
      const m=models[el('ev-model').value];
      const error=panel.querySelector('.calc-error');
      try {
        const v={model:el('ev-model').value,'engine-cost-year':el('engine-cost-year').value.trim()===''?0:Number(el('engine-cost-year').value)};
        for(const n of ['distance','days','petrol','efficiency','electricity','overhead','range']) v[n]=el(n).value.trim()===''?NaN:Number(el(n).value);
        for(const name of ['petrol-fixed','electric-fixed'])if(el(name))v[name]=Number(el(name).value || 0);
        const r=calculate(v); error.hidden=true;renderOutlook(r);
        animateTotal(Math.abs(r.saving));out('annual',money(Math.abs(r.annual))+(r.saving<0?(en?' higher':' lebih mahal'):(en?' lower':' lebih hemat')));
        const equal=Math.abs(r.saving)<.5;
        out('percent',equal?(en?'No estimated difference':'Tidak ada selisih estimasi'):Math.round(Math.abs(r.saving)/r.petrol*100)+'% '+(r.saving>=0?(en?'lower than RON 92 petrol':'lebih rendah dari bensin RON 92'):(en?'higher than RON 92 petrol':'lebih tinggi dari bensin RON 92')));
        panel.querySelector('.savings-result').classList.toggle('is-costlier',r.saving<0);
        document.querySelectorAll('[data-distance-display],[data-savings-distance]').forEach(s=>s.textContent=v.distance);
        out('verdict',equal?(en?'Estimated monthly costs are the same.':'Estimasi biaya bulanan sama.'):r.saving>=0?(en?'Estimated lower monthly cost with Wedison.':'Estimasi biaya bulanan lebih hemat dengan Wedison.'):(en?'Wedison costs more with these settings.':'Biaya Wedison lebih tinggi dengan pengaturan ini.'));
        out('petrol',money(r.petrol));out('electric',money(r.electric));out('model',m.name);
        out('detail',r.km+' km / '+(en?'month':'bulan')+' · '+(en?'electricity ':'listrik ')+money(r.energy));
        out('petrol-detail',units.format(r.litres)+' L × '+money(v.petrol)+'/L = '+money(r.fuel)+(r.oil?' + '+(en?'oil ':'oli ')+money(r.oil):'')+(r.petrolFixed?' + '+(en?'fixed ':'tetap ')+money(r.petrolFixed):''));
        out('electric-detail',units.format(r.meterKwh)+' kWh × '+units.format(v.electricity)+' Rp/kWh = '+money(r.energy)+(r.electricFixed?' + '+(en?'fixed ':'tetap ')+money(r.electricFixed):''));
        out('oil-status',(r.petrolFixed||r.electricFixed)?(en?'Includes the instalments entered above.':'Termasuk cicilan yang kamu masukkan.'):r.oil?(en?'Includes your oil spending, averaged over 12 months.':'Termasuk biaya oli dari catatanmu, dirata-ratakan 12 bulan.'):(en?'Energy comparison only. Add your oil spending to see its contribution.':'Saat ini menghitung energi saja. Isi biaya oli untuk melihat tambahan selisihnya.'));
        const max=Math.max(r.petrol,r.electric,1);
        for(const [kind,parts] of [['petrol',[r.petrolFixed,r.oil,r.fuel]],['electric',[r.electricFixed,0,r.energy]]]){
          panel.querySelectorAll('[data-cost-column="'+kind+'"] i').forEach((segment,i)=>segment.style.flexBasis=(parts[i]/max*100)+'%');
          const bar=panel.querySelector('.'+kind+'-bar i');if(bar)bar.style.width=parts.reduce((sum,x)=>sum+x,0)/max*100+'%';
        }
      } catch (_) {renderOutlook(null);cancelAnimationFrame(frame);accessible.textContent='';error.textContent=en?'Enter valid values within the limits shown in each field.':'Isi angka yang valid sesuai batas pada setiap kolom.';error.hidden=false;panel.querySelectorAll('[data-cost-column] i').forEach(i=>i.style.flexBasis='0%');for(const n of ['saving','annual','petrol','electric','detail','verdict','percent','petrol-detail','electric-detail','oil-status'])out(n,'');}
    }
    panel.addEventListener('input',update);panel.addEventListener('change',update);update();
  });
})(typeof window==='undefined'?globalThis:window);
