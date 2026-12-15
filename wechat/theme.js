
// 在绘制页面前读取偏好，未手动选择时跟随系统。
(() => {
  const root=document.documentElement, key='yuanzhi-theme';
  const system=matchMedia('(prefers-color-scheme: dark)');
  const color=document.querySelector('meta[name="theme-color"]');
  let preference;
  function sync(){
    const dark=root.dataset.theme==='dark';
    const button=document.querySelector('.theme-switch');
    if(button){
      button.title=dark?'切换至浅色模式':'切换至深色模式';
      button.setAttribute('aria-label',button.title);
    }
  }
  function apply(){
    const mode=preference || (system.matches?'dark':'light');
    root.dataset.theme=mode;
    color.content=mode==='dark'?'#181715':'#f8f6ef';
    sync();
  }
  function restore(){
    try{
      const saved=localStorage.getItem(key);
      preference=['light','dark'].includes(saved)?saved:null;
    }catch{}
    apply();
  }
  restore();
  system.addEventListener('change',()=>{if(!preference)apply()});
  addEventListener('storage',e=>{if(e.key===key||e.key===null)restore()});
  addEventListener('pageshow',e=>{if(e.persisted)restore()});
  document.addEventListener('DOMContentLoaded',sync,{once:true});
  document.addEventListener('click',e=>{
    if(!e.target.closest('.theme-switch'))return;
    preference=root.dataset.theme==='dark'?'light':'dark';
    try{localStorage.setItem(key,preference)}catch{}
    apply();
  });
})();
