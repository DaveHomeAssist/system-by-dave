import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {openBrowserFixture} from './av-family-probe.mjs';

const require = createRequire(import.meta.url);
const articles = require('../av-search/catalog.json').filter(entry => entry.href.startsWith('/learn/'));

async function tabTo(page, target) {
  await target.waitFor({state:'visible'});
  for (let count = 0; count < 140; count++) {
    if (await target.evaluate(node => node === document.activeElement)) {
      assert.equal(await target.evaluate(node => node.matches(':focus-visible')),true,'Keyboard focus is visible');
      return;
    }
    await page.keyboard.press('Tab');
  }
  assert.fail('Control did not receive keyboard focus: ' + await target.textContent());
}

test('operators can start a sample, open a working tool and change the landscape panel using a keyboard', async t => {
  const {site,browser} = await openBrowserFixture(t);
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await page.goto(site.base+'/av-home/#console');
  const entry = page.getByRole('link',{name:'Pick your gig type'});
  await tabTo(page,entry);
  await page.keyboard.press('Enter');
  const picker = page.getByRole('combobox',{name:'Pick your gig type',exact:true});
  await tabTo(page,picker);
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  assert.equal(await picker.inputValue(),'keynote');
  const units = page.getByRole('combobox',{name:'Measurement units'});
  await tabTo(page,units);
  await page.keyboard.press('End');
  assert.equal(await units.inputValue(),'m');
  const firstTool = page.getByRole('list',{name:'Starter tools'}).getByRole('link').first();
  await tabTo(page,firstTool);
  const toolUrl = await firstTool.getAttribute('href');
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('Enter');
  const tool = await opened;
  await tool.waitForLoadState();
  assert.equal(new URL(toolUrl).pathname,'/ProjectorThrow/');
  await tool.waitForURL('**/ProjectorThrow/Stage3D.html*');
  assert.ok(await tool.locator('#unitToggle').isVisible());
  assert.ok((await tool.title()).includes('Stage'));
  await tool.close();

  await page.setViewportSize({width:844,height:390});
  await page.goto(site.base+'/av/?app=video');
  const switcher = page.locator('.console-shell.mode-phone > .console-quick');
  const next = switcher.getByRole('button',{pressed:false}).first();
  const panel = page.locator('.console-panel').first();
  const previous = await panel.getAttribute('data-panel');
  const name = await next.getAttribute('aria-label') || await next.innerText();
  await tabTo(page,next);
  await page.keyboard.press('Space');
  await page.waitForFunction(id => document.querySelector('.console-panel')?.dataset.panel !== id,previous);
  assert.ok(await switcher.getByRole('button',{name,exact:true,pressed:true}).isVisible());
});

test('Learn index and articles reflow at 200 and 400 percent equivalent widths and expose the skip destination', async t => {
  const {site,browser} = await openBrowserFixture(t);
  const page = await browser.newPage({reducedMotion:'reduce'});
  for (const width of [640,320]) {
    await page.setViewportSize({width,height:800*width/1280});
    for (const {href} of articles) {
      await page.goto(new URL(href,site.base).href);
      await page.evaluate(()=>document.fonts.ready);
      const dimensions = await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:innerWidth}));
      assert.ok(dimensions.page <= dimensions.viewport + 1,href+' has page-wide horizontal scrolling at '+width+' CSS px');
      await page.keyboard.press('Tab');
      assert.ok(await page.locator('.kb-skip:focus-visible').isVisible(),href);
      await page.keyboard.press('Enter');
      assert.ok(await page.getByRole('main').evaluate(node=>node === document.activeElement),href);
      assert.equal(await page.getByRole('heading',{level:1}).count(),1,href);
    }
  }
});
