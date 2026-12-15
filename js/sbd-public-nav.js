(function(){
  'use strict';

  /* Hosted as a panel inside the AV Suite shell: the host owns navigation. */
  try{
    if(window.parent!==window&&new URLSearchParams(window.location.search).get('sbdEmbed')==='panel') document.documentElement.setAttribute('data-sbd-embed','panel');
  }catch(e){}
  if(document.documentElement.getAttribute('data-sbd-embed')==='panel') return;
  if(document.documentElement.getAttribute('data-sbd-public-nav') === 'off') return;

  function pathName(){
    return window.location.pathname.replace(/\/+$/, '/') || '/';
  }

  function isHome(){
    var path = pathName();
    return path === '/' || path === '/index.html';
  }

  // AV by Dave and House Video pages are also served from avbydave.com and
  // housevideo.app, where Home and Tools must still reach systembydave.com.
  function siteUrl(path){
    var host = window.location.hostname;
    var local = host === 'localhost' || host === '127.0.0.1' || host === '';
    return local || /(^|\.)systembydave\.com$/.test(host) ? path : 'https://systembydave.com' + path;
  }

  function el(tag, className, text){
    var node = document.createElement(tag);
    if(className) node.className = className;
    if(text != null) node.textContent = text;
    return node;
  }

  function render(){
    if(isHome()) return;
    if(document.querySelector('.sbd-public-nav, .sbd-site-header, .sbd-site-return, .sbd-nav')) return;
    var nav = el('nav', 'sbd-public-nav');
    nav.setAttribute('aria-label', 'Page escape navigation');

    var home = el('a', '', 'Home');
    home.href = siteUrl('/');
    home.setAttribute('aria-label', 'Return to the System by Dave home page');

    var tools = el('a', '', 'Tools');
    tools.href = siteUrl('/tools.html');
    tools.setAttribute('aria-label', 'Browse the System by Dave tools directory');

    nav.appendChild(home);
    nav.appendChild(tools);
    document.body.appendChild(nav);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', render);
  }else{
    render();
  }
})();
