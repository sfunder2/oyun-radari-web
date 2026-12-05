// Desktop dashboard navigation. Existing React routes remain authoritative.
(function(){
  const root=document.documentElement;
  const base='/oyun-radari-web/';
  const links=[
    ['home','⌂','Ana sayfa','Home',''],
    ['all','▦','Oyunlar','Games','?section=all'],
    ['deals','◇','Fırsatlar','Deals','?section=deals'],
    ['fav','♡','İstek listesi','Wishlist','?section=fav'],
    ['calendar','▣','Takvim','Calendar','?section=calendar'],
    ['terminal','↕','Fiyat terminali','Price terminal','?alim=terminal'],
    ['basket','⊞','Akıllı sepet','Smart basket','?alim=basket'],
    ['advisor','✧','Oyun danışmanı','Game advisor','?alim=advisor'],
    ['library','▤','Kütüphane','Library','?alim=library'],
    ['collection','▥','Koleksiyon Pro','Collection Pro','?alim=collection'],
    ['editions','▧','Sürümler','Editions','?alim=editions'],
    ['planner','▣','Oyun planı','Game planner','?alim=planner'],
    ['explore','◈','Radar dergisi','Radar magazine','?alim=explore'],
    ['player','☆','Oyuncu kartı','Player card','?alim=player'],
    ['wishbudget','₺','İstek bütçesi','Wishlist budget','?alim=wishbudget'],
    ['quality','✓','Veri kalitesi','Data quality','?alim=quality'],
    ['display','⚙','Görünüm','Display','?alim=display'],
    ['feed','◎','Alım rehberi','Buying guide','?alim=feed'],
    ['profile','○','Profil','Profile','?section=profile']
  ];
  const mq=matchMedia('(min-width:1200px)');
  let side,signature='';
  function sync(){
    const on=mq.matches&&root.dataset.ui!=='sade'&&root.dataset.theme!=='oled'&&root.dataset.contrast!=='high';
    root.toggleAttribute('data-rd-desktop',on);
    if(!on){side?.remove();side=null;signature='';return;}
    const q=new URLSearchParams(location.search),active=q.get('alim')||q.get('section')||'home',en=root.lang==='en';
    const sig=active+'|'+en;
    if(side?.isConnected&&sig===signature)return;
    signature=sig;
    if(!side?.isConnected){side=document.createElement('nav');side.className='rd-side';document.body.append(side);}
    side.setAttribute('aria-label',en?'Dashboard navigation':'Panel gezinmesi');
    const brand=document.createElement('a');brand.href=base;brand.className='rd-brand';brand.textContent='◉ Oyun Radarı';
    const label=document.createElement('small');label.className='rd-nav-label';label.textContent=en?'EXPLORE':'KEŞFET';
    side.replaceChildren(brand);
    const groups=[
      [en?'EXPLORE':'KEŞFET',['home','all','deals','calendar']],
      [en?'TRACK':'TAKİP',['fav','terminal','basket','advisor']]
    ];
    const byId=Object.fromEntries(links.map(l=>[l[0],l]));
    const mk=([id,icon,tr,eng,url])=>{
      const a=document.createElement('a');a.href=base+url;
      const mark=document.createElement('span');mark.setAttribute('aria-hidden','true');mark.textContent=icon;
      a.append(mark,document.createTextNode(en?eng:tr));
      if(active===id)a.setAttribute('aria-current','page');
      return a;
    };
    const shown=new Set();
    for(const [title,ids] of groups){
      const lab=document.createElement('small');lab.className='rd-nav-label';lab.textContent=title;
      side.append(lab);
      for(const id of ids){shown.add(id);side.append(mk(byId[id]));}
    }
    const rest=links.filter(l=>!shown.has(l[0]));
    const more=document.createElement('details');more.className='rd-more';
    if(rest.some(l=>l[0]===active))more.open=true;
    const sum=document.createElement('summary');sum.textContent=en?'More':'Daha fazla';
    more.append(sum);
    for(const l of rest)more.append(mk(l));
    side.append(more);
    const foot=document.createElement('div');foot.className='rd-side-foot';
    const acc=document.createElement('a');acc.href=base+'?section=profile';acc.textContent=en?'Account':'Hesabım';
    const pv=document.createElement('button');pv.type='button';pv.textContent=en?'Privacy preferences':'Gizlilik tercihleri';
    pv.addEventListener('click',()=>{if(typeof window.radarOpenPrivacy==='function')window.radarOpenPrivacy();else document.querySelector('.rp-footer-link')?.click();});
    foot.append(acc,pv);side.append(foot);
  }
  const start=()=>{sync();mq.addEventListener('change',sync);addEventListener('popstate',sync);new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-ui','data-theme','data-contrast','lang']});let scheduled=false;new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync();});}}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});};
  if(document.body)start();else addEventListener('DOMContentLoaded',start,{once:true});
})();

(function(){
  const root=document.documentElement;
  function apply(){
    let p={};try{p=JSON.parse(localStorage.getItem('radar-display-v1')||'{}')||{};}catch{}
    root.dataset.rdAccent=['violet','blue','amber'].includes(p.accent)?p.accent:'default';
    root.dataset.rdCards=['compact','large'].includes(p.cards)?p.cards:'normal';
    root.dataset.rdHand=p.hand==='left'?'left':'right';
    root.toggleAttribute('data-rd-large',p.large===true);
  }
  apply();addEventListener('radar:display',apply);addEventListener('storage',e=>{if(e.key==='radar-display-v1')apply();});
})();
