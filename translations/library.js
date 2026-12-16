// 首页和总目使用相同的文件路径规则、书目顺序与详情弹窗。
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const root=document.currentScript.dataset.root||'';
const books=(window.YZ_TRANSLATIONS||[]).map(d=>({
 ...d, pdf:d.pdf&&root+d.pdf, epub:d.epub&&root+d.epub
})).sort((a,b)=>Number(!!fileLink(b))-Number(!!fileLink(a)));
const covers=Object.fromEntries(books.filter(d=>d.cover).map(d=>[d.id,root+'translations/covers/'+d.cover]));
function fileLink(d){return d.pdf||d.epub}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function bookNames(t){
  return escapeText(t).replace(/《[^《》]{1,7}》|〈[^〈〉]{1,7}〉|“[^“”]{1,6}”/gu,'<span style="white-space:nowrap">$&</span>');
}
function archiveNote(d){
  return d.archiveNote?'<span class="archive-note">'+escapeText(d.archiveNote)+'</span>':'';
}
function detail(d){
  const reader=$('#reader');
  $('#kind').textContent=d.epub?'译著 · EPUB 电子书':d.pdf?(d.type==='article'?'译文 · 全文阅读':'译著 · 全文阅读'):d.type==='book'?'译著提要':'译文导读';
  $('#title').innerHTML=bookNames(d.title.replace(/^【.*?】/,''));
  $('.source').hidden=!d.originalTitle;
  $('.source').textContent=d.originalTitle||'';
  $('.byline').textContent=d.type?[d.author,d.year,(d.status||'译校中').split(' · ').pop()].join('　·　'):[d.date,d.tag||d.category].join('　·　');
  const panel=$('#pdf-info');
  panel.replaceChildren();
  panel.hidden=!fileLink(d);
  reader.classList.toggle('has-pdf',!!fileLink(d));
  if(fileLink(d)){
    const url=escapeText(fileLink(d));
    $('#title').innerHTML=bookNames(d.title).replace(/公羊传|谷梁传/g,'<span style="white-space:nowrap">$&</span>');
    $('.byline').innerHTML=[d.author,d.edition].filter(Boolean).map(t=>'<span>'+escapeText(t)+'</span>').join('')+archiveNote(d);
    if(d.epub){
      const download='download="'+escapeText(d.title.replace(/^《(.+)》$/,'$1'))+'.epub" href="'+url+'"';
      panel.innerHTML='<a class="front" '+download+'><img alt="'+escapeText(d.title)+'封面" src="'+covers[d.id]+'"></a>'+
      '<div class="controls"><a class="primary" '+download+'>下载 EPUB ↓</a><span>EPUB　·　'+escapeText(d.size||'')+'</span></div>';
    }else panel.innerHTML='<a class="front" href="'+url+'" target="_blank" rel="noopener" aria-label="打开 PDF 封面"><img alt="'+escapeText(d.title)+'封面" src="'+covers[d.id]+'"></a>'+
      '<div class="controls"><a class="primary" target="_blank" rel="noopener" href="'+url+'">阅读 PDF <svg aria-hidden="true"><use href="#arrow"/></svg></a>'+
      '<a download="'+escapeText(d.title.replace(/^《(.+)》$/,'$1'))+'.pdf" href="'+url+'">下载 PDF <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2v13M6 10l6 6 6-6M3 16v5h18v-5"/></svg></a>'+
      '<span>'+(d.type==='article'?'中文译文':'中文全译本')+'　·　'+d.pages+' 页　·　'+escapeText(d.size||'')+'</span></div>';
  }
  $('.prose').innerHTML=d.content||escapeText(d.summary||'');
  if(d.pdf&&d.chapters){
    const contents=document.createElement('details');
    contents.innerHTML='<summary>分章阅读</summary>'+d.chapters.map(([p,name])=>
      '<a href="'+escapeText(fileLink(d))+'#page='+p+'" target="_blank" rel="noopener"><span>'+bookNames(name)+'</span><small>PDF '+p+'</small></a>').join('');
    $('.prose').append(contents);
  }
  if(!covers[d.id])panel.querySelector('.front')?.remove();
  if(!reader.open)reader.showModal();
  reader.scrollTop=0;
}
window.YZLibrary={books,covers,detail,fileLink,escapeText,archiveNote,bookNames};
})();
