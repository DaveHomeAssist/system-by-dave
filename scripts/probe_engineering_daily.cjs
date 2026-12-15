'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

// Render unpublished candidate records in an intercepted browser response only.
async function checkEditorialTracks(browser,url){
 const {applyEditorialTracks}=require('./engineering_daily_polish.cjs');
 const context=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
 try{
  const response=await context.request.get(url);
  assert.ok(response.ok(),'Daily archive is unavailable');
  const original=await response.text();
  const data=/<script id="archive-data" type="application\/json">([\s\S]*?)<\/script>/;
  const records=JSON.parse(original.match(data)[1]);
  assert.equal(applyEditorialTracks(original,records),original,'published categories must already be registered');
  const lastId=Math.max(...records.map(r=>r.id));
  const samples=['Audio','Lighting','Network','Power'].map((track,i)=>({
   ...records[0],id:lastId+i+1,current:false,track,trackShort:track,title:'Unpublished track check '+track
  }));
  const candidate=[...records,...samples];
  const html=applyEditorialTracks(original.replace(data,()=>'<script id="archive-data" type="application/json">'+JSON.stringify(candidate)+'</script>'),candidate);
  assert.equal(applyEditorialTracks(html,candidate),html);
  assert.throws(()=>applyEditorialTracks(original,[{id:lastId+1,track:'Unregistered test track'}]),/unregistered track/);
  await context.route(url,route=>route.fulfill({contentType:'text/html',body:html}));
  const page=await context.newPage();
  for(const sample of samples){
   await page.goto(url+'#view=reader&edition='+sample.id+'&section=fact');
   await page.waitForFunction(title=>document.querySelector('#title')?.textContent===title,sample.title);
   assert.equal(await page.locator('#trackLabel').innerText(),sample.track);
   assert.match(decodeURIComponent(await page.locator('#selectedStory').getAttribute('href')),new RegExp('Edition '+String(sample.id).padStart(3,'0')+'\\.png$'));
   await page.locator('#calendarButton').click();
   await page.locator('.railChip').filter({hasText:new RegExp('^'+sample.track+'$')}).click();
   assert.equal(await page.locator('#category').inputValue(),sample.track);
   assert.ok(await page.locator('.entry[data-edition="'+sample.id+'"]').count());
  }
 }finally{await context.close();}
}

// Exercise the reusable Lab integrations on synthetic records only. These never
// go into the published HTML, search catalog, receipt or card directory.
async function labFixture(page,url,interactive,id) {
 const response=await page.request.get(url);
 assert.ok(response.ok());
 const html=(await response.text()).replace(/(<script id="archive-data" type="application\/json">)([\s\S]*?)(<\/script>)/,(_,a,json,b)=>{
  const rows=JSON.parse(json);
  const fixture={...rows[0],current:false,id,sourceUrl:'https://example.org/lab',samplingSource:null,
   title:'Browser fixture '+id,illustration:{interactive,body:'<path d="M0 0H1"/>',caption:'Lab fixture'}};
  return a+JSON.stringify([fixture,...rows]).replaceAll('<','\\u003c')+b;
 });
 await page.route(url,route=>route.fulfill({contentType:'text/html',body:html}));
 await page.goto(url+'#view=reader&edition='+id+'&section=fact');
}

