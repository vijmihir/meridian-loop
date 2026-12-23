import { expect, test } from '@playwright/test';
import type { Rfq } from '../shared/marketplace';

test('the Brand dashboard keeps its actions available while loading and recovers after an error', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await page.request.post('/api/session', { data: { id: 'harbour-thread' } })).ok()).toBeTruthy();
  await page.route('**/api/me/notifications', route => route.fulfill({ json: [] }));
  const respond = Promise.withResolvers<void>();
  await page.route('**/api/rfqs', async route => {
    await respond.promise;
    await route.fulfill({ status: 503, json: { error: 'Test service interruption.' } });
  }, { times: 1 });
  await page.goto('/brand/dashboard');
  try {
    await expect(page.getByRole('status')).toHaveText('Loading your sourcing desk…');
    await expect(page.getByRole('link', { name: 'Create sourcing request' })).toHaveAttribute('href', '/brand/find-factory');
    await expect(page.getByRole('link', { name: 'Discover factories' })).toHaveAttribute('href', '/factories');
  } finally { respond.resolve(); }
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Test service interruption.');

  await page.route('**/api/rfqs', route => route.fulfill({ json: [] }));
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('No sourcing requests yet.')).toBeVisible();
  await expect(page.getByText('No sourcing activity yet.')).toBeVisible();

  const overview = page.getByRole('list', { name: 'Sourcing overview' });
  await expect(overview.getByRole('link', { name: 'Open sourcing requests 0' })).toHaveAttribute('href', '/brand/requests');
  await expect(overview.getByRole('link', { name: 'Active quotations 0' })).toHaveAttribute('href', '/brand/quotes');
  await expect(overview.getByRole('link', { name: /Published products/ })).toHaveAttribute('href', '/brand/products');
  await expect(page.getByRole('link', { name: 'Profile', exact: true })).toHaveAttribute('href', '/brand/profile');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('link', { name: 'Create sourcing request' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Find a factory' })).toBeVisible();
});

test('every Brand navigation item works on mobile and changes to profile and products persist', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await page.request.post('/api/session', { data: { id: 'harbour-thread' } })).ok()).toBeTruthy();
  await page.goto('/brand/dashboard');
  const navigation = page.getByRole('navigation', { name: 'Brand workspace' });
  for (const [label, title] of [
    ['Find a factory', 'Find a factory'], ['Requests', 'Sourcing requests'], ['Quotes', 'Quotations'],
    ['Products', 'My products'], ['Profile', 'Brand profile'], ['Dashboard', 'Sourcing desk'],
  ]) {
    const link = navigation.getByRole('link', { name: label, exact: true });
    await link.click();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(link).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => document.documentElement.scrollWidth), title).toBe(390);
  }

  await navigation.getByRole('link', { name: 'Profile', exact: true }).click();
  const story = page.getByRole('textbox', { name: 'Brand story' });
  await expect(story).toBeVisible();
  const originalStory = await story.inputValue();
  const updatedStory = 'Harbour Thread designs everyday cotton pieces.';
  await story.fill(updatedStory);
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Profile saved.');
  await page.reload();
  await expect(story).toHaveValue(updatedStory);
  await story.fill(originalStory);
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Profile saved.');

  await navigation.getByRole('link', { name: 'Products', exact: true }).click();
  const product = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Harbour Crew', exact: true }) });
  const stock = product.getByRole('spinbutton', { name: 'Available stock' });
  await expect(stock).toBeVisible();
  const originalStock = await stock.inputValue();
  const updatedStock = String(Number(originalStock) + 1);
  await stock.fill(updatedStock);
  await product.getByRole('button', { name: 'Save product' }).click();
  await expect(product.getByRole('status')).toHaveText('Product updated.');
  await page.reload();
  await expect(stock).toHaveValue(updatedStock);
  await stock.fill(originalStock);
  await product.getByRole('button', { name: 'Save product' }).click();
  await expect(product.getByRole('status')).toHaveText('Product updated.');
});

