'use strict';
// Blog/calendar presentation layer for Video Engineering Daily.
// Applied by sync_engineering_daily.cjs on every export, and idempotent: each block sits between markers.
const fs=require('node:fs'),path=require('node:path');

const CSS=`/* daily-polish */
@media (min-width:600px) and (min-height:501px){
 .app[data-workspace="calendar"]{max-width:1440px;margin-inline:auto;padding:clamp(16px,3vw,40px) clamp(16px,4vw,56px) 16px;gap:16px}
 .app[data-workspace="calendar"] .workbench{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:clamp(16px,2vw,28px);align-items:stretch}
 .app[data-workspace="calendar"] .calendarShell{grid-column:1;border-radius:12px;box-shadow:0 1px 0 var(--line),0 18px 40px -28px rgba(0,0,0,.35)}
}
@media (max-width:1099px) and (min-height:501px){
 html:has(.app[data-workspace="calendar"]),body:has(.app[data-workspace="calendar"]){height:auto;overflow-y:auto;overflow-x:hidden}
 .app[data-workspace="calendar"]{height:auto;min-height:100dvh}
 .app[data-workspace="calendar"] .workbench{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
 .app[data-workspace="calendar"] .calendarShell{height:clamp(520px,calc(100dvh - 140px),760px)}
}
@media (max-width:599px) and (min-height:501px){
 .app[data-workspace="calendar"]{padding:12px 12px 8px}
 .app[data-workspace="calendar"] .calendarShell{height:clamp(520px,72dvh,680px)}
}
.calendarHeader h2{letter-spacing:-.02em}
.calendarDay{transition:transform .18s ease,box-shadow .18s ease,background-color .18s ease}
.calendarDay:not(:disabled):hover,.calendarDay:not(:disabled):focus-visible{transform:translateY(-2px);box-shadow:0 8px 18px -12px rgba(0,0,0,.45),inset 0 0 0 1px var(--blue);z-index:2}
.calendarDay:focus-visible{outline:3px solid var(--blue);outline-offset:-3px}
.dailyRail{display:none}
.app[data-workspace="calendar"] .dailyRail{display:flex}
.dailyRail{flex-direction:column;gap:16px;min-width:0;min-height:0;overflow:auto;padding-bottom:4px}
@media (max-width:1099px){.app[data-workspace="calendar"] .dailyRail{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));overflow:visible;align-items:start}}
@media (max-height:500px){.app[data-workspace="calendar"] .dailyRail{display:none!important}}
.railCard{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:16px;display:grid;gap:10px;min-width:0}
.railCard h2,.railCard h3{margin:0;font-size:15px;line-height:1.3}
.railEyebrow{font:600 10px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.railCard p{margin:0;font-size:13px;line-height:1.5;color:var(--ink)}
.railCard .railMeta{font:11px var(--mono);color:var(--muted)}
.railBtn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:8px 14px;border:1px solid var(--line);border-radius:8px;background:var(--surface-raised);color:var(--ink);font:600 13px var(--sans);text-decoration:none;cursor:pointer;text-align:center}
.railBtn:hover{border-color:var(--blue)}
.railBtn:focus-visible,.railChip:focus-visible,.railSearch input:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.railLabCard{--sdi-bg:#101a22;--sdi-edge:#344958;--sdi-well:#091119;--sdi-text:#eef7fc;--sdi-accent:#91dcf3;--sdi-ok:#91ebc4;--sdi-muted:#b3c8d7;background:var(--sdi-bg);border-color:var(--sdi-edge);color:var(--sdi-text)}
.railLabCard h2,.railLabCard p{color:var(--sdi-text)}
.railLabCard .railEyebrow{color:var(--sdi-accent)}
.railLabCard .railBtn{background:var(--sdi-well);color:var(--sdi-text);border-color:var(--sdi-edge)}
.railLabCard .railBtn:hover{border-color:var(--sdi-accent)}
.railScope{display:block;width:100%;height:56px;border-radius:6px;background:repeating-linear-gradient(90deg,#263e4e 0 1px,transparent 1px 12.5%),linear-gradient(0deg,transparent 49%,#1e313e 50%,transparent 53%),var(--sdi-well)}
.railScope path{fill:none;stroke-width:2;vector-effect:non-scaling-stroke}
.railScope .traceA{stroke:var(--sdi-ok)}.railScope .traceB{stroke:var(--sdi-accent);opacity:.75}
.railLatest .railTitle{font-size:16px;font-weight:650;line-height:1.3;overflow-wrap:break-word}
.railChips{display:flex;flex-wrap:wrap;gap:6px}
.railChip{min-height:44px;padding:6px 12px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:12px var(--sans);cursor:pointer}
.railChip[aria-pressed="true"]{background:var(--blue);border-color:var(--blue);color:var(--surface)}
.railSearch{display:flex;flex-wrap:wrap;gap:6px}.railSearch .railBtn{flex:none}
.railSearch input{flex:1;min-width:0;min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:13px var(--sans)}
.railAd{position:relative;border-style:dashed}
.railAd .railEyebrow::before{content:"House ad · ";color:var(--muted)}
.railAd .railPrice{font:700 22px var(--sans);color:var(--ink)}
.railLinks{display:flex;flex-wrap:wrap;gap:8px}
@media (prefers-reduced-motion:reduce){.calendarDay{transition:none}.calendarDay:not(:disabled):hover,.calendarDay:not(:disabled):focus-visible{transform:none}}
@media (max-height:500px){#labBackToEdition{display:none!important}}
#labBackToEdition{margin-left:auto;min-height:44px}
@media print{.dailyRail{display:none!important}}
/* end-daily-polish */`;