async function checkLiveType(browser,url,errors){
 for(const [width,height] of [[1440,900],[680,900],[375,812],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url+'#view=reader&edition=20&section=diagram&month=2026-10');
  await page.waitForFunction(()=>window.signalLab);
  assert.equal(await page.locator('.app').getAttribute('data-workspace'),'calendar');
  assert.match(await page.locator('#archiveMessage').innerText(),/unavailable/);
  assert.ok(await page.evaluate(()=>facts.every(f=>f.id>=54)));
  await page.goto(url+'#view=reader&edition=54&section=fact&month=2026-12');
  const panel=page.locator('.proof');
  await panel.waitFor();
  const status=panel.getByRole('status');
  const select=name=>panel.locator('select[name="'+name+'"]');
  assert.match(await status.innerText(),/red L spills right/);
  assert.equal(await panel.locator('svg').count(),2);
  const original=await panel.locator('svg').last().innerHTML();
  await select('sampling').press('ArrowDown');
  assert.equal(await select('sampling').inputValue(),'444');
  assert.equal(await panel.locator('svg').first().innerHTML(),original);
  await select('sampling').press('ArrowUp');
  assert.notEqual(await panel.locator('svg').first().innerHTML(),original);
  const cases=await panel.evaluate(host=>{
   const results=[];
   for(const sampling of ['422','444']) for(const ink of ['red','white','blue','green'])
    for(const weight of ['1','2','3']) for(const origin of ['0','1']){
     for(const [name,value] of Object.entries({sampling,ink,weight,origin})) {
      const menu=host.querySelector('select[name="'+name+'"]');
      menu.value=value;menu.dispatchEvent(new Event('change',{bubbles:true}));
     }
     const [out,ref]=host.querySelectorAll('svg');
     const expected=sampling==='422'&&ink!=='white'&&!(weight==='2'&&origin==='0');
     const equal=out.innerHTML===ref.innerHTML;
     const white=out.firstElementChild.innerHTML===ref.firstElementChild.innerHTML;
     results.push(equal!==expected && (Number(host.dataset.changed)>0)===expected && white);
    }
   return results;
  });
  assert.equal(cases.length,48);assert.ok(cases.every(Boolean));
  await page.reload();await panel.waitFor();
  assert.equal(await select('origin').inputValue(),'1');
  assert.equal(await select('ink').inputValue(),'green');
  await panel.getByRole('button',{name:'Reset',exact:true}).press('Enter');
  assert.equal(await panel.getAttribute('data-changed'),'66');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth));
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.match(await page.locator('#source a').first().getAttribute('href'),/extron.com.+vector_4k_scaling_brochure/);
  assert.match(await page.locator('#source a').last().getAttribute('href'),/rfc4175/);
  const [card] = await Promise.all([page.context().waitForEvent('page'),page.locator('#selectedStory').click()]);
  await card.waitForLoadState();
  assert.match(card.url(),/Edition%20054\.png$/);
  assert.deepEqual(await card.locator('img').evaluate(async image=>{
    await image.decode();return [image.naturalWidth,image.naturalHeight];
  }),[1080,1920]);
  await page.close();
 }
}


async function checkFrameCadence(browser, url, errors) {
 for (const [width,height] of [[1440,900],[680,900],[375,812],[320,256]]) {
  const reducedMotion = width === 1440 ? 'no-preference' : 'reduce';
  const page = await browser.newPage({viewport:{width,height},reducedMotion});
  page.on('pageerror', error => errors.push(error.message));
  await labFixture(page,url,'frame-cadence',90043);
  const reader = page.locator('#readerCadenceMonitor');
  const mode = reader.getByRole('combobox',{name:'Frame Rate mode'});
  const slot = reader.getByRole('slider',{name:'Output frame slot'});
  const status = reader.getByRole('status');
  const picture = reader.locator('.cadencePictureId');
  assert.equal(await slot.inputValue(),'1002');
  assert.match(await status.textContent(),/REPEATED PICTURE.*F1000/);
  const markerPosition = await reader.locator('.cadenceMarker').evaluate(node=>node.style.left);
  await slot.press('ArrowLeft');
  assert.equal(await slot.inputValue(),'1001');
  assert.equal(await picture.textContent(),'F1000');
  assert.equal(await reader.locator('.cadenceMarker').evaluate(node=>node.style.left),markerPosition);
  await mode.press('ArrowUp');
  assert.equal(await mode.inputValue(),'off');
  assert.match(await status.textContent(),/NEXT PICTURE.*F1001/);
  assert.equal(await reader.locator('.cadenceRate').textContent(),'59.94p output');
  await reader.getByRole('combobox',{name:'Cadence input rate'}).selectOption('60');
  await mode.selectOption('fractional');
  await slot.fill('1000');
  assert.match(await status.textContent(),/SKIPPED PICTURE.*F1000 is skipped/);
  await page.reload();
  assert.equal(await slot.inputValue(),'1000');
  assert.equal(await mode.inputValue(),'fractional');
  await reader.getByRole('button',{name:'Open 3D Signal Lab'}).click();
  await page.waitForFunction(()=>signalLab.snapshot().mode==='cadence' && signalLab.snapshot().drawn>0);
  assert.match(await page.locator('#labReadout').textContent(),/59.94p.*F1000 is skipped/);
  await page.locator('#labProgress').press('ArrowRight');
  assert.match(await page.locator('#labReadout').textContent(),/F1002/);
  if (reducedMotion === 'reduce') {
   assert(await page.locator('#labPlay').isDisabled());
  } else {
   await page.locator('#labPlay').click();
   await page.waitForFunction(()=>signalLab.snapshot().progress>.54);
   await page.locator('#labPlay').click();
   assert.equal(await page.evaluate(()=>signalLab.snapshot().playing),false);
  }
  const lab = page.locator('#labCadenceMonitor');
  if (!await lab.isVisible()) await page.locator('[data-lab-page="controls"]').click();
  assert.equal(await lab.getByRole('combobox',{name:'Frame Rate mode'}).inputValue(),'fractional');
  await lab.getByRole('button',{name:'Reset example'}).click();
  assert.match(await lab.getByRole('status').textContent(),/REPEATED PICTURE.*F1000/);
  await lab.getByRole('button',{name:'Read Edition 90043'}).click();
  assert.equal(await slot.inputValue(),'1002');
  assert.equal(await mode.inputValue(),'integer');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await page.locator('#source a').first().getAttribute('href'),'https://example.org/lab');
  await page.close();
 }
}

