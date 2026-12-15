(()=>{
'use strict';
const {items,base,esc,url,num,stamp,store,shuffle,pick}=window.Cabinet;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],id=s=>document.getElementById(s);
const params=new URLSearchParams(location.search);
const x=items.find(t=>t.id===(document.body.dataset.id||params.get('id')));
if(!x){
 $('.mx-reading').innerHTML='<p class="mx-empty">没有找到这件藏品。<a href="index.html">返回全部收藏</a></p>';
 $('.mx-actions').innerHTML='<a href="index.html">全部收藏</a>';return;
}
const siblings=[...items].sort((a,b)=>a.id.localeCompare(b.id));
const index=siblings.indexOf(x);
$('.neighbours').innerHTML=[[-1,'← 上一件'],[0,'全部收藏'],[1,'下一件 →']].map(([n,label])=>{
 const d=siblings[index+n];return n===0?'<a href="'+base+'index.html">'+label+'</a>':d?'<a title="'+esc(d.title)+'" href="'+esc(url(d))+'">'+label+'</a>':'<span></span>'
}).join('');
document.title=x.title+' · 杂俎 · 元知心史';
$('.eyebrow').textContent=num(x)+'　 /　'+x.category;
$('.mx-facts').textContent=[x.period&&'原件年代 '+x.period,stamp(x),x.collected&&x.added&&'收录于 '+x.added.replaceAll('-','.')].filter(Boolean).join('　·　');
$('.pdf-save').download=x.title+'.pdf';
if(!document.body.dataset.id){
 $('h1').textContent=x.title;
 $('.file-description').textContent=x.summary||'';
 for(const a of all('.pdf-read,.pdf-save')){
   if(x.pdf)a.href=x.pdf;else a.hidden=true
 }
 if(x.link&&/^https?:\/\//i.test(x.link)){
  const a=$('.pdf-read');a.hidden=false;a.href=x.link;a.textContent='访问原站 ↗'
 }
}
if(x.note){
 $('.mx-note').hidden=false;$('.mx-note p').textContent=x.note;
 const a=document.createElement('a');a.href='#remarks';a.textContent='我的按语 ↓';$('.mx-note').id='remarks';$('.mx-access').prepend(a)
}
pick($('.mx-random'),()=>shuffle(items,x.id));
let timer;
function announce(t){const el=$('.toast');clearTimeout(timer);el.hidden=false;el.textContent=t;timer=setTimeout(()=>el.hidden=true,2000)}
const toc=id('toc'),leaves=all('.leaf'),wide=matchMedia('(min-width:1180px)'),motion=matchMedia('(prefers-reduced-motion:reduce)');

const opts=id('settings'),btn=id('font-key'),tocKey=id('toc-key');
const targets=all('.leaf,.question,#remarks');
const progress=$('.progress');
let current=null,single=false,activePiece=0;
const links=new Map();
let lastGroup='',section=toc;
toc.innerHTML='<div class="toc-title">目录 <em>Contents</em></div>';
for(const [i,leaf] of leaves.entries()){
 const g=leaf.dataset.group;
 if(g&&g!==lastGroup){
  if(leaf.classList.contains('year'))section=toc;
  else{
   section=document.createElement('details');
   const title=document.createElement('summary');title.textContent=g;
   section.append(title);toc.append(section);
   section.open=i===1;
  }
  lastGroup=g;
 }
 const a=document.createElement('a');a.href='#'+leaf.id;a.textContent=leaf.dataset.label;a.title=leaf.dataset.label;
 a.onclick=e=>{setPanel(toc,false);if(single){e.preventDefault();showPiece(i);go(leaf)}};
 section.append(a);links.set(leaf,a);
}
if(!leaves.length){tocKey.hidden=true;toc.hidden=true;$('.mx-layout').classList.add('plain');btn.hidden=!!$('.sheet')}
function setPanel(panel,open){
 if(panel===toc)toc.classList.toggle('shown',open);else opts.hidden=!open;
 (panel===toc?tocKey:btn).setAttribute('aria-expanded',String(open));
}
function showTocKey(){tocKey.hidden=!leaves.length||wide.matches;if(wide.matches)setPanel(toc,false)}
showTocKey();wide.addEventListener('change',showTocKey);
btn.onclick=()=>{setPanel(toc,false);setPanel(opts,opts.hidden)};
tocKey.onclick=()=>{setPanel(opts,false);setPanel(toc,!toc.classList.contains('shown'))};
document.addEventListener('click',e=>{
 if(!toc.contains(e.target)&&!tocKey.contains(e.target))setPanel(toc,false);
 if(!opts.contains(e.target)&&!btn.contains(e.target))setPanel(opts,false);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!opts.hidden)btn.focus();else if(toc.classList.contains('shown'))tocKey.focus();setPanel(toc,false);setPanel(opts,false)}});