const LABLINK=`<!-- daily-lab-link --><button type="button" id="labBackToEdition">Today's edition</button><!-- end-daily-lab-link -->`;
const RAIL=`<!-- daily-rail -->
    <aside class="dailyRail" aria-label="Edition tools">
      <section class="railCard railLabCard" aria-labelledby="railLabTitle">
        <span class="railEyebrow">Signal lab</span>
        <h2 id="railLabTitle">See the signal, not just the text</h2>
        <svg class="railScope" viewBox="0 0 320 56" preserveAspectRatio="none" aria-hidden="true"><path class="traceB" d="M0 30 Q20 12 40 30 T80 30 T120 30 T160 30 T200 30 T240 30 T280 30 T320 30"/><path class="traceA" d="M0 28 L40 28 L44 10 L48 46 L52 28 L120 28 L124 10 L128 46 L132 28 L200 28 L204 10 L208 46 L212 28 L280 28 L284 10 L288 46 L292 28 L320 28"/></svg>
        <p>Signal Lab is the 3D bench behind each edition. It models timing, sync, redundancy and SDI formats with controls you can change and a readout that responds. Each daily edition opens its matching model.</p>
        <div class="railLinks"><button type="button" class="railBtn" id="railOpenLab">Open Signal Lab</button></div>
      </section>
      <section class="railCard railLatest" aria-labelledby="railLatestHead">
        <span class="railEyebrow" id="railLatestHead">Today's signal</span>
        <div class="railTitle" id="railLatestTitle">Latest edition</div>
        <div class="railMeta" id="railLatestMeta"></div>
        <div class="railLinks"><button type="button" class="railBtn" id="railReadLatest">Read edition</button><button type="button" class="railBtn" id="railLatestLab">Try it in the lab</button></div>
      </section>
      <section class="railCard" aria-labelledby="railFindHead">
        <h2 id="railFindHead">Find an edition</h2>
        <form class="railSearch" id="railSearchForm" role="search"><input id="railSearch" type="search" placeholder="Title, topic or date" aria-label="Search editions"><button type="submit" class="railBtn">Search</button></form>
        <div class="railChips" id="railChips" role="group" aria-label="Filter by category"></div>
      </section>
      <section class="railCard railAd" aria-labelledby="railAdKit">
        <span class="railEyebrow">AV by Dave</span>
        <h2 id="railAdKit">Field Kit</h2>
        <p>Printable show-day reference sheets for video engineers: signal checks, cable notes and troubleshooting cards.</p>
        <div class="railPrice">$12</div>
        <a class="railBtn" href="https://avbydave.com/field-kit/">Get the Field Kit</a>
      </section>
      <section class="railCard railAd" aria-labelledby="railAdRc">
        <span class="railEyebrow">AV by Dave</span>
        <h2 id="railAdRc">Rehearsal Capture</h2>
        <p>Log rehearsal notes against the show clock and review them before doors.</p>
        <a class="railBtn" href="https://avbydave.com/rehearsal-capture/">Open Rehearsal Capture</a>
      </section>
    </aside>
<!-- end-daily-rail -->`;

