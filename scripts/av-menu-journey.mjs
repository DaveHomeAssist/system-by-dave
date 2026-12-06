// Follow the public topic/submenu interaction rather than bypassing hidden controls.
export async function closeTopics(page) {
  for (const dialog of await page.locator('dialog.topic-menu[open]').all()) await dialog.getByRole('button', { name: /^Close / }).click();
}
export async function suiteTopic(page, topic) {
  await closeTopics(page);
  await page.locator('.suite-header').getByRole('button', { name: /^Menu/ }).click();
  await page.locator('dialog.topic-menu[open]').getByRole('button', { name: new RegExp(`^${topic}`) }).click();
}
export async function workspaceTopic(page, topic) {
  await closeTopics(page);
  await page.locator('.console-strip > button[aria-haspopup="dialog"]').click();
  await page.locator('dialog.topic-menu[open]').getByRole('button', { name: new RegExp(`^${topic}`) }).click();
}
export async function viewNames(page) {
  await workspaceTopic(page, 'Views');
  const names = await page.getByRole('tab').allTextContents();
  await closeTopics(page);
  return names;
}
export async function selectView(page, name) {
  await workspaceTopic(page, 'Views');
  await page.getByRole('tab', { name, exact: typeof name === 'string' }).click();
}
/* Wait until the shell shows the presentation its window calls for, and return it. "phone" is one panel
   with the switcher: under 720px wide, and on a phone held sideways (under 500px tall, under 1100px wide)
   for a view of three or more panels. "tablet" is two across under 1100px; otherwise "desktop". The
   shell reports the view's panel count on its root element, so this never has to guess from a resize. */
export async function shellMode(page) {
  const mode = await page.waitForFunction(() => {
    const sideways = innerWidth < 1100 && innerHeight < 500 && Number(document.querySelector('.suite-app')?.dataset.panels) > 2;
    const expected = innerWidth < 720 || sideways ? 'phone' : innerWidth < 1100 ? 'tablet' : 'desktop';
    return document.querySelector('.console-shell')?.classList.contains(`mode-${expected}`) ? expected : false;
  });
  return mode.jsonValue();
}
export async function recallPanel(page, name) {
  await closeTopics(page);
  if (await shellMode(page) === 'phone') {
    await page.locator('.console-shell > .console-quick').getByRole('button', { name, exact: true }).click();
  } else {
    await workspaceTopic(page, 'Panels');
    await page.locator('dialog.topic-menu[open] .console-quick').getByRole('button', { name, exact: true }).click();
  }
}
export async function savePack(page) {
  await suiteTopic(page, 'Project');
  await page.locator('.suite-actions button.primary').click();
  await closeTopics(page);
}
