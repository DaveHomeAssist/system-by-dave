'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {verifyEditionHistory}=require('./engineering_daily_history.cjs');

const previous={id:45,date:'2026-12-06',current:true,title:'Original lesson',illustration:{caption:'Original caption'}};
const archived={...previous,current:false};
const debut={id:46,date:'2026-12-07',current:true,title:'Test lesson'};
const cards=[{name:'Edition 045.svg',sha256:'original-svg'},{name:'Edition 045.png',sha256:'original-png'}];
const verify=(rows,files=cards)=>verifyEditionHistory([previous],rows,cards,files);

test('an appended edition preserves the old lesson, date and both card digests',()=>{
  assert.doesNotThrow(()=>verify([debut,archived]));
  assert.throws(()=>verify([debut]),/omits published edition 45/);
  assert.throws(()=>verify([debut,{...archived,date:'2026-12-04'}]),/reassigns the date/);
  assert.throws(()=>verify([debut,{...archived,illustration:{caption:'Replaced'}}]),/changes published lesson 45/);
  for(const file of cards){
    assert.throws(()=>verify([debut,archived],cards.filter(f=>f!==file)),/changes published story card/);
    assert.throws(()=>verify([debut,archived],cards.map(f=>f===file?{...f,sha256:'changed'}:f)),/changes published story card/);
  }
});

test('new IDs follow the archive and each new edition has a distinct day',()=>{
  assert.throws(()=>verify([{...debut,id:47},archived]),/Expected new edition ID 46/);
  assert.throws(()=>verify([{...debut,date:previous.date},archived]),/already occupies/);
  assert.throws(()=>verify([{...debut,id:47},debut,archived]),/already occupies/);
  assert.doesNotThrow(()=>verify([{...debut,id:47,date:'2026-12-09'},debut,archived]));
});

test('a retry and a reviewed same-edition correction preserve existing dated routes',()=>{
  assert.doesNotThrow(()=>verify([previous]));
  assert.doesNotThrow(()=>verify([{...previous,title:'Reviewed correction'}]));
  assert.throws(()=>verify([{...previous,date:'2026-12-07'}]),/reassigns the date/);
});

test('the exporter rejects yesterday’s archive before touching the release directory',t=>{
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
  const {spawnSync}=require('node:child_process');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'daily-stale-release-'));
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  const scripts=path.join(temp,'scripts'),author=path.join(temp,'author');
  const release=path.join(temp,'demos/engineering-daily');
  const original=path.resolve(__dirname,'../demos/engineering-daily');
  for(const dir of [scripts,author,release])fs.mkdirSync(dir,{recursive:true});
  for(const file of ['sync_engineering_daily.cjs','engineering_daily_history.cjs','engineering_daily_polish.cjs'])
    fs.copyFileSync(path.join(__dirname,file),path.join(scripts,file));
  const vendor=path.join(temp,'js/vendor');
  fs.mkdirSync(vendor,{recursive:true});
  fs.copyFileSync(path.resolve(__dirname,'../js/vendor/gsap.min.js'),path.join(vendor,'gsap.min.js'));
  const index=fs.readFileSync(path.join(original,'index.html'),'utf8');
  const receipt=fs.readFileSync(path.join(original,'release.json'),'utf8');
  fs.writeFileSync(path.join(release,'index.html'),index);
  fs.writeFileSync(path.join(release,'release.json'),receipt);
  // Only the input points at real card bytes. All output paths belong to the fixture.
  fs.symlinkSync(path.join(original,'Story Cards'),path.join(author,'Story Cards'),'junction');
  const dataBlock=/(<script id="archive-data" type="application\/json">)([\s\S]*?)(<\/script>)/;
  const rows=JSON.parse(index.match(dataBlock)[2]);
  const latest=Math.max(...rows.map(row=>row.id));
  // Reconstruct yesterday's valid current flag so the history guard sees the missing issue.
  const earlier=rows.filter(row=>row.id!==latest).map((row,i)=>({...row,current:i===0}));
  const stale=index.replace(dataBlock,(_,open,data,close)=>open+JSON.stringify(earlier)+close);
  const input=path.join(author,'stale.html');
  fs.writeFileSync(input,stale);
  const run=spawnSync(process.execPath,[path.join(scripts,'sync_engineering_daily.cjs'),input],{encoding:'utf8'});
  assert.equal(run.status,1);
  assert.ok(run.stderr.includes('Candidate omits published edition '+latest),run.stderr);
  assert.deepEqual(fs.readdirSync(release).sort(),['index.html','release.json']);
  assert.equal(fs.readFileSync(path.join(release,'index.html'),'utf8'),index);
  assert.equal(fs.readFileSync(path.join(release,'release.json'),'utf8'),receipt);
});

test('Field Notes cannot reintroduce retired IDs, dates or orphaned assets',t=>{
  const {verifyFieldNotes,verifyFieldRelease}=require('./engineering_daily_history.cjs');
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
  const dir=path.resolve(__dirname,'../demos/engineering-daily');
  const rows=JSON.parse(fs.readFileSync(path.join(dir,'index.html'),'utf8').split('<script id="archive-data" type="application/json">')[1].split('</script>')[0]);
  verifyFieldRelease(dir);
  const last=rows.at(-1);
  assert.equal(last.id,54);
  assert.throws(()=>verifyFieldNotes([...rows,{...last,id:20}]),/Retired/);
  assert.throws(()=>verifyFieldNotes([{...last,current:true,date:'2026-10-27'}]),/chronology/);
  assert.throws(()=>verifyFieldNotes([{...last,current:false}]),/current/);
  assert.throws(()=>verifyFieldNotes([{...last,current:true,title:''}]),/Incomplete/);
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'notes-release-'));
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  fs.cpSync(dir,temp,{recursive:true});
  fs.writeFileSync(path.join(temp,'Story Cards','Edition 020.png'),'orphan');
  assert.throws(()=>verifyFieldRelease(temp),/Unlisted/);
});