const JS=`/* daily-polish-js */
function dailyPolish(){
 const $=id=>document.getElementById(id),app=document.querySelector('.app');
 const latest=()=>(typeof facts!=='undefined'&&facts.length)?facts[0]:null;
 function todays(){if(typeof facts==='undefined')return null;const t=typeof newYorkDate==='function'?newYorkDate():'';return facts.find(f=>f.date===t)||latest();}
 function paintLatest(){const f=todays();if(!f)return;const t=typeof newYorkDate==='function'?newYorkDate():'';$('railLatestHead').textContent=f.date===t?"Today's signal":'Latest signal';$('railLatestTitle').textContent=f.title;$('railLatestMeta').textContent='Edition '+String(f.id).padStart(3,'0')+' · '+f.date;}
 function chips(){const sel=$('category'),box=$('railChips');if(!sel||!box)return;box.replaceChildren(...[...sel.options].map(o=>{const b=document.createElement('button');b.type='button';b.className='railChip';b.textContent=o.textContent;b.dataset.value=o.value;b.setAttribute('aria-pressed',String(sel.value===o.value));b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));sync();};return b;}));}
 function sync(){const sel=$('category');document.querySelectorAll('.railChip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===sel.value)));}
 const openLab=()=>{const b=$('labButton');if(b)b.click();};
 $('railOpenLab').onclick=openLab;
 $('labBackToEdition')?.addEventListener('click',()=>{const f=todays();if(f&&typeof display==='function'){display(f);showWorkspace('reader');if(typeof queueNavigation==='function')queueNavigation();}});
 $('railReadLatest').onclick=()=>{const f=todays();if(f&&typeof display==='function'){display(f);showWorkspace('reader');if(typeof queueNavigation==='function')queueNavigation();}};
 $('railLatestLab').onclick=()=>{const f=todays();if(f&&typeof display==='function')display(f);openLab();};
 $('railSearchForm').onsubmit=e=>{e.preventDefault();const s=$('search');s.value=$('railSearch').value;s.dispatchEvent(new Event('input',{bubbles:true}));showWorkspace('archive');};
 $('category')?.addEventListener('change',sync);
 paintLatest();chips();
 const g=window.gsap;if(!g)return;
 const mm=g.matchMedia();
 mm.add('(prefers-reduced-motion: no-preference)',()=>{
  const cells=()=>[...document.querySelectorAll('#calendarGrid > :not([hidden])')];
  const reveal=(dir=0)=>g.fromTo(cells(),{autoAlpha:0,y:10,x:dir*14,scale:.98},{autoAlpha:1,y:0,x:0,scale:1,duration:.42,ease:'power2.out',stagger:{each:.012,from:dir<0?'end':'start'},clearProps:'transform,opacity,visibility',overwrite:true});
  if(app.dataset.workspace==='calendar'){
   const tl=g.timeline({defaults:{ease:'power3.out'}});
   tl.from('.calendarHeader',{autoAlpha:0,y:-12,duration:.4,clearProps:'all'})
     .add(reveal(),'-=.2')
     .from('.dailyRail > .railCard',{autoAlpha:0,y:16,duration:.5,stagger:.08,clearProps:'all'},'-=.35')
     .from('.railScope path',{autoAlpha:0,duration:.6,stagger:.15},'-=.3');
  }
  g.to('.railScope .traceB',{x:-40,duration:3,ease:'none',repeat:-1,modifiers:{x:v=>(parseFloat(v)%40)+'px'}});
  let dir=0;['calendarPrev','calendarNext'].forEach((id,i)=>$(id)?.addEventListener('click',()=>{dir=i?1:-1;},true));
  const grid=$('calendarGrid');let last=grid.firstElementChild?.dataset?.date?.slice(0,7)||'';
  const mo=new MutationObserver(()=>{const m=grid.querySelector('.calendarDay')?.dataset.date.slice(0,7)||'';if(m&&m!==last&&app.dataset.workspace==='calendar'){last=m;reveal(dir);g.fromTo('#calendarMonth',{autoAlpha:0,x:dir*10},{autoAlpha:1,x:0,duration:.3,clearProps:'all'});dir=0;}});
  mo.observe(grid,{childList:true});
  let ws=app.dataset.workspace;
  const wo=new MutationObserver(()=>{const n=app.dataset.workspace;if(n===ws)return;const prev=ws;ws=n;document.documentElement.scrollTop=0;document.body.scrollTop=0;if(typeof scrollTo==='function')scrollTo(0,0);
   if(n==='reader'&&prev==='calendar')g.fromTo('.reader',{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.35,ease:'power2.out',clearProps:'transform,opacity,visibility'});
   if(n==='calendar'){reveal();g.fromTo('.dailyRail > .railCard',{autoAlpha:0,y:10},{autoAlpha:1,y:0,duration:.35,stagger:.05,clearProps:'transform,opacity,visibility'});}
   if(n==='lab')g.fromTo('.labShell',{autoAlpha:0,scale:.985},{autoAlpha:1,scale:1,duration:.35,ease:'power2.out',clearProps:'transform,opacity,visibility'});});
  wo.observe(app,{attributes:true,attributeFilter:['data-workspace']});
  return()=>{mo.disconnect();wo.disconnect();};
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dailyPolish,{once:true});else dailyPolish();
/* end-daily-polish-js */`;

