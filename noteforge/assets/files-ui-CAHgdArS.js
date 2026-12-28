const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/rolldown-runtime-P3Pd_6ND.js","assets/index-CMu9bUtb.js","assets/shared-ByGa9JsY.js","assets/blocks-B_d6061R.js","assets/markdown-BCiegAVT.js","assets/inline-8zcSoWd-.js","assets/phase6-DpoXVKxr.js","assets/modal-BwSV4rLY.js","assets/index-DRStu9Ny.css","assets/phase6-D4PR5M3M.css","assets/phase6-B_zBIWCh.css"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-P3Pd_6ND.js";import{F as t,T as n}from"./shared-ByGa9JsY.js";var r=e({buildNoteHtmlDoc:()=>a,flattenExportWikilinks:()=>o,noteFileStem:()=>i});function i(e){return String(e||``).trim().toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-+|-+$/g,``)||`note`}function a(e,n){let r=t(e||`Untitled`);return`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${r}</title>
<style>
  :root { color-scheme: light dark; }
  body { max-width: 720px; margin: 2rem auto; padding: 0 1.25rem;
    font: 16px/1.65 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #1a1d24; background: #fff; }
  h1, h2, h3, h4 { line-height: 1.25; }
  a { color: #3b6ef6; }
  code { background: #f0f1f4; padding: 0.1em 0.35em; border-radius: 4px; font-size: 0.9em; }
  pre { background: #f0f1f4; padding: 12px 14px; border-radius: 8px; overflow: auto; }
  pre code { background: none; padding: 0; }
  blockquote { margin: 0; padding: 0.2em 1em; border-left: 3px solid #d0d3da; opacity: 0.9; }
  table { border-collapse: collapse; }
  th, td { border: 1px solid #d0d3da; padding: 6px 10px; }
  img { max-width: 100%; height: auto; }
  hr { border: none; border-top: 1px solid #d0d3da; }
  .columns { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2em; }
  .bookmark { display: grid; padding: 10px 14px; color: inherit; text-decoration: none; border: 1px solid #d0d3da; border-radius: 8px; }
  .math { display: block; margin: 0.8em 0; overflow-x: auto; }
  .wikilink { color: inherit; text-decoration: underline dotted; }
  footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #d0d3da; font-size: 0.85em; opacity: 0.6; }
  @media (prefers-color-scheme: dark) {
    body { color: #e6e8ee; background: #16181d; }
    a { color: #7aa2ff; }
    code, pre { background: #22262e; }
    blockquote, th, td, hr, footer { border-color: #3a3f4b; }
  }
</style>
</head>
<body>
<article>
<h1>${r}</h1>
${n}
</article>
<footer>Exported from NoteForge</footer>
</body>
</html>
`}function o(e){let t=document.createElement(`template`);return t.innerHTML=e,t.content.querySelectorAll(`a[data-wikilink]`).forEach(e=>{let t=document.createElement(`span`);t.className=`wikilink`,t.textContent=e.textContent||``,e.replaceWith(t)}),t.innerHTML}var s=e({parseNoteMergeImport:()=>c,selectImportableNotes:()=>d});function c(e){let t=JSON.parse(e);if(!Array.isArray(t))throw Error(`Expected a JSON array of notes.`);return t}var l=e=>typeof e==`string`?e:Number.isFinite(e)?String(e):``,u=e=>typeof e==`string`&&!Number.isNaN(Date.parse(e))?e:void 0;function d(e){return e.filter(e=>e&&typeof e.content==`string`).map(e=>({...e,title:l(e.title),tags:(Array.isArray(e.tags)?e.tags:[]).map(l).filter(Boolean),createdAt:u(e.createdAt),updatedAt:u(e.updatedAt)}))}var f=e({saveVaultToFolder:()=>g}),p=/[/\\:*?"<>|\x00-\x1f]+/g;function m(e,t){let n=String(e||``).replace(p,`-`).replace(/\s+/g,` `).replace(/^[.\s]+|[.\s]+$/g,``).slice(0,120).trim();n||=`Untitled`;let r=`${n}.md`,i=2;for(;t.has(r.toLowerCase());)r=`${n} ${i}.md`,i++;return t.add(r.toLowerCase()),r}async function h(e,t){let n=new Set,r=[];for(let i of t){let t=m(i.title,n),a=i.content??``,o=await(await e.getFileHandle(t,{create:!0})).createWritable();await o.write(a),await o.close(),r.push({noteId:i.id,title:i.title,relativePath:t,content:a})}return{written:r.length,files:r}}async function g(e,t){let{folderMappingsAfterExport:r}=await n(async()=>{let{folderMappingsAfterExport:e}=await import(`./workspace-ui-DRB3RSP8.js`).then(e=>e.r);return{folderMappingsAfterExport:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]));await t.flushCurrentWrites();let{written:i,files:a}=await h(e,t.getAllNotes());return t.setConfig({folderMappings:await r(t.config.folderMappings,a)}),i}export{s as n,r,f as t};