const defaults={size:18,leading:'1.95',family:'serif'};
let pref={...defaults,...store.read('format',{})};
function format(){
 const r=document.documentElement.style;
 r.setProperty('--reading-size',pref.size+'px');r.setProperty('--leading',pref.leading);
 r.setProperty('--reading-family',({kai:'KaiTi,STKaiti,Kaiti SC,serif',serif:'var(--serif)',sans:'system-ui,sans-serif'})[pref.family]);
 $('output').textContent=pref.size;id('leading').value=pref.leading;id('family').value=pref.family;
 store.write('format',pref)
}
format();
all('[data-size]').forEach(b=>b.onclick=()=>{pref.size=Math.min(28,Math.max(14,pref.size+Number(b.dataset.size)));format()});
for(const name of ['leading','family'])id(name).onchange=e=>{pref[name]=e.target.value;format()};
id('reset').onclick=()=>{pref={...defaults};format()};
function go(el){
 history.replaceState(null,'','#'+el.id);el.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
}
const questions=all('.question');
if(id('random-q'))id('random-q').onclick=()=>{
 const pool=questions.filter(q=>q!==current&&q.id!==location.hash.slice(1));go(pool[Math.floor(Math.random()*pool.length)])
};
function showPiece(i){
 activePiece=i;leaves.forEach((leaf,j)=>leaf.hidden=single&&i!==j);
 id('pieces').hidden=!single;id('prev-piece').disabled=i===0;id('next-piece').disabled=i===leaves.length-1;
 $('#pieces span').textContent=(i+1)+' / '+leaves.length;
 id('single').setAttribute('aria-pressed',String(single));
 id('single').textContent=single?'连续阅读':'分篇阅读';
}
if(id('single')){
 id('single').onclick=()=>{single=!single;showPiece(Math.max(0,leaves.indexOf(current)));go(leaves[activePiece])};
 for(const [n,k] of [[-1,'prev-piece'],[1,'next-piece']])id(k).onclick=()=>{showPiece(activePiece+n);go(leaves[activePiece])};
 addEventListener('hashchange',()=>{const el=id(location.hash.slice(1));if(single&&leaves.includes(el)){showPiece(leaves.indexOf(el));el.scrollIntoView()}})
}
all('.mx-prose h2,.mx-prose p,.mx-prose h3,.mx-prose .matrix').forEach((el,i)=>{if(!el.id)el.id='line-'+(i+1)});
const posKey='resume-'+x.id,last=store.read(posKey,null),resume=id('continue');
if(last&&id(last.id)&&!location.hash){
 resume.hidden=false;
 resume.onclick=()=>{
  resume.hidden=true;
  const el=id(last.id);
  if(single&&el.closest('.leaf'))showPiece(leaves.indexOf(el.closest('.leaf')));
  const aim=el.getBoundingClientRect().top+scrollY+el.offsetHeight*last.fraction-86;
  window.scrollTo({top:aim,behavior:'instant'})
 };
}
function remember(){
 if(!current||scrollY<160)return;
 const anchor=all('.mx-prose h2,.mx-prose p,.mx-prose h3,.mx-prose .matrix').filter(el=>el.offsetHeight).findLast(el=>el.getBoundingClientRect().top<=88)||current;
 const r=anchor.getBoundingClientRect();
 const saved=anchor.id;
 if(saved)store.write(posKey,{id:saved,fraction:Math.max(0,Math.min(.99,(86-r.top)/Math.max(1,r.height)))})
}
function track(){
 const distance=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(distance||1)))+')';
 const active=targets.findLast(e=>!e.hidden&&e.getBoundingClientRect().top<=115);
 if(active===current)return;
 current=active;
 const leaf=active?.closest('.leaf');
 links.forEach((link,el)=>{
  if(el===leaf){
   link.setAttribute('aria-current','location');
   const group=link.closest('details');if(group)group.open=true;
   if(!toc.matches(':hover')){
    const r=link.getBoundingClientRect(),t=toc.getBoundingClientRect();
    if(r.bottom>t.bottom||r.top<t.top)toc.scrollTop+=r.top-t.top-t.height/3
   }
  }else link.removeAttribute('aria-current')
 })
}
let tick;
addEventListener('scroll',()=>{track();clearTimeout(tick);tick=setTimeout(remember,600)},{passive:true});
addEventListener('pagehide',remember);addEventListener('resize',track);addEventListener('load',track);track();
id('share').onclick=async()=>{
 const share=new URL(location.href);share.hash=current?.id||location.hash;
 try{await navigator.clipboard.writeText(share.href);announce('链接已复制')}catch{prompt('复制当前链接',share.href)}
};
if(id('zoom')){
 const dialog=id('zoom'),view=$('#zoom section'),img=$('#zoom img');
 let factor=1,drag;
 function scale(delta){
  factor=delta===0?1:Math.max(1,Math.min(6,factor+delta*.5));
  img.style.width=Math.min(view.clientWidth-22,(view.clientHeight-22)*.707)*factor+'px'
 }
 $('.sheet').onclick=()=>{dialog.showModal();scale(0)};
 id('closeZoom').onclick=()=>dialog.close();
 all('[data-zoom]').forEach(b=>b.onclick=()=>scale(+b.dataset.zoom));
 img.draggable=false;
 view.onpointerdown=e=>{if(e.pointerType==='touch')return;view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.scrollLeft,view.scrollTop]};
 view.onpointermove=e=>{if(drag)view.scrollTo(drag[2]-e.clientX+drag[0],drag[3]-e.clientY+drag[1])};
 view.onlostpointercapture=()=>drag=null;
 addEventListener('resize',()=>{if(dialog.open)scale(0)})
}
})();
