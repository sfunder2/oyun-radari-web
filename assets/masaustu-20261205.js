// Masaüstü Oyunlar sayfası: sade "radar panosu" (platform seçici, 5 popüler kapak, 2 sütun kompakt listeler).
// Veri: uygulamanın kendi search_market RPC'si (gateway, global fetch üzerinden). React düğümleri silinmez/taşınmaz; yalnız kardeş düğüm eklenir.
(function(){
  const root=document.documentElement;
  const SB='https://dsosckshigzijnsxmlwh.supabase.co/rest/v1/rpc/search_market';
  const base='/oyun-radari-web/';
  const T={
    tr:{all:'Tümü',pc:'PC',xbox:'Xbox',ps:'PlayStation',switch:'Switch',pop:'En popüler oyunlar',fresh:'Yeni fırsatlar',best:'En iyi fırsatlar',top:'Yüksek puanlı indirimler',cheap:'En ucuzlar',all2:'Tümünü gör',ago:['şimdi','dk önce','sa önce','gün önce'],aria:'Platform'},
    en:{all:'All platforms',pc:'PC',xbox:'Xbox',ps:'PlayStation',switch:'Switch',pop:'Most popular games',fresh:'New deals',best:'Best deals',top:'Top-rated discounts',cheap:'Cheapest',all2:'See all',ago:['now','m ago','h ago','d ago'],aria:'Platform'}
  };
  const STORE={steam:'Steam',gog:'GOG',epic:'Epic Games',xbox:'Xbox',playstation:'PlayStation Store',ps:'PlayStation Store',switch:'Nintendo eShop',humble:'Humble',fanatical:'Fanatical'};
  const group=p=>{p=String(p||'').toLowerCase();if(p.includes('xbox'))return'xbox';if(p.startsWith('play')||p==='ps'||p.startsWith('ps'))return'ps';if(p.includes('switch')||p.includes('nintendo'))return'switch';return'pc'};
  const sym={TRY:'₺',USD:'$',EUR:'€',GBP:'£'};
  const money=(v,c)=>{if(v==null)return'';if(Number(v)===0)return root.lang==='en'?'Free':'Ücretsiz';const n=Number(v).toLocaleString(root.lang==='en'?'en-US':'tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});return(sym[c]||'')+n+(sym[c]?'':' '+(c||''))};
  const ago=(iso,t)=>{const m=Math.max(0,(Date.now()-new Date(iso))/6e4);if(!isFinite(m))return'';if(m<2)return t.ago[0];if(m<60)return Math.round(m)+' '+t.ago[1];if(m<1440)return Math.round(m/60)+' '+t.ago[2];return Math.round(m/1440)+' '+t.ago[3]};
  let data=null,loading=false,plat='all';
  const STORE_FOR={all:'all',pc:'steam',xbox:'xbox',ps:'playstation',switch:'switch'};
  const storeSel=()=>document.querySelector('.simple-primary-filters select');
  const groupOfStore=v=>v==='all'||!v?'all':v==='xbox'?'xbox':v==='playstation'?'ps':v==='switch'?'switch':'pc';
  function pushToCatalog(k){
    const sel=storeSel();if(!sel)return;
    const v=STORE_FOR[k];if(sel.value===v)return;
    const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;
    setter.call(sel,v);sel.dispatchEvent(new Event('change',{bubbles:true}));
  }
  document.addEventListener('change',e=>{
    if(e.target!==storeSel())return;
    const g=groupOfStore(e.target.value);
    if(g!==plat){plat=g;if(cache[g]){data=cache[g];render();}else{render();load();}}
  },true);
  const ph=(im,cls,name)=>{im.onerror=()=>{const d=el('span',cls+' rd-ph',(name||'?').trim().charAt(0).toUpperCase());im.replaceWith(d)}};
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const cache={};
  async function load(){
    if(loading)return;
    const k=plat;
    if(cache[k]){data=cache[k];render();return;}
    loading=true;
    const market=STORE_FOR[k]||'all';
    const call=body=>fetch(SB,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({market,query_text:'',page_number:0,filter_options:{},...body})}).then(r=>r.ok?r.json():{items:[]}).then(j=>j.items||[]).catch(()=>[]);
    const [pop,deals]=await Promise.all([call({page_size:60,deals_only:false,sort_order:'score'}),call({page_size:240,deals_only:true,sort_order:'score'})]);
    cache[k]={pop:pop.filter(x=>x.image),deals:deals.filter(x=>x.price!=null&&x.discount_percent>0)};
    loading=false;
    if(k===plat){data=cache[k];render();}else load();
  }
  const uniq=(list)=>{const s=new Set();return list.filter(x=>{const k=x.title_key||x.name;if(s.has(k))return false;s.add(k);return true})};
  function row(x,t){
    const a=el('a','rd-row');a.href=x.url||base;a.target='_blank';a.rel='noopener';
    const im=el('img','rd-row-img');im.loading='lazy';im.alt='';im.src=x.image||'';ph(im,'rd-row-img',x.name);
    const mid=el('span','rd-row-mid');mid.append(el('b','',x.name),el('small','',(STORE[String(x.platform).toLowerCase()]||x.platform||'')+(x.checked_at?' · '+ago(x.checked_at,t):'')));
    const end=el('span','rd-row-end');end.append(el('em','rd-badge','-%'+Math.round(x.discount_percent)),el('strong','',money(x.price,x.currency)));
    a.append(im,mid,end);return a;
  }
  function block(title,items,t,cls){
    const s=el('section','rd-block '+(cls||''));const h=el('h3','',title);s.append(h);
    const box=el('div','rd-list');for(const x of items)box.append(row(x,t));s.append(box);return s;
  }
  function render(){
    const host=document.querySelector('.rd-board');if(!host||!data)return;
    const t=T[root.lang==='en'?'en':'tr'];
    const f=l=>plat==='all'?l:l.filter(x=>group(x.platform)===plat);
    host.replaceChildren();
    const bar=el('div','rd-plat');bar.setAttribute('role','radiogroup');bar.setAttribute('aria-label',t.aria);
    for(const k of['all','pc','xbox','ps','switch']){
      const b=el('button','',t[k]);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(plat===k));
      b.onclick=()=>{plat=k;pushToCatalog(k);if(cache[k]){data=cache[k];render();}else{render();load();}};bar.append(b);
    }
    host.append(bar);
    const pop=uniq(f(data.pop)).slice(0,5);
    if(pop.length){
      const s=el('section','rd-pop');s.append(el('h3','',t.pop));
      const g=el('div','rd-pop-grid');
      pop.forEach((x,i)=>{
        const a=el('a','rd-pop-card');a.href=x.url||base;a.target='_blank';a.rel='noopener';
        const im=el('img','');im.loading='lazy';im.alt='';im.src=x.image;ph(im,'rd-pop-img',x.name);
        const rank=el('span','rd-rank','#'+(i+1));
        const body=el('span','rd-pop-body');body.append(el('b','',x.name));
        const p=el('small','');p.textContent=money(x.price,x.currency)+(x.discount_percent>0?'  -%'+Math.round(x.discount_percent):'');body.append(p);
        a.append(im,rank,body);g.append(a);
      });
      s.append(g);host.append(s);
    }
    const d=uniq(f(data.deals));
    const fresh=[...d].sort((a,b)=>new Date(b.checked_at)-new Date(a.checked_at)).slice(0,8);
    const best=[...d].sort((a,b)=>b.discount_percent-a.discount_percent||(b.best_score||0)-(a.best_score||0)).slice(0,8);
    const top=[...d].filter(x=>x.best_score).sort((a,b)=>b.best_score-a.best_score).slice(0,8);
    const cheap=[...d].filter(x=>x.currency==='TRY'||x.currency==='USD').sort((a,b)=>(a.currency==='USD'?a.price*40:a.price)-(b.currency==='USD'?b.price*40:b.price)).slice(0,8);
    const grid=el('div','rd-blocks');
    for(const [ti,it] of[[t.fresh,fresh],[t.best,best],[t.top,top],[t.cheap,cheap]])if(it.length)grid.append(block(ti,it,t));
    host.append(grid);
    root.setAttribute('data-rd-board','1');
  }
  function sync(){
    if(!root.hasAttribute('data-rd-desktop')){root.removeAttribute('data-rd-board');return;}
    const q=new URLSearchParams(location.search),sec=q.get('section');
    const okPage=!q.get('alim')&&(!sec||sec==='all');
    if(!okPage){document.querySelector('.rd-board')?.remove();root.removeAttribute('data-rd-board');return;}
    const home=document.querySelector('section.kh-home, .hs-home');
    const cs=document.querySelector('.csearch');
    if(!home||!cs){return;}
    if(!document.querySelector('.rd-board')){
      const host=el('div','rd-board');host.setAttribute('aria-live','polite');
      const sel0=storeSel();if(sel0)plat=groupOfStore(sel0.value);
      cs.insertAdjacentElement('afterend',host);
      if(cache[plat]){data=cache[plat];render();}else load();
    }
  }
  const start=()=>{sync();let s=false;new MutationObserver(()=>{if(!s){s=true;requestAnimationFrame(()=>{s=false;sync();});}}).observe(document.getElementById('root')||document.body,{childList:true,subtree:true});};
  if(document.body)start();else addEventListener('DOMContentLoaded',start,{once:true});
})();
