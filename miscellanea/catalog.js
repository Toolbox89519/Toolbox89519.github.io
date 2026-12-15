(()=>{
'use strict';
const area=document.querySelector('[data-museum]');
if(!area)return;
const base=area.dataset.museum, items=window.MISC;
const $=s=>area.querySelector(s), $$=s=>[...area.querySelectorAll(s)];
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=x=>base+(x.folder? x.folder+'/'+(location.protocol==='file:'?'index.html':''):'item.html?id='+encodeURIComponent(x.id));
const num=x=>x.id.replace(/^M/,'M–'), date=x=>x.collected||x.added||'', stamp=x=>date(x)?(x.collected?'收藏于 ':'收录于 ')+date(x).replaceAll('-','.'):'';
const arrow='<svg class="mx-out" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M5 4h15v15"/></svg>';
const store={read(k,def){try{return JSON.parse(localStorage.getItem('mx-'+k))??def}catch{return def}},write(k,x){try{localStorage.setItem('mx-'+k,JSON.stringify(x))}catch{}}};
function shuffle(from,current){
 if(!from.length)return;
 let recent=store.read('seen',[]).filter(id=>from.some(x=>x.id===id));
 let pool=from.filter(x=>!recent.includes(x.id)&&x.id!==current);
 if(!pool.length){recent=[];pool=from.filter(x=>x.id!==current)}
 const x=pool.length?pool[Math.floor(Math.random()*pool.length)]:from[0];
 if(current&&from.some(x=>x.id===current)&&!recent.includes(current))recent.push(current);
 store.write('seen',[...recent,x.id]);location.href=url(x)
}
function pick(button,fn){
 button.addEventListener('click',()=>{
   if(button.classList.contains('rolling'))return;
   button.classList.add('rolling');
   setTimeout(()=>{button.classList.remove('rolling');fn()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:400);
 })
}
window.Cabinet={items,base,esc,url,num,stamp,store,shuffle,pick,arrow};
if(!$('.mx-grid'))return;
const home=area.id==='miscellanea', params=new URLSearchParams(location.search);
const search=$('.mx-search'),sort=$('.mx-sort'),views=$$('.mx-view');
const kinds=[...new Set(items.map(x=>x.category))];
let kind=!home&&kinds.includes(params.get('type'))?params.get('type'):'', timeline=!home&&params.get('view')==='years',filtered=[];
if(search)search.value=params.get('q')||'';
if(sort&&params.get('sort')==='old')sort.value='old';
const list=$('.mx-grid');
const category=$('.mx-filters');
category.innerHTML=['',...kinds].map(c=>'<button type="button" data-kind="'+esc(c)+'">'+esc(c||'全部')+'</button>').join('');
category.hidden=kinds.length<2;
category.onclick=e=>{const b=e.target.closest('button');if(b){kind=b.dataset.kind;render()}};
function render(){
 const query=(search?.value||'').trim().toLowerCase().split(/\s+/);
 filtered=items.filter(x=>(!kind||x.category===kind)&&query.every(q=>[x.title,x.category,x.summary,x.tags,x.note,x.period,x.id,date(x)].join(' ').toLowerCase().includes(q)));
 filtered.sort((a,b)=>((home?b.added:date(b))||'').localeCompare((home?a.added:date(a))||'')||b.id.localeCompare(a.id));
 if(sort?.value==='old')filtered.reverse();
 if(!home){
   const p=new URLSearchParams();
   if(search.value.trim())p.set('q',search.value.trim());
   if(kind)p.set('type',kind);
   if(timeline)p.set('view','years');
   if(sort.value==='old')p.set('sort','old');
   if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
   $('.mx-count').textContent='共 '+filtered.length+' 件';
 }
 $$('.mx-filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 views.forEach(b=>b.setAttribute('aria-pressed',timeline===(b.dataset.view==='years')));
 $('.mx-random').disabled=!filtered.length;
 list.classList.toggle('mx-years',timeline);
 const shown=home?filtered.slice(0,6):filtered;
 list.dataset.count=shown.length;
 let year='';
 list.innerHTML=shown.map(x=>{
   const path=esc(url(x)),title=esc(x.title).replaceAll('基督教','<span class="mx-word">基督教</span>'),cat=esc(x.category),when=esc(stamp(x)),number=esc(num(x));
   if(timeline){
     const y=date(x).slice(0,4)||'未注明日期';
     const h=y===year?'':'<h3>'+esc(y)+'</h3>';year=y;
     return h+'<a class="mx-entry" href="'+path+'"><small>'+when+'</small><span>'+title+'</span><i>'+cat+'</i>'+arrow+'</a>'
   }
   const img=x.cover||(x.folder?x.folder+'/cover.svg':'');
   const graphic=img?'<img loading="lazy" src="'+esc(base+img)+'" alt="">':'<span class="mx-plain">'+cat+'<em>'+number+'</em></span>';
   return '<a href="'+path+'" class="mx-card"><div class="mx-cover">'+graphic+'</div><div class="mx-copy"><div class="mx-id">'+cat+'<em>'+number+'</em></div><h3>'+title+'</h3><p>'+esc(x.summary)+'</p><div class="mx-tail"><small>'+when+'</small>'+arrow+'</div></div></a>'
 }).join('')||'<p class="mx-empty">没有相符的藏品。<button type="button">清除筛选</button></p>';
 if(!shown.length)$('.mx-empty button').onclick=()=>{kind='';if(search)search.value='';render()};
 if(home)$('.mx-all').href=base+'index.html';
}
if(search)search.oninput=render;
if(sort)sort.onchange=render;
views.forEach(b=>b.onclick=()=>{timeline=b.dataset.view==='years';render()});
pick($('.mx-random'),()=>shuffle(filtered));
render();
})();
