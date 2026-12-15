import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openBrowserFixture, showPanel } from './av-family-probe.mjs';

test('site search reaches public guides, equipment and Daily, with categories and empty results',async t=>{
  const {site,browser}=await openBrowserFixture(t);
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(7000);
  await page.goto(site.base+'/av-home/#tools');
  const more=page.getByRole('tab',{name:'More'});
  if(await more.isVisible())await more.click();
  await page.getByRole('link',{name:'Search AV by Dave'}).click();
  const query=page.getByRole('searchbox'),results=page.locator('#results');
  await query.fill('P01');
  assert.equal(await results.getByRole('link',{name:/Barco UDM-4K22/}).getAttribute('href'),'/equipment-lab/?equipment=P01');
  await query.fill('EDID');
  await page.getByLabel('Show',{exact:true}).selectOption('Daily');
  assert.equal(await results.getByRole('link',{name:/EDID changes/i}).count(),0);
  await query.fill('red type');
  const first=results.getByRole('link',{name:/Why does red type bleed/i});
  assert.match(await first.getAttribute('href'),/^\/blog\/#view=reader&edition=54&/);
  await query.fill('EDID');
  await page.getByLabel('Show',{exact:true}).selectOption('Guide');
  assert.ok(await results.getByRole('link').count()>0);
  await query.fill('private fixture that has no match');
  assert.equal(await page.locator('#match-count').innerText(),'0 results');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

test('thirteen native result links recreate the displayed answer without saved show data or preference writes',async t=>{
  const {site,browser}=await openBrowserFixture(t);
  const source=await browser.newPage({viewport:{width:390,height:844}});
  const recipient=await browser.newPage({viewport:{width:390,height:844}});
  source.setDefaultTimeout(6000);recipient.setDefaultTimeout(6000);
  const privateLabel='RoadshowPrivate';
  await recipient.goto(site.base+'/av-search/');
  await recipient.evaluate(()=>{localStorage.setItem('av.units.v1','m');localStorage.setItem('sbd.showOps.document.v1','{"show":"Recipient show"}');});
  const cases=[
    ['','bandwidth-fit','bw-depth','10','bw-active'],['','timecode-math','tc-amount','77','tc-result'],
    ['viewing/','led-pitch','nearest',"16' 1 1/2\"",'pitch-result'],['viewing/','back-row','raster','2160','screen-result'],['viewing/','camera-width','focal','75','camera-result'],
    ['network/','uplink','dante','4','uplink-result'],['network/','poe','watts','21','poe-result'],['network/','fiber','pairs','3','fiber-result'],
    ['power-lighting/','power','volts','208','load-result'],['power-lighting/','beam','angle','44','beam-result'],['power-lighting/','patch','address','499','patch-result'],
    ['references/','color','sampling','4:2:0','samples'],['references/','levels','level','0','voltage']
  ];
  for(const [route,id,input,value,result] of cases){
    await source.goto(site.base+'/field-kit/'+route+'?sbdShow='+privateLabel+'#'+id);
    const section=source.locator('#'+id);
    const field=source.locator('#'+input);
    if(await field.evaluate(el=>el.tagName==='SELECT'))await field.selectOption(value);
    else await field.fill(value);
    const read=source.locator('#'+result);
    await read.filter({hasText:/\S/}).waitFor();
    const expected=await read.textContent();
    await section.getByRole('button',{name:'Share result'}).click();
    const link=section.getByRole('link',{name:'Open result link'});
    await link.waitFor({timeout:3000});
    const href=await link.getAttribute('href');
    assert.ok(!href.includes(privateLabel)&&!href.includes('sbdShow'));
    assert.equal(new URL(href).hash,'#'+id);
    await recipient.goto(href);
    await recipient.locator('#'+id+' .av-result-links [role=status]').filter({hasText:'Shared calculation loaded.'}).waitFor();
    assert.equal(await recipient.locator('#'+result).textContent(),expected,id);
    assert.equal(await recipient.locator('#'+input).inputValue(),value,id);
    assert.deepEqual(await recipient.evaluate(()=>[localStorage.getItem('av.units.v1'),localStorage.getItem('sbd.showOps.document.v1')]),['m','{"show":"Recipient show"}']);
  }
  const invalid=new URL(recipient.url());
  invalid.searchParams.set('in.level','private note');
  await recipient.goto(invalid.href);
  await recipient.locator('#levels .av-result-links [role=status]').filter({hasText:'invalid'}).waitFor();
  assert.equal(await recipient.locator('#level').inputValue(),'4');
});

test('all native calculator links reproduce the displayed result without reading or changing the recipient job', async t => {
  const {site,browser} = await openBrowserFixture(t);
  const source = await browser.newPage();
  const recipient = await browser.newPage({viewport:{width:390,height:844}});
  const secret = 'PrivateProduction';
  await source.addInitScript(value=>{
    localStorage.setItem('avCalculator.v1',JSON.stringify({powerMethod:'watts',deviceWatts:315,powerFactor:.83,
      delayDistance:91,screenWidth:19.4,bitrate:88,dropLength:65,splTargetDist:64,
      ledProductName:value,ledSpecSource:'https://example.com/'+value,ledCabinetsWide:6,
      ledCabinetsHigh:4,ledMaxWattsEach:220,ledPowerFactor:.92,ledPowerFactorEntered:true}));
  },secret);
  await recipient.goto(site.base+'/av-search/result/');
  const original=await recipient.evaluate(()=>{
    localStorage.setItem('avCalculator.v1','{"custom":"recipient"}');
    localStorage.setItem('sbd.showOps.document.v1','{"title":"Private recipient job"}');
    localStorage.setItem('av.units.v1','m');
    return JSON.stringify({...localStorage});
  });
  const ids = {audioCard:'delayMs',projectionCard:'whiteBrightness',storageCard:'totalStorage',
    powerCard:'totalAmps',voltageDropCard:'voltageDrop',splCard:'splOut',ledWallConfigurator:'ledNativeRaster'};
  for(const [id,output] of Object.entries(ids)){
    const tool = id==='ledWallConfigurator' ? 'led-wall-calculator.html' : 'av-calculator.html';
    await source.goto(site.base+'/'+tool+'?sbdShow='+secret);
    const link=source.locator('[data-native-result="'+id+'"]');
    await source.waitForFunction(id=>Boolean(document.querySelector('[data-native-result="'+id+'"]')?.hasAttribute('href')),id);
    const href=await link.getAttribute('href');
    assert.ok(!href.includes(secret)&&!href.includes('sbdShow')&&!href.includes('ledProductName')&&!href.includes('ledSpecSource'));
    const expected=await source.locator('#'+output).textContent();
    await recipient.goto(new URL(href,site.base).href);
    await recipient.locator('#status').filter({hasText:'Calculated from'}).waitFor({timeout:5000});
    assert.ok((await recipient.locator('#results dd').allTextContents()).includes(expected),id+' '+expected);
    assert.equal(await recipient.evaluate(()=>JSON.stringify({...localStorage})),original);
  }
  for(const suffix of ['&ledMode=layout','&label=Private','&ledPowerFactor=0']){
    const url=await source.locator('[data-native-result="ledWallConfigurator"]').getAttribute('href');
    await recipient.goto(new URL(url+suffix,site.base).href);
    await recipient.getByRole('status').filter({hasText:'could not be opened'}).waitFor();
    assert.equal(await recipient.locator('#report').isVisible(),false);
    assert.equal(await recipient.evaluate(()=>JSON.stringify({...localStorage})),original);
  }
});