test('a brand sources 500 shirts, receives two quotes and requests a sample', async ({ page, browser, baseURL }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/brand/find-factory');
  await expect(page).toHaveURL(/\/brand\/login$/);
  await expect(page.getByLabel('Demo account')).toHaveValue('harbour-thread');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Find a factory' }).first().click();
  await page.getByRole('button', { name: 'Extract requirements' }).click();
  await expect(page.getByRole('heading', { name: 'Confirm requirements' })).toBeFocused();
  await expect(page.getByLabel('Quantity (pieces)', { exact: true })).toHaveValue('500');
  await expect(page.getByLabel('Delivery within (days)', { exact: true })).toHaveValue('70');
  await page.getByRole('button', { name: 'Find matching factories' }).click();
  await expect(page.getByText('3 eligible factories', { exact: false })).toBeVisible();
  await expect(page.getByText('Erode Circular Yarns')).toHaveCount(0);
  const brandNav = page.getByRole('navigation', { name: 'Brand workspace' });
  await expect(brandNav.getByRole('link', { name: 'Find a factory' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'Kaveri Organic Knits' }).click();
  await expect(page.getByRole('heading', { name: 'Production capabilities' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Demo certificate evidence' })).toBeVisible();
  await page.getByRole('link', { name: 'Factory matches' }).click();
  for (const name of ['Kaveri Organic Knits', 'Hue Jersey Works', 'Coimbatore Knit House']) {
    const selection = page.getByRole('checkbox', { name: 'Select ' + name });
    await selection.check();
    await expect(selection).toBeChecked();
  }
  await page.getByRole('link', { name: 'Compare selected factories (3)' }).click();
  await expect(page.getByRole('heading', { name: 'Compare factories' })).toBeVisible();
  await page.getByRole('button', { name: 'Send RFQ to selected factories' }).click();
  await expect(page.getByRole('heading', { name: 'Compare quotations' })).toBeVisible();
  const id = page.url().split('/').at(-1);
  const factoryURL = process.env.MERIDIAN_TEST_DATABASE_URL && baseURL
    ? 'http://127.0.0.1:' + (Number(new URL(baseURL).port)+1)
    : baseURL;
  const factory = await browser.newContext({ baseURL:factoryURL, viewport: { width: 390, height: 844 } });
  const second = await browser.newContext({ baseURL });
  try {
    const handset = await factory.newPage();
    handset.on('pageerror', error => errors.push(error.message));
    await handset.goto('/factory/login');
    await expect(handset.getByLabel('Demo account')).toHaveValue('kaveri-organic-knits');
    await handset.getByRole('button', { name: 'Sign in' }).click();
    await handset.getByRole('link', { name: 'Requests', exact: true }).first().click();
    const invitation = handset.getByRole('article').filter({ has: handset.getByRole('heading', { name: '500 organic cotton T-shirts' }) });
    await invitation.getByRole('button', { name: 'Accept request' }).click();
    await expect(invitation.getByLabel('Unit price (US$)')).toHaveValue('7.6');
    expect(await (await second.request.post('/api/session', { data: { id: 'hue-jersey-works' } })).ok()).toBeTruthy();
    expect(await (await second.request.post('/api/rfqs/' + id + '/respond', { data: { status: 'accepted' } })).ok()).toBeTruthy();
    await Promise.all([
      invitation.getByRole('button', { name: 'Send quotation' }).click(),
      second.request.post('/api/rfqs/' + id + '/quote', { data: { unitPrice: 7.75, moq: 400, leadTimeDays: 41 } }),
    ]);
    await expect(invitation.getByText('Quoted US$7.60 per piece', { exact: false })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'US$7.60', exact: true })).toBeVisible({timeout:10000});
    await expect(page.getByRole('cell', { name: 'US$7.75', exact: true })).toBeVisible();
    const own = await (await factory.request.get('/api/rfqs/' + id)).json();
    expect(own.quotes.map((quote: {makerId:string}) => quote.makerId)).toEqual(['kaveri-organic-knits']);
    await page.getByRole('button', { name: 'Request sample from Kaveri Organic Knits' }).click();
    await expect(page.getByRole('status')).toHaveText('Sample requested.');
    await handset.reload();
    await expect(invitation.getByText('Sample requested', { exact: false })).toBeVisible();

    await page.goto('/brand/dashboard');
    const requests = await (await page.request.get('/api/rfqs')).json() as Rfq[];
    const active = requests.filter(request => request.status === 'open');
    const overview = page.getByRole('list', { name: 'Sourcing overview' });
    await expect(overview.getByRole('link', { name: `Open sourcing requests ${active.length}` })).toBeVisible();
    await expect(overview.getByRole('link', { name: `Active quotations ${active.reduce((sum, request) => sum + request.counts.quoted, 0)}` })).toBeVisible();
    const recent = page.getByRole('region', { name: 'Recent sourcing requests' });
    await expect(recent.getByRole('link', { name: /500 organic cotton T-shirts/ }).first()).toHaveAttribute('href', `/brand/requests/${id}`);
    const activity = page.getByRole('region', { name: 'Recent sourcing activity' });
    await expect(activity.getByRole('link', { name: /Kaveri Organic Knits sent a quote/ }).first()).toHaveAttribute('href', `/brand/quotes/${id}`);
    expect(errors).toEqual([]);
  } finally { await factory.close(); await second.close(); }
});
