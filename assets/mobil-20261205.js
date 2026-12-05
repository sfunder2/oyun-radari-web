// Mobil radar panosu: Klasik temada telefon düzeni için ayar bayrağı + menüde görünüm anahtarı.
// React düğümleri silinmez/taşınmaz; yalnız kardeş düğüm eklenir.
(function(){
  const root=document.documentElement;
  const mq=matchMedia('(max-width:700px)');
  const en=()=>root.lang==='en';
  function sync(){
    const on=mq.matches&&root.dataset.ui!=='sade'&&root.dataset.theme!=='oled'&&root.dataset.contrast!=='high';
    if(root.hasAttribute('data-rd-mobile')!==on)root.toggleAttribute('data-rd-mobile',on);
  }
  function look(){
    const panel=document.querySelector('.menu-panel');
    if(!panel||panel.querySelector('.mx-look'))return;
    const sw=[...document.querySelectorAll('.vv-modeswitch button')];
    if(sw.length<2)return;
    const wrap=document.createElement('div');wrap.className='mx-look';
    const lab=document.createElement('small');lab.textContent=en()?'Appearance':'Görünüm';
    const row=document.createElement('div');row.setAttribute('role','group');row.setAttribute('aria-label',lab.textContent);
    [[en()?'Classic':'Klasik','klasik',0],[en()?'Simple':'Sade','sade',1]].forEach(([t,k,i])=>{
      const b=document.createElement('button');b.type='button';b.textContent=t;
      b.setAttribute('aria-pressed',String((root.dataset.ui||'klasik')===k));
      b.onclick=()=>{const t0=document.querySelectorAll('.vv-modeswitch button')[i];t0&&t0.click();};
      row.append(b);
    });
    wrap.append(lab,row);panel.append(wrap);
  }
  const start=()=>{
    sync();mq.addEventListener('change',sync);
    new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-ui','data-theme','data-contrast']});
    let s=false;
    new MutationObserver(()=>{if(!s){s=true;requestAnimationFrame(()=>{s=false;look();});}}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});
  };
  if(document.body)start();else addEventListener('DOMContentLoaded',start,{once:true});
})();
