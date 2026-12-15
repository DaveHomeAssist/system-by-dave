'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {applyPolish,applyEditorialTracks}=require('./engineering_daily_polish.cjs');
const {verifyEditionHistory,verifyFieldNotes,verifyFieldRelease}=require('./engineering_daily_history.cjs');
const prepareTracks=process.argv[2]==='--prepare-tracks';
const input=process.argv[prepareTracks?3:2];
if(!input)throw Error('Pass the canonical archive HTML path');
function readRecords(html){
 const match=html.match(/<script id="archive-data" type="application\/json">([\s\S]*?)<\/script>/);
 if(!match)throw Error('Archive data missing');
 return JSON.parse(match[1]);
}
const source=fs.readFileSync(input,'utf8'),records=readRecords(source);
const root=path.resolve(__dirname,'../demos/engineering-daily');
if(!records.length && fs.existsSync(path.join(root,'index.html'))){
 const previous=readRecords(fs.readFileSync(path.join(root,'index.html'),'utf8'));
 verifyEditionHistory(previous,records,[],[]);
}
verifyFieldNotes(records);
if(prepareTracks){
 const output=process.argv[4];
 if(!output)throw Error('Pass the authored HTML and a new candidate HTML path.');
 fs.writeFileSync(output,applyEditorialTracks(source,records),{flag:'wx'});
 console.log('Prepared Daily candidate: '+output);
 return;
}
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const metadata=`<meta name="description" content="A practical video engineering lesson archive with a calendar, sourced diagrams, story cards and interactive signal models.">
<meta name="theme-color" content="#eeeeee">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<link rel="canonical" href="https://systembydave.com/demos/engineering-daily/">
<meta property="og:site_name" content="System by Dave">
<meta property="og:type" content="website">
<meta property="og:title" content="Video Engineering Daily">
<meta property="og:description" content="Practical lessons, sourced diagrams and interactive signal models.">
<meta property="og:url" content="https://systembydave.com/demos/engineering-daily/">
<meta property="og:image" content="https://systembydave.com/demos/og/hub.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Video Engineering Daily">
<meta name="twitter:description" content="Practical lessons, sourced diagrams and interactive signal models.">
<meta name="twitter:image" content="https://systembydave.com/demos/og/hub.png">`;
let html=source.replace('<title>Video Engineering / Reference</title>','<title>Video Engineering Daily | System by Dave</title>\n'+metadata);
html=html.replace('<head>\n','<head>\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n');
html=html.replace('</style>\n<style>','\n');
html=html.replace('<body>','<body>\n<a class="dailySkip" href="#daily-main">Skip to Video Engineering</a>\n<noscript>Video Engineering Daily requires JavaScript for its calendar and models. <a href="/demos/">Return to AV demos</a>.</noscript>');
html=html.replace('<main class="workbench">','<main class="workbench" id="daily-main" tabindex="-1">');
html=html.replace('<div class="appIcon" aria-hidden="true">V/</div>','<a class="appIcon" href="/" aria-label="System by Dave home">⌂</a>');
html=html.replace('<h1>Video Engineering</h1>','<h1><a href="/demos/" aria-label="AV demos, parent of Video Engineering Daily">Video Engineering</a></h1>');
html=html.replace('</style>',`.dailySkip {position:fixed;top:-100px;left:8px;z-index:100;background:var(--surface);padding:12px;color:var(--ink)}
.dailySkip:focus {top:8px}
.appIdentity h1 a {color:inherit;text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
.appHeader .appIcon {display:grid;flex-shrink:0;width:44px;height:44px;text-decoration:none}
@media(max-height:330px) {.appHeader .appIdentity {display:block}.appHeader {grid-column:1/-1;justify-content:space-between}.appIdentity h1 {font-size:12px}.appHeader .appIcon {width:44px;height:44px}.toolbar {display:none}}
noscript {position:fixed;inset:0;z-index:200;background:var(--surface);color:var(--ink);padding:24px}
</style>`);
const calendarTitleCss=`/* calendar-title-clamp */
.calendarDay {display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr);align-items:stretch;gap:4px 6px;overflow:hidden;container-type:size}
.calendarNumber {grid-column:1;grid-row:1}
.calendarCount {grid-column:2;grid-row:1;align-self:start}
.calendarPreview {grid-column:1/-1;grid-row:2;min-width:0;min-height:0;max-width:100%;overflow:hidden;overflow-wrap:break-word;font-size:12px;line-height:1.3;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;max-height:calc(1.3em * 2)}
@container (min-height:80px) {.calendarPreview {-webkit-line-clamp:3;line-clamp:3;max-height:calc(1.3em * 3)}}
@container (max-height:52px) {.calendarPreview {display:block;-webkit-line-clamp:unset;line-clamp:unset;max-height:1.3em;white-space:nowrap;text-overflow:ellipsis}}
@media (max-width:600px) {.calendarPreview {display:-webkit-box;font-size:11px}}
@media (max-height:500px) {.calendarShell:not([data-paged="true"]) .calendarPreview {display:block;-webkit-line-clamp:unset;line-clamp:unset;max-height:1.3em;white-space:nowrap;text-overflow:ellipsis}}
.calendarShell[data-paged="true"] .calendarDay {display:grid;grid-template-columns:28px 44px minmax(0,1fr);grid-template-rows:auto;align-items:center;gap:6px;padding:4px 8px;min-height:44px;container-type:normal}
.calendarShell[data-paged="true"] .calendarNumber {grid-column:1;grid-row:1}
.calendarShell[data-paged="true"] .calendarCount {grid-column:2;grid-row:1}
.calendarShell[data-paged="true"] .calendarPreview {grid-column:3;grid-row:1;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;max-height:calc(1.25em * 2);font-size:11px;line-height:1.25;white-space:normal;text-overflow:unset;overflow-wrap:break-word}
/* end-calendar-title-clamp */`;
if(html.includes('/* calendar-title-clamp */'))html=html.replace(/\/\* calendar-title-clamp \*\/[\s\S]*?\/\* end-calendar-title-clamp \*\//,calendarTitleCss);
else html=html.replace('noscript {position:fixed;inset:0;z-index:200;background:var(--surface);color:var(--ink);padding:24px}\n</style>','noscript {position:fixed;inset:0;z-index:200;background:var(--surface);color:var(--ink);padding:24px}\n'+calendarTitleCss+'\n</style>');
html=html.replace('const paged=grid.clientWidth<314||available<weeks*44;','const paged=grid.clientWidth<480||available<weeks*44;');
html=applyPolish(applyEditorialTracks(html,records));
html=html.split('\n').map(line=>line.replace(/[ \t]+$/,'').replace(/^ +(?=\t)/,'')).join('\n');
if(html.includes('/'+'Users/'))throw Error('Private local path in export');
const files=[],preparedCards=[];
for(const record of records){
 if(!record.illustration?.body||!record.illustration?.caption)throw Error('Missing diagram '+record.id);
 for(const ext of ['svg','png']){
  const name='Edition '+String(record.id).padStart(3,'0')+'.'+ext;
  const bytes=fs.readFileSync(path.join(path.dirname(input),'Story Cards',name));
  if(ext==='svg'&&!/^<svg\b(?=[^>]*\bwidth="1080")(?=[^>]*\bheight="1920")(?=[^>]*\bviewBox="0 0 1080 1920")/.test(bytes.toString().trimStart()))throw Error('Invalid SVG '+name);
 if(ext==='png'&&(!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||bytes.readUInt32BE(16)!==1080||bytes.readUInt32BE(20)!==1920))throw Error('Invalid PNG '+name);
  preparedCards.push({name,bytes});
  files.push({name,id:record.id,date:record.date,title:record.title,sha256:sha(bytes)});
 }
}
const indexPath=path.join(root,'index.html'),releasePath=path.join(root,'release.json');
if(fs.existsSync(indexPath)||fs.existsSync(releasePath)){
 const published=readRecords(fs.readFileSync(indexPath,'utf8'));
 const receipt=JSON.parse(fs.readFileSync(releasePath,'utf8'));
 if(receipt.editions!==published.length)throw Error('Published archive and release disagree on edition count');
 verifyEditionHistory(published,readRecords(html),receipt.files,files);
}
const allowedNames=new Set(files.map(file=>file.name));
const cardRoot=path.join(root,'Story Cards');
if(fs.existsSync(cardRoot)&&fs.readdirSync(cardRoot).some(n=>!allowedNames.has(n))) throw Error('Unlisted cards in release directory');
// An incomplete candidate must leave the existing archive, cards and receipt together.
fs.mkdirSync(path.join(root,'Story Cards'),{recursive:true});
for(const {name,bytes} of preparedCards)fs.writeFileSync(path.join(root,'Story Cards',name),bytes);
fs.writeFileSync(indexPath,html);
fs.writeFileSync(releasePath,JSON.stringify({schema:1,collection:'field-notes',sourceSha256:sha(source),publicSha256:sha(html),editions:records.length,files},null,2)+'\n');
verifyFieldRelease(root);
console.log(JSON.stringify({editions:records.length,files:files.length,publicSha256:sha(html)}));

// The AV search index moved to avbydave.com with its source; refresh it only where it still exists.
if(fs.existsSync(path.join(__dirname,'..','av-search')))require('./sync_av_search.cjs').writeIndex();
