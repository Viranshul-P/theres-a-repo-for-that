import { expect, test } from '@playwright/test';

test('a search finds a tool', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('I want to').fill('split bills with friends');
  await expect(page.getByRole('status')).toHaveText('There’s a repo for that.');
  await expect(page.getByRole('link', { name: 'Spliit' }).first()).toBeVisible();
});

test('a search with no answer says so', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('I want to').fill('qwzx vbnm plkj');
  await expect(page.getByRole('status')).toHaveText('There’s no repo for that. Yet.');
  await expect(page.getByRole('link', { name: 'Ask for this tool' })).toBeVisible();
});

test('a tool page opens from the search', async ({ page }) => {
  await page.goto('./?q=split%20bills%20with%20friends');
  await page.getByRole('link', { name: 'Spliit' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Spliit' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How to use it' })).toBeVisible();
});

test('"Add a tool" hands the filled-in file to GitHub', async ({ page }) => {
  let sent = '';
  // Nothing really leaves the machine: we only look at the address GitHub would get.
  await page.route('https://github.com/**', (route) => {
    sent = route.request().url();
    return route.fulfill({ body: 'stand-in for GitHub', contentType: 'text/plain' });
  });
  await page.goto('add/');
  await page.getByLabel('Link on GitHub').fill('https://github.com/example/nothing-here');
  await page.getByLabel('Name').fill('Nothing Here');
  await page.getByLabel('What it does').fill('Does nothing at all.');
  await page.getByLabel('What would someone type').fill('do nothing');
  await page.getByLabel('Topic').selectOption({ index: 1 });
  await page.getByRole('checkbox', { name: 'web browser' }).check();
  await page.getByLabel('How do you start using it?').fill('Open it.');
  await page.getByRole('button', { name: 'Continue on GitHub' }).click();
  await expect.poll(() => sent).toContain('filename=tools%2Fnothing-here.json');
  const file = JSON.parse(new URL(sent).searchParams.get('value')!);
  expect(file).toMatchObject({ name: 'Nothing Here', repo: 'example/nothing-here', runsOn: ['web browser'] });
});

test('collect-emails finds addresses inside its frame', async ({ page }) => {
  await page.goto('tool/collect-emails/');
  const tool = page.frameLocator('iframe');
  await tool.getByLabel('Paste your messages').fill('Write to Ana@example.org, or bo@example.org. Again: ana@example.org');
  await expect(tool.getByRole('status')).toHaveText('2 addresses');
  await expect(tool.locator('#found')).toHaveValue('ana@example.org\nbo@example.org');
});

test('a tool made here cannot reach the internet', async ({ page, context }) => {
  const outside: string[] = [];
  // Answers for the outside world, so only the tool's own rules can stop a request.
  await context.route('https://outside.invalid/**', (route) => {
    outside.push(route.request().url());
    return route.fulfill({ body: 'reached', headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('tool/collect-emails/');
  const frame = await (await page.locator('iframe').elementHandle())!.contentFrame();
  const results = await frame!.evaluate(async () => {
    const fetched = await fetch('https://outside.invalid/fetch').then(() => 'reached', () => 'blocked');
    const image = await new Promise((done) => {
      const img = new Image();
      img.onload = () => done('reached');
      img.onerror = () => done('blocked');
      img.src = 'https://outside.invalid/image';
    });
    return { fetched, image };
  });
  expect(results).toEqual({ fetched: 'blocked', image: 'blocked' });
  expect(outside).toEqual([]);
});
