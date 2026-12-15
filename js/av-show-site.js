(function(){
  'use strict';
  var root=document.documentElement;
  var showSiteKey = 'av.showSite.v1';
  function applyShowSite(enabled){
    root.dataset.avShowSite=String(enabled);
  }
  try { applyShowSite(localStorage.getItem(showSiteKey)==='true'); } catch { applyShowSite(false); }
  window.AVShowSite={
    set:function(enabled){
      applyShowSite(enabled);
      try { localStorage.setItem(showSiteKey,String(enabled)); return true; } catch { return false; }
    }
  };
  window.addEventListener('storage',function(event){
    if(event.key===showSiteKey||event.key===null)applyShowSite(event.key!==null&&event.newValue==='true');
  });

}());