async function checkQuadSdi(browser,url,errors) {
 const matrix=[[1440,900],[375,812],[320,256]];
 for(const [width,height] of matrix){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:width===1440?'no-preference':'reduce'});
  page.on('pageerror',error=>errors.push(error.message));
  await labFixture(page,url,'quad-sdi',90042);
  const reader=page.locator('#readerSdiMonitor');
  const status=reader.getByRole('status');
  const rate=index=>reader.getByRole('combobox',{name:'SDI '+index+' frame rate'});
  const mapping=index=>reader.getByRole('combobox',{name:'SDI '+index+' pixel mapping'});
  const path=index=>reader.locator('[data-input="'+index+'"] path');
  assert.equal(await rate(4).inputValue(),'60');
  assert.match(await status.textContent(),/BLOCKED.*SDI 4: 60p vs 59.94p/);
  assert.notEqual(await path(1).getAttribute('d'),await path(4).getAttribute('d'),'The offset must be visible on the initial scope');
  assert.equal(await path(4).evaluate(node=>getComputedStyle(node).stroke),'rgb(255, 203, 136)');
  const initialPath=await path(4).getAttribute('d');
  await reader.getByRole('slider').fill('9');
  assert.notEqual(await path(4).getAttribute('d'),initialPath,'Time scrubbing must expose fractional rate drift');
  await rate(4).press('ArrowUp');
  assert.equal(await rate(4).inputValue(),'59.94','Keyboard can match the frame rate');
  assert.match(await status.textContent(),/ELIGIBLE/);
  assert.equal(await path(1).getAttribute('d'),await path(4).getAttribute('d'));
  await mapping(2).selectOption('sqd');
  assert.match(await status.textContent(),/BLOCKED.*SDI 2: SQD vs 2SI/);
  assert.equal(await path(1).getAttribute('d'),await path(2).getAttribute('d'),'A mapping change does not change frame timing');
  await rate(3).selectOption('off');
  assert.match(await status.textContent(),/SDI 3: no signal/);
  assert.equal(await path(3).getAttribute('d'),'M0 22H320');
  await rate(1).selectOption('50');
  assert.match(await status.textContent(),/Compared with SDI 1/);
  await rate(1).selectOption('59.94');
  await page.waitForFunction(()=>location.hash.includes('sdi=')&&location.hash.includes('sditime=9'));
  await page.reload();
  await reader.waitFor();
  assert.equal(await mapping(2).inputValue(),'sqd');
  assert.equal(await rate(3).inputValue(),'off');
  assert.equal(await reader.getByRole('slider').inputValue(),'9');
  await reader.getByRole('button',{name:'Open 3D Signal Lab'}).click();
  assert.match(page.url(),/view=lab.*model=sdi/);
  await page.waitForFunction(()=>signalLab.snapshot().mode==='sdi'&&signalLab.snapshot().drawn>0);
  assert.equal(await page.evaluate(()=>signalLab.snapshot().packets?.output),false);
  const angle=await page.evaluate(()=>signalLab.snapshot().angle);
  await page.locator('#labStage').press('ArrowRight');
  assert(await page.evaluate(angle=>signalLab.snapshot().angle>angle,angle),'3D model keeps the existing keyboard orbit');
  const lab=page.locator('#labSdiMonitor');
  if(!await lab.isVisible()) await page.getByRole('button',{name:'Adjust inputs',exact:true}).click();
  assert.equal(await lab.getByRole('slider').inputValue(),'9','Opening 3D must preserve elapsed time');
  assert.equal(await lab.getByRole('combobox',{name:'SDI 2 pixel mapping'}).inputValue(),'sqd');
  assert.equal(await lab.getByRole('combobox',{name:'SDI 3 frame rate'}).inputValue(),'off');
  await lab.getByRole('combobox',{name:'SDI 2 pixel mapping'}).selectOption('2si');
  await lab.getByRole('combobox',{name:'SDI 3 frame rate'}).selectOption('59.94');
  assert.match(await lab.getByRole('status').textContent(),/ELIGIBLE/);
  await page.getByRole('button',{name:'3D view',exact:true}).click();
  await page.waitForFunction(()=>signalLab.snapshot().packets?.output===true);
  if(width===1440){
   const prior=await page.evaluate(()=>signalLab.snapshot().progress);
   await page.getByRole('button',{name:'Play',exact:true}).click();
   await page.waitForFunction(prior=>signalLab.snapshot().progress>prior+.02,prior);
   await page.getByRole('button',{name:'Pause',exact:true}).click();
   assert.equal(await page.evaluate(()=>signalLab.snapshot().playing),false);
   await lab.getByRole('slider').fill('9');
  }else assert(await page.getByRole('button',{name:'Play',exact:true}).isDisabled());

  const fitted=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight);
  assert(fitted,'Quad Link Lab must keep the viewport shell contained');
  if(!await lab.isVisible()) await page.getByRole('button',{name:'Adjust inputs',exact:true}).click();
  await lab.getByRole('button',{name:'Read Edition 90042'}).click();
  assert.equal(await reader.getByRole('slider').inputValue(),'9','Returning to the reader must preserve elapsed time');
  assert.equal(await rate(3).inputValue(),'59.94');
  assert.match(await status.textContent(),/ELIGIBLE/);
  await reader.getByRole('button',{name:'Reset example'}).click();
  assert.equal(await rate(4).inputValue(),'60');
  assert.match(await status.textContent(),/BLOCKED/);
  await page.close();
 }
}

