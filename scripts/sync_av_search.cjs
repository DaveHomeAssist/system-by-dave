// Build only from public routes, explicitly public catalog labels and published editions.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const {SBD_REGISTRY:registry}=require('../js/sbd-registry.js');
const origin='https://avbydave.com';
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const unescape=s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&nbsp;',' ');
function buildIndex() {
  const entries=new Map();
  function add(title,href,category,keywords='') {
    const url=new URL(href,origin);
    if(url.origin!==origin || !title || entries.has(url.pathname+url.search+url.hash))return;
    const target=url.pathname+url.search+url.hash;
    entries.set(target,{title,href:target,category,keywords});
  }
  for(const guide of registry.guides.filter(x=>x.id!=='public-search')) add(guide.name,guide.href,'Guide',[guide.blurb,...guide.keywords||[]].join(' '));
  for(const tool of registry.tools.filter(x=>!x.retired)) add(tool.name,tool.href,'Tool',[tool.desc,tool.dept].join(' '));
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'av-search-'));
  try {
    const file=path.join(temp,'sitemap.xml');
    execFileSync('python3',[path.join(root,'scripts/gen_sitemap.py'),'--site','avbydave','--out',file],{cwd:root,stdio:'pipe'});
    for(const [,href] of fs.readFileSync(file,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const route=new URL(href).pathname;
      if(route==='/av-search/')continue;
      // avbydave.com/privacy-policy.html is staged from AV by Dave's own source (scripts/stage_domain_sites.mjs).
      const relative=route==='/'?'av-home/index.html':route==='/privacy-policy.html'?'docs/avbydave/privacy-policy.src':route.slice(1)+(route.endsWith('/')?'index.html':'');
      const html=read(relative);
      const title=unescape(html.match(/<title>([^<]+)<\/title>/i)?.[1]||'').replace(/\s*\|\s*(AV by Dave|System by Dave)$/i,'');
      const description=unescape(html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]||'');
      add(title,href,'Page',description);
    }
  } finally {fs.rmSync(temp,{recursive:true,force:true});}
  add('Video Engineering Daily','/blog/','Page','blog calendar lessons Signal Lab');
  const editions=JSON.parse(read('demos/engineering-daily/index.html').match(/<script id="archive-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  for(const edition of editions) add(edition.title,'/blog/#view=reader&edition='+edition.id+'&section=fact&month='+edition.date.slice(0,7),'Daily',edition.trackShort+' Edition '+edition.id+' '+edition.date);
  const gear=JSON.parse(read('equipment-lab/data/catalog.json'));
  for(const row of gear.entries)add(row.name,'/equipment-lab/?equipment='+encodeURIComponent(row.inventoryId),'Equipment',row.inventoryId+' '+row.role);
  return [...entries.values()];
}
function writeIndex(check=false) {
  const dest=path.join(root,'av-search/catalog.json');
  const bytes=JSON.stringify(buildIndex(),null,2)+'\n';
  if(check){if(fs.readFileSync(dest,'utf8')!==bytes)throw Error('AV search index needs regeneration');}
  else fs.writeFileSync(dest,bytes);
}
if(require.main===module){
  const moved=JSON.parse(fs.readFileSync(path.join(root,'scripts/domain-sites.json'),'utf8')).sites.some(site=>site.id==='avbydave'&&site.redirectOnly);
  if(moved)console.log('AV search index moved to the avbydave repository; nothing to check here.');
  else writeIndex(process.argv.includes('--check'));
}
module.exports={writeIndex};
