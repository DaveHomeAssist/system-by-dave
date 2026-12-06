import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serveFamilies } from './av-family-probe.mjs';
import { suiteTopic, closeTopics, shellMode } from './av-menu-journey.mjs';
const server=await serveFamilies();
const browser=await chromium.launch({headless:true,...(process.env.CHROME_CHANNEL ? {channel:process.env.CHROME_CHANNEL} : process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {}),args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:1051,height:881}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${process.env.AV_MENU_BASE || server.base}/av/?app=video`);
 await page.locator('.react-flow').waitFor();
 assert.equal(await page.locator('.react-flow__attribution').count(),0);
 const metrics=await page.evaluate(()=>{const grid=document.querySelector('.console-grid').getBoundingClientRect();const panel=document.querySelector('[data-panel="flow"]').getBoundingClientRect();const canvas=document.querySelector('.flow-canvas').getBoundingClientRect();return {gridTop:grid.top,workspaceHeight:grid.height,canvasHeight:canvas.height,panelHeight:panel.height}});
 assert.ok(metrics.gridTop<=160,JSON.stringify(metrics));
 assert.ok(metrics.canvasHeight/metrics.panelHeight>.75,JSON.stringify(metrics));
 if (process.env.AV_MENU_EVIDENCE) await page.screenshot({path:process.env.AV_MENU_EVIDENCE});
 // One tap light toggle beside Menu, on the Gaffer and Call Sheet palette: the accent is the ink, not orange.
 const toggle=page.locator('.suite-theme-toggle button');
 const before=await page.evaluate(()=>document.documentElement.dataset.avTheme);
 await toggle.click();
 const after=await page.evaluate(()=>document.documentElement.dataset.avTheme);
 assert.notEqual(after,before);
 assert.ok(['light','dark','white','black'].includes(after));
 assert.equal(await page.evaluate(()=>localStorage.getItem('av-theme-mode.v1')),after);
 const accent=await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--av-accent').trim().toLowerCase());
 assert.ok(['#141412','#f2f0e9'].includes(accent),`console accent is the ink, not ${accent}`);
 await suiteTopic(page,'Appearance');
 await page.getByLabel('Palette',{exact:true}).selectOption('light');
 await page.getByRole('button',{name:'Back to Menu',exact:true}).click();
 assert.equal(await page.locator('dialog[open]').getByRole('heading',{name:'Menu',exact:true}).count(),1);
 assert.equal(await page.getByLabel('Palette',{exact:true}).count(),0);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('dialog[open]').count(),0);
 assert.ok(await page.locator('.suite-header > .suite-actions > button').evaluate(e=>e===document.activeElement));
 await page.getByRole('button',{name:/^Diagram/}).click();
 await page.locator('dialog[open]').getByRole('button',{name:/^Devices/}).click();
 await page.locator('dialog[open]').getByRole('button',{name:'Add device',exact:true}).click();
 // Gear choices: device types, then the Gear Reference library. One fills the name and role; a typed name is kept.
 const addDevice=page.getByRole('dialog',{name:'Add device',exact:true});
 // One top bar: the title and its only close. No second Cancel at the bottom.
 assert.equal(await addDevice.getByRole('button',{name:'Cancel',exact:true}).count(),0);
 await addDevice.locator('header').getByRole('button',{name:'Close',exact:true}).click();
 await addDevice.waitFor({state:'hidden'});
 await page.getByRole('button',{name:/^Diagram/}).click();
 await page.locator('dialog[open]').getByRole('button',{name:/^Devices/}).click();
 await page.locator('dialog[open]').getByRole('button',{name:'Add device',exact:true}).click();
 const gear=addDevice.getByLabel('Gear'), deviceName=addDevice.getByLabel('Device name',{exact:true}), deviceRole=addDevice.getByLabel('Device role');
 await gear.locator('optgroup[label^="Gear Reference"] option').first().waitFor({state:'attached'});
 assert.deepEqual(await gear.locator('optgroup').evaluateAll(groups=>groups.slice(0,4).map(group=>group.label)),['Sources','Converters','Routing and processing','Destinations']);
 await gear.selectOption({label:'BirdDog P240'});
 assert.equal(await deviceName.inputValue(),'BirdDog P240'); assert.equal(await deviceRole.inputValue(),'source');
 await gear.selectOption({label:'Projector'});
 assert.equal(await deviceName.inputValue(),'Projector 1'); assert.equal(await deviceRole.inputValue(),'destination');
 await deviceName.fill('Synthetic camera');
 await gear.selectOption({label:'Camera'});
 assert.equal(await deviceName.inputValue(),'Synthetic camera','a typed name is kept'); assert.equal(await deviceRole.inputValue(),'source');
 await page.getByRole('button',{name:'Add to diagram',exact:true}).click();
 await page.locator('.react-flow__node').waitFor();
 assert.equal(await page.locator('.react-flow__attribution').count(),0);
 for(const [width,height] of [[1440,900],[1051,881],[680,700],[375,812],[844,390],[320,256],[3840,1080]]){
  await page.setViewportSize({width,height});
  // Video's three-panel view is one panel with the switcher at 844 by 390 (PHONE-LANDSCAPE-1).
  const mode = await shellMode(page);
  assert.equal(mode, width < 720 || (width === 844 && height === 390) ? 'phone' : width < 1100 ? 'tablet' : 'desktop', `presentation at ${width} by ${height}`);
  if (width >= 720 && height <= 500) assert.ok(await page.locator('.suite-header h1').evaluate(title => { const box = title.getBoundingClientRect(); return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === title; }), 'Active app title remains visible in the short control row');
  await suiteTopic(page,'Appearance');
  const d=await page.locator('dialog[open]').boundingBox(); assert.ok(d.x>=0&&d.y>=0&&d.x+d.width<=width+1&&d.y+d.height<=height+1,JSON.stringify(d));
  const targets = await page.locator('dialog[open] button:visible').evaluateAll(buttons => buttons.map(button => { const box = button.getBoundingClientRect(); return { width: box.width, height: box.height }; }));
  assert.ok(targets.every(box => box.width >= 44 && box.height >= 44), JSON.stringify(targets));
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('dialog[open]').evaluate(e=>e.contains(document.activeElement)));
  await closeTopics(page);
  const diagram = page.getByRole('button', { name: 'Diagram', exact: true });
  assert.ok(await diagram.evaluate(button => { const box = button.getBoundingClientRect(), panel = button.closest('.console-panel').getBoundingClientRect(); const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2); return box.top >= panel.top && box.bottom <= panel.bottom && Boolean(hit && (hit === button || button.contains(hit))); }), `Diagram tools reachable at ${width} by ${height}`);
  await diagram.click();
  await page.locator('dialog[open]').getByRole('heading', { name: 'Diagram', exact: true }).waitFor();
  await closeTopics(page);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight));
 }
 await page.setViewportSize({width:1051,height:881});
 // An options menu has one dismiss control, in its title row; Close panel is the only item that says close.
 const options=page.getByRole('button',{name:'Signal Flow options',exact:true}), menu=page.getByRole('menu',{name:'Panel options',exact:true});
 await options.click();
 assert.deepEqual(await menu.getByRole('button').evaluateAll(buttons=>buttons.map(button=>button.getAttribute('aria-label')||button.textContent)),['Close menu']);
 assert.deepEqual(await menu.getByRole('menuitem').evaluateAll(items=>items.map(item=>item.textContent).filter(name=>/close/i.test(name))),['Close panel']);
 assert.ok(await menu.evaluate(element=>{const box=element.getBoundingClientRect();return box.left>=0&&box.top>=0&&box.right<=innerWidth&&box.bottom<=innerHeight;}),'menu stays inside the screen');
 await options.click(); assert.equal(await menu.count(),0,'the trigger closes its own menu');
 await options.click(); await menu.waitFor();
 await page.locator('.suite-header h1').click(); assert.equal(await menu.count(),0,'a press outside closes the menu');
 await options.click(); await menu.getByRole('button',{name:'Close menu',exact:true}).click(); assert.equal(await menu.count(),0);
 await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Signal Flow options');
 await options.click();
 await page.getByRole('menuitem',{name:'Change panel…',exact:true}).click();
 const chooser=page.getByRole('dialog',{name:'Add panel',exact:true});
 // The first step is a two-column grid of icon tiles, one per group.
 const tiles=chooser.getByRole('group',{name:'Panel categories'}).getByRole('button');
 assert.equal(await tiles.count(),11);
 assert.ok(await tiles.evaluateAll(buttons=>buttons.every(button=>button.querySelector('svg path')&&button.getBoundingClientRect().height>=44&&button.scrollWidth<=button.clientWidth+1)),'every group tile has its icon and fits its name');
 assert.equal(await chooser.getByRole('group',{name:'Panel categories'}).evaluate(group=>getComputedStyle(group).gridTemplateColumns.split(' ').length),2);
 await chooser.getByRole('button',{name:'Lighting',exact:true}).click();
 assert.equal(await chooser.getByRole('group',{name:'Panel categories'}).count(),0);
 assert.ok(await chooser.locator('.console-choices button').count()>0);
 // One top bar holds Back, the group name, search and Close. Everything under it is options, all of them in view.
 const inView=buttons=>buttons.every(button=>{const box=button.getBoundingClientRect(),list=button.parentElement.getBoundingClientRect();return box.top>=list.top-1&&box.bottom<=list.bottom+1&&box.bottom<=innerHeight;});
 const bar=chooser.locator('.console-chooser-bar');
 assert.deepEqual(await bar.evaluate(element=>[...element.children].map(child=>child.getAttribute('aria-label')||child.querySelector('input')?.getAttribute('aria-label')||child.textContent)),['Back','Lighting','Search panels','Close']);
 assert.equal(await bar.evaluate(element=>new Set([...element.children].map(child=>{const box=child.getBoundingClientRect();return Math.round(box.top+box.height/2);})).size),1,'the bar is one row');
 assert.deepEqual(await chooser.evaluate(dialog=>[...dialog.children].map(child=>child.className)),['console-chooser-bar','console-choices'],'nothing but the bar and the options');
 assert.ok(await chooser.locator('.console-choices button').evaluateAll(inView),'every Lighting option is in view');
 await chooser.getByRole('button',{name:'Back',exact:true}).click();
 assert.equal(await chooser.locator('.console-choices').count(),0);
 assert.equal(await chooser.getByRole('group',{name:'Panel categories'}).count(),1);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('dialog[open]').count(),0);
 await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Signal Flow options');
 // A short screen: the chooser rises from where it opened so the largest group still shows every option.
 await page.setViewportSize({width:1024,height:580});
 await options.click(); await page.getByRole('menuitem',{name:'Change panel…',exact:true}).click();
 await chooser.getByRole('button',{name:'AV Video',exact:true}).click();
 assert.equal(await chooser.locator('.console-choices button').count(),10);
 assert.ok(await chooser.locator('.console-choices button').evaluateAll(inView),'all ten AV Video panels are in view at 1024 by 580');
 assert.ok(await chooser.evaluate(dialog=>{const box=dialog.getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight&&box.right<=innerWidth;}),'the chooser stays inside the screen');
 await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
 assert.equal(await page.locator('dialog[open]').count(),0);
 assert.deepEqual(errors,[]); console.log('PASS menu acceptance',metrics);
} finally {await browser.close();await server.close();}