(async()=>{
 const base=(process.env.BASE_URL||'http://127.0.0.1:8000').replace(/\/$/,''),url=base+'/demos/engineering-daily/';
 const launch={headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']};
 if(process.env.CHROME_BIN)launch.executablePath=process.env.CHROME_BIN;
 else if(process.env.CHROME_CHANNEL)launch.channel=process.env.CHROME_CHANNEL;
 const browser=await chromium.launch(launch),errors=[],views=[];let guideReference;
 for(const [width,height] of [[1440,900],[680,900],[375,812],[320,256],[3840,1080]]){
  const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(url);assert.equal(response.status(),200);await page.waitForFunction(()=>window.signalLab);
  assert.equal(await page.locator('.app').getAttribute('data-workspace'),'calendar');
  const targets=async()=>{
   await page.waitForTimeout(40);
   const small=await page.evaluate(()=>[...document.querySelectorAll('.app button,.app a,.app input,.app select')].filter(el=>el.getClientRects().length&&!el.disabled&&getComputedStyle(el).visibility!=='hidden').filter(el=>{const r=el.getBoundingClientRect();return r.width<43.5||r.height<43.5;}).map(el=>el.id||el.className));
   assert.deepEqual(small,[],'Targets below 44px '+width+'x'+height);
  };
  await targets();
  if(await page.locator('#calendarDatePager').isVisible()){
   while(await page.locator('#calendarDatesPrev').isEnabled())await page.locator('#calendarDatesPrev').click();
   const dates=new Set();let count=0;
   for(;;){for(const date of await page.locator('.calendarDay:visible').evaluateAll(nodes=>nodes.map(node=>node.dataset.date)))dates.add(date);await targets();if(!await page.locator('#calendarDatesNext').isEnabled())break;await page.locator('#calendarDatesNext').click();assert(++count<31);}
   const expectedDays=await page.evaluate(()=>{const [year,month]=calendarMonth.split('-').map(Number);return new Date(Date.UTC(year,month,0)).getUTCDate();});assert.equal(dates.size,expectedDays);const last=await page.locator('#calendarDatePage').textContent();await page.reload();await page.waitForFunction(()=>window.signalLab);assert.equal(await page.locator('#calendarDatePage').textContent(),last);
  }
  assert.equal(await page.locator('.dailySkip').getAttribute('href'),'#daily-main');
  await page.locator('#calendarToday').click();
  // A month change replays the calendar's cell reveal, which starts at visibility:hidden; wait it out, but no longer than the reveal takes.
  assert(await page.locator('.calendarDay[aria-current="date"]').waitFor({state:'visible',timeout:3000}).then(()=>true,()=>false),'Today is hidden behind date pagination');
  assert(await page.locator('.appHeader a[href="/"]').isVisible());assert(await page.locator('.appHeader a[href="/demos/"]').isVisible());
  for(const theme of ['light','dark']){
   await page.evaluate(theme=>{setTheme(theme);search='optical';document.getElementById('search').value=search;renderList();display(facts.find(f=>![f.title,f.date,f.trackShort,String(f.id).padStart(3,'0')].join(' ').toLowerCase().includes(search)));showWorkspace('archive');},theme);
   assert(await page.locator('#selectionContext').isVisible());await page.locator('#revealSelection').click();
   await targets();
   assert.equal(await page.locator('#search').inputValue(),'');assert(await page.locator('#selectionContext').isHidden());
   await page.evaluate(()=>{showWorkspace('reader');setReaderTab('fact');});await page.waitForTimeout(30);
   assert.equal(await page.locator('.reader [role="tab"]').count(),0);
   const complete=await page.evaluate(()=>['#readerFact','#readerWhy p','#readerCheck p'].every((selector,index)=>document.querySelector(selector).textContent===[selected.fact,selected.why,selected.takeaway][index]));
   assert(complete);
   assert(await page.locator('#source a').first().isVisible());
   await page.evaluate(()=>{const edition=facts.find(f=>f.illustration?.alternateBody);if(edition)display(edition);});
   const control=page.locator('.diagramModes button').last();
   if(await control.count()){
    const colors=await page.locator('#editionIllustration text[fill]').evaluateAll(labels=>labels.map(label=>[label.getAttribute('fill'),getComputedStyle(label).fill]));
    for(const [hex,css] of colors){
     const rgb=hex.slice(1).match(/../g).map(channel=>parseInt(channel,16));
     assert.equal(css,'rgb('+rgb.join(', ')+')','Instrument label must retain its specified color');
    }
    await control.press('Enter');
    assert.equal(await control.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#editionIllustration figcaption').textContent(),await page.evaluate(()=>selected.illustration.alternateCaption));
    const before=page.getByRole('button',{name:'Before',exact:true});
    await before.press('Space');
    assert.equal(await before.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#editionIllustration figcaption').textContent(),await page.evaluate(()=>selected.illustration.caption));
   }
   await targets();
   await page.evaluate(()=>{showWorkspace('lab');signalLab.setPage('controls');});
   await page.selectOption('#labMode','redundancy');if(await page.locator('#labFailure').getAttribute('aria-pressed')==='true')await page.locator('#labFailure').click();await page.locator('#labFailure').click();
   assert.match(await page.locator('#labControlCondition').textContent(),/interrupted/);
   assert.equal(await page.locator('#labControlOutcome').textContent(),'Illustrated output: '+await page.locator('#labReadout').textContent());
   const bounds=await page.evaluate(()=>{
    const shell=document.querySelector('.labShell').getBoundingClientRect();
    const clipped=[...document.querySelectorAll('.labBar button,.labBar select,.labControls button,.labControls input,#labControlOutcome')].filter(el=>el.getClientRects().length).filter(el=>{const r=el.getBoundingClientRect();return r.top<shell.top-1||r.bottom>shell.bottom+1||r.left<shell.left-1||r.right>shell.right+1;}).map(el=>el.id||el.textContent);
    return {root:document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth,headerTop:document.querySelector('.appHeader').getBoundingClientRect().top,clipped};
   });assert(bounds.root);assert(bounds.headerTop>=0,'Header scrolled out of view '+width+'x'+height);assert.deepEqual(bounds.clipped,[],'Clipped controls '+width+'x'+height);
   await targets();
   if(height<=500){
    while(await page.locator('.labControlPager [data-delta="-1"]').isEnabled())await page.locator('.labControlPager [data-delta="-1"]').click();
    let reached=1;while(await page.locator('.labControlPager [data-delta="1"]').isEnabled()){await page.locator('.labControlPager [data-delta="1"]').click();await targets();assert(++reached<=6);}assert.equal(reached,5);
    while(await page.locator('.labControlPager [data-delta="-1"]').isEnabled())await page.locator('.labControlPager [data-delta="-1"]').click();
   }
   await page.locator('[data-lab-page="guide"]').click();await page.waitForTimeout(50);
   while(await page.locator('#labGuidePrev').isEnabled())await page.locator('#labGuidePrev').click();
   const guideText=[[],[],[],[]];let guidePages=0;
   for(;;){
    await targets();const index=await page.evaluate(()=>signalLab.snapshot().guide);guideText[index].push(await page.locator('#labGuideText').textContent());
    const readable=await page.evaluate(()=>{const r=document.getElementById('labGuideText').getBoundingClientRect(),b=document.querySelector('.guideFooter').getBoundingClientRect();return r.bottom<=b.top+1;});assert(readable,'Guide text clipped');
    if(!await page.locator('#labGuideNext').isEnabled())break;await page.locator('#labGuideNext').click();assert(++guidePages<100);
   }
   const full=guideText.map(parts=>parts.join(' '));if(!guideReference)guideReference=full;else assert.deepEqual(full,guideReference,'Guide content lost across pages');
   await page.locator('[data-lab-page="controls"]').click();
   views.push({width,height,theme,...bounds});
   if(process.env.EVIDENCE_DIR)await page.screenshot({path:process.env.EVIDENCE_DIR+'/public-'+width+'-'+height+'-'+theme+'.png'});
  }
  const href=await page.locator('#selectedStory').getAttribute('href'),png=await page.request.get(new URL(href,url).href),bytes=await png.body();
  assert.equal(png.status(),200);assert(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));assert.equal(bytes.readUInt32BE(16),1080);assert.equal(bytes.readUInt32BE(20),1920);
  await page.reload();await page.waitForFunction(()=>window.signalLab);assert.equal(await page.locator('#labMode').inputValue(),'redundancy');assert.match(await page.locator('#labControlCondition').textContent(),/interrupted/);
  await page.close();
 }
 await checkLiveType(browser,process.env.SDI_BLOG_URL||url,errors);
 await checkQuadSdi(browser,process.env.SDI_BLOG_URL||url,errors);
 await checkFrameCadence(browser,process.env.SDI_BLOG_URL||url,errors);
 await checkEditorialTracks(browser,process.env.SDI_BLOG_URL||url);
 assert.deepEqual(errors,[]);const report={url,browser:browser.version(),views,errors};console.log(JSON.stringify(report));
 if(process.env.EVIDENCE_DIR)require('node:fs').writeFileSync(process.env.EVIDENCE_DIR+'/public-results.json',JSON.stringify(report,null,2));
 await browser.close();
})().catch(error=>{console.error(error);process.exit(1);});