function block(html,start,end,content,anchorFn){
 const re=new RegExp(start.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')+'[\\s\\S]*?'+end.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&'));
 if(re.test(html))return html.replace(re,()=>content);
 const out=anchorFn(html);if(out===html)throw Error('Polish anchor missing for '+start);return out;
}
function applyGlossary(html){
 const host='<div data-av-terms data-daily-terms="edition" hidden></div>';
 const assets='<link rel="stylesheet" href="/css/av-glossary.css">\n<script type="module" src="/js/av-glossary.mjs"></script>';
 if(!html.includes(host)){
  const anchor='<section class="sourcePanel" id="sourcePanel">';
  if(!html.includes(anchor))throw Error('Daily glossary reader anchor missing');
  html=html.replace(anchor,host+anchor);
 }
 if(!html.includes(assets))html=html.replace('</head>',assets+'\n</head>');
 return html;
}
// The standalone reader validates editions against its track list before rendering them.
function applyEditorialTracks(html,records){
 const declaration=/^([ \t]*const tracks\s*=\s*)(\[[\s\S]*?\])(;\s*const trackNames\s*=\s*)(\[[\s\S]*?\]);/m;
 const match=declaration.exec(html);
 if(!match)throw Error('Cannot verify the Daily reader track declarations.');
 const tracks=JSON.parse(match[2]),labels=JSON.parse(match[4]);
 if(tracks.length!==labels.length||new Set(tracks).size!==tracks.length)throw Error('Daily reader tracks and labels disagree.');
 const approved=['Audio','Lighting','Network','Power'];
 const added=approved.filter(track=>!tracks.includes(track)&&records.some(record=>record.track===track));
 const accepted=new Set([...tracks,...added]);
 for(const record of records){
  if(!accepted.has(record.track))throw Error('Edition '+record.id+' has an unregistered track: '+JSON.stringify(record.track));
 }
 if(!added.length)return html;
 // Preserve original authoring literals, including escapes in existing category labels.
 const append=(arrayText,names)=>arrayText.slice(0,-1)+(JSON.parse(arrayText).length?',':'')+names.map(name=>JSON.stringify(name)).join(',')+']';
 return html.replace(declaration,()=>match[1]+append(match[2],added)+match[3]+append(match[4],added)+';');
}
function applyPolish(html,root=path.resolve(__dirname,'..')){
 const gsapSrc=fs.readFileSync(path.join(root,'js/vendor/gsap.min.js'),'utf8').replace(/<\/script/gi,'<\\/script');
 html=block(html,'/* daily-polish */','/* end-daily-polish */',CSS,h=>h.replace(/<\/style>(?![\s\S]*<\/style>[\s\S]*<body)/,CSS+'\n</style>'));
 html=block(html,'<!-- daily-rail -->','<!-- end-daily-rail -->',RAIL,h=>h.replace('    <article class="reader featured"',RAIL+'\n    <article class="reader featured"'));
 html=block(html,'<!-- daily-lab-link -->','<!-- end-daily-lab-link -->',LABLINK,h=>h.replace('aria-pressed="false">Guide</button></nav></div>','aria-pressed="false">Guide</button></nav>'+LABLINK+'</div>'));
 const gs='<script id="daily-gsap">/* daily-gsap */'+gsapSrc+'/* end-daily-gsap */</script>';
 html=block(html,'<script id="daily-gsap">','/* end-daily-gsap */</script>',gs,h=>h.replace(/<\/body>(?![\s\S]*<\/body>)/,gs+'\n</body>'));
 const js='<script id="daily-polish">'+JS+'</script>';
 html=block(html,'<script id="daily-polish">','/* end-daily-polish-js */</script>',js,h=>h.replace(/<\/body>(?![\s\S]*<\/body>)/,js+'\n</body>'));
 return applyGlossary(html);
}
module.exports={applyPolish,applyGlossary,applyEditorialTracks};
if(require.main===module){const f=process.argv[2];fs.writeFileSync(f,applyPolish(fs.readFileSync(f,'utf8')));}
