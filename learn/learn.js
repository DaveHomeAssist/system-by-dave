/* Learn page chrome: the light and dark toggle. The choice is the shared AV
   preference (av-theme-mode.v1) that the console and Field Kit also read. */
(function(){
  'use strict';
  var KEY='av-theme-mode.v1';
  var root=document.documentElement;
  var button=document.querySelector('[data-kb-theme]');
  if(!button) return;
  var media=window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function effective(){
    var mode=root.getAttribute('data-av-theme');
    if(mode==='light'||mode==='white') return 'light';
    if(mode==='system') return media && !media.matches ? 'light' : 'dark';
    return 'dark';
  }
  function paint(){
    var dark=effective()==='dark';
    button.textContent=dark?'Light mode':'Dark mode';
    button.setAttribute('aria-pressed',String(!dark));
    var metas=document.querySelectorAll('meta[name="theme-color"][data-av-theme-color]');
    for(var i=0;i<metas.length;i++) metas[i].setAttribute('media',metas[i].getAttribute('data-av-theme-color')===(dark?'dark':'light')?'all':'not all');
  }
  button.addEventListener('click',function(){
    var next=effective()==='dark'?'light':'dark';
    root.setAttribute('data-av-theme',next);
    try{localStorage.setItem(KEY,next);}catch(e){}
    paint();
  });
  window.addEventListener('storage',function(event){
    if(event.key!==KEY||!event.newValue) return;
    root.setAttribute('data-av-theme',event.newValue);
    paint();
  });
  paint();
})();
