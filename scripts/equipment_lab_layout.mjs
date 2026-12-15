// What an operator needs from an Equipment Lab page at any size, as one function to run inside the page: the page
// frame and its controls are on screen, the switcher is a bar, each open panel has a body, and a model inspector shows
// its picture at a readable size with every control reachable inside the panel and no part over another.
// scripts/probe_equipment_lab.mjs runs it across its Chromium matrix and scripts/probe_equipment_lab_webkit.mjs runs it
// on emulated iPhones in WebKit, so both browsers are held to the same layout. It returns a list of problems, empty
// when the layout is usable. Pass it to page.evaluate with `true` when the inspector is the panel under test.
export function layoutProblems(inspect) {
  const problems=[],need=(ok,what)=>{if(!ok)problems.push(what);};
  const box=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};};
  const inside=(a,b)=>a.x>=b.x-1&&a.y>=b.y-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1;
  const size=node=>{const b=box(node);return `${Math.round(b.w)}x${Math.round(b.h)}`;};
  const name=node=>(node.getAttribute('aria-label')||node.textContent).trim().slice(0,24);
  const screen={x:0,y:0,right:innerWidth,bottom:innerHeight};
  for(const selector of ['.lab-header','.console-strip','.console-grid','.console-shell>.console-quick']) {const node=document.querySelector(selector);if(node)need(inside(box(node),screen),`${selector} leaves the screen`);}
  for(const node of document.querySelectorAll('.lab-header a,.lab-header button,.console-strip>.console-icon,.console-tools button,.console-shell>.console-quick button')) if(node.checkVisibility()) need(inside(box(node),screen),`"${name(node)}" leaves the screen`);
  for(const node of document.querySelectorAll('.lab-header button,.console-strip>.console-icon,.console-tools button,.console-shell>.console-quick button')) if(node.checkVisibility()) need(box(node).h>=43.5,`"${name(node)}" is ${size(node)}`);
  const quick=document.querySelector('.console-shell>.console-quick');
  if(quick) {need(box(quick).h<=72,`the panel switcher is ${size(quick)}, not a bar`);need(quick.querySelectorAll('[aria-pressed=true]').length===1,'the switcher marks one panel');for(const button of quick.querySelectorAll('button'))need(button.scrollWidth<=button.clientWidth+1,`switcher label "${name(button)}" is cut`);}
  const panels=[...document.querySelectorAll('.console-panel')];need(panels.length>0,'no panel is shown');
  for(const panel of panels) {const body=box(panel.querySelector('.console-body'));need(inside(box(panel),screen),`${panel.dataset.panel} panel leaves the screen`);need(body.w>=200&&body.h>=120,`${panel.dataset.panel} panel body is ${Math.round(body.w)}x${Math.round(body.h)}`);}
  for(const region of document.querySelectorAll('.lab-list,.equipment-lab-native>.lab-copy')) {const body=box(region.closest('.console-body'));need(inside(box(region),body)&&box(region).w>=200&&box(region).h>=80,`${region.className} is ${size(region)} in a ${Math.round(body.w)}x${Math.round(body.h)} panel`);}
  for(const field of document.querySelectorAll('.lab-filter input,.lab-filter select')) need(inside(box(field),box(field.closest('.console-body'))),`library field "${name(field.closest('label'))}" leaves its panel`);
  const panel=inspect&&document.querySelector('.console-panel[data-panel=inspector]');
  if(inspect) need(panel,'the inspector is not shown');
  if(panel) {
   const body=box(panel.querySelector('.console-body')),canvas=panel.querySelector('.lab-canvas'),row=panel.querySelector('.lab-view-buttons'),states=panel.querySelector('.lab-state-buttons'),scroller=panel.querySelector('.lab-inspector');
   // A phone held sideways gets at least 120px of picture; an upright one keeps the stylesheet's floor.
   need(inside(box(canvas),body)&&box(canvas).w>=180&&box(canvas).h>=(innerWidth>innerHeight?119:95),`the picture is ${size(canvas)} in a ${Math.round(body.w)}x${Math.round(body.h)} panel`);
   need(canvas.dataset.renderSize===`${canvas.clientWidth}x${canvas.clientHeight}`,`the picture is drawn at ${canvas.dataset.renderSize}, not ${canvas.clientWidth}x${canvas.clientHeight}`);
   const parts=['.lab-heading','.lab-canvas','.lab-view-buttons','.lab-state-buttons','.lab-help,.lab-error','.lab-control'].map(selector=>panel.querySelector(selector)).filter(node=>node&&node.checkVisibility());
   for(const [index,first] of parts.entries()) for(const second of parts.slice(index+1)) {const a=box(first),b=box(second);need(Math.min(a.right,b.right)-Math.max(a.x,b.x)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<=1,`${first.className} overlaps ${second.className}`);}
   // Each control can be brought wholly into the panel, is then the thing under its own centre, and is a full-size target.
   for(const control of [...row.querySelectorAll('button'),...(states?states.querySelectorAll('button'):[]),panel.querySelector('.lab-control select')]) {
    control.scrollIntoView({block:'nearest',inline:'nearest'});const at=box(control),hit=document.elementFromPoint(at.x+at.w/2,at.y+at.h/2),label=control.matches('select')?'the item list':`${states&&states.contains(control)?'state':'view'} button "${name(control)}"`;
    need(inside(at,body)&&(hit===control||control.contains(hit)),`${label} cannot be reached`);need(at.h>=43.5,`${label} is ${size(control)}`);
   }
   scroller.scrollTop=0;row.scrollLeft=0;if(states)states.scrollLeft=0;
  }
  return problems;
}
