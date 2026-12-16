(()=>{
'use strict';
const {books,covers,fileLink,escapeText:esc,detail}=window.YZLibrary;
const $=selector=>document.querySelector(selector);
const list=$('#list'),query=$('#q'),sort=$('#order'),dialog=$('#reader');
const filters=[...document.querySelectorAll('.filters button')];
const names={all:'全部',book:'译著',article:'译文',pending:'译校中'};
const plain=d=>d.title.replace(/^《(.+)》$/,'$1').replaceAll('〈','《').replaceAll('〉','》');
const clean=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'');
const haystack=new Map(books.map(d=>[d,clean([d.title,d.originalTitle,d.author,d.shortAuthor,d.edition,d.keywords,d.summary,d.archiveNote,d.content?.replace(/<[^>]+>/g,' '),d.chapters?.map(c=>c[1]).join(' ')].join('|'))]));
const collate=new Intl.Collator('zh-CN',{numeric:true,ignorePunctuation:true});
const readIcon='<svg aria-hidden="true"><use href="#arrow"/></svg>';
const downIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2v13m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>';
let type='all';
if(location.protocol!=='file:'){
 $('.brand').href='../';
 document.querySelectorAll('.return,footer a:first-child').forEach(a=>a.href='../#translations')
}
$('#count').innerHTML='译著 <b>'+books.filter(d=>d.type==='book').length+'</b> 部<i></i>译文 <b>'+books.filter(d=>d.type==='article').length+'</b> 篇<i></i>其中 <b>'+books.filter(d=>!fileLink(d)).length+'</b> 部译校中';
function row(d){
 const ready=!!fileLink(d),title=esc(plain(d)),hash='#'+encodeURIComponent(d.id);
 const ext=d.epub?'EPUB':'PDF',url=esc(fileLink(d)||'');
 const download='href="'+url+'" download="'+title+'.'+ext.toLowerCase()+'"';
 const read='href="'+url+'" target="_blank" rel="noopener"';
 const info='href="'+hash+'" class="info" aria-haspopup="dialog"';
 const action=d.pdf?read:d.epub?download:info;
 const image=covers[d.id]?'<img loading="lazy" decoding="async" style="aspect-ratio:'+(d.ratio||.707)+'" alt="" src="'+esc(covers[d.id])+'">':
  '<span class="cloth"><svg aria-hidden="true"><use href="#sun"/></svg><span>'+names[d.type]+'</span></span>';
 const meta=[names[d.type],ready?ext:'译校中',d.pages?d.pages+' 页':'',d.size].filter(Boolean).map(esc).join('<i></i>');
 const actions=(d.pdf?'<a class="read" '+read+'>在线阅读 '+readIcon+'</a>':'')+
  (ready?'<a class="download" '+download+'>下载 '+ext+' '+downIcon+'</a>':'')+
  '<a '+info+'>内容提要<span aria-hidden="true">＋</span></a>';
 return '<div class="item" data-id="'+d.id+'"><div class="cover"><a '+action+' aria-label="'+(d.pdf?'阅读':d.epub?'下载':'查看')+title+'">'+image+'</a></div>'+
  '<div class="desc"><h2><a '+action+'>'+title+'</a></h2>'+
  (d.originalTitle?'<p class="original" dir="auto">'+esc(d.originalTitle)+'</p>':'')+
  '<p class="author">'+esc(d.author||d.shortAuthor||'')+'</p>'+
  (d.archiveNote?'<p class="note">'+esc(d.archiveNote)+'</p>':'')+
  '<div class="meta">'+meta+'</div></div><div class="actions">'+actions+'</div></div>'
}
function render(){
 const tokens=query.value.trim().split(/\s+/).map(clean).filter(Boolean);
 const chosen=books.filter(d=>(type==='all'||type===d.type||(type==='pending'&&!fileLink(d)))&&tokens.every(t=>haystack.get(d).includes(t)));
 chosen.sort((a,b)=>{
  const ready=Number(!!fileLink(b))-Number(!!fileLink(a));
  if(ready)return ready;
  if(sort.value==='title')return collate.compare(plain(a),plain(b));
  if(sort.value==='recent')return 0;
  if(!a.pages||!b.pages)return Number(!!b.pages)-Number(!!a.pages);
  return (a.pages-b.pages)*(sort.value==='long'?-1:1)
 });
 filters.forEach(f=>f.setAttribute('aria-pressed',String(f.dataset.type===type)));
 $('.notice').hidden=type==='all'&&!query.value&&sort.value==='recent';
 $('#result').textContent=chosen.length?'共 '+chosen.length+' 条':'没有匹配的译作，请换一个关键词。';
 list.innerHTML=chosen.map(row).join('');
}
function restore(){
 const p=new URLSearchParams(location.search);
 type=filters.some(b=>b.dataset.type===p.get('type'))?p.get('type'):'all';
 query.value=p.get('q')||'';
 sort.value=[...sort.options].some(o=>o.value===p.get('sort'))?p.get('sort'):'recent';
 render()
}
function update(){
 const url=new URL(location.href);
 for(const [key,value] of [['type',type==='all'?'':type],['q',query.value],['sort',sort.value==='recent'?'':sort.value]]){
  if(value)url.searchParams.set(key,value);else url.searchParams.delete(key)
 }
 try{history.replaceState(null,'',url)}catch{}
 render()
}
filters.forEach(f=>f.onclick=()=>{type=f.dataset.type;update()});
query.oninput=sort.onchange=update;
$('#reset').onclick=()=>{query.value='';type='all';sort.value='recent';update();query.focus({preventScroll:true})};
function view(){
 const d=books.find(x=>'#'+encodeURIComponent(x.id)===location.hash);
 if(d)detail(d);else if(dialog.open)dialog.close()
}
list.addEventListener('click',e=>{
 const a=e.target.closest('.info');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();history.pushState({reading:true},'',a.hash);view()
});
function close(){
 if(history.state?.reading){history.back();return}
 history.replaceState(null,'',location.href.split('#')[0]);dialog.close()
}
dialog.querySelector('.close').onclick=close;
dialog.oncancel=e=>{e.preventDefault();close()};
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close()
};
addEventListener('hashchange',view);
restore();view();
})();
