import { expect, test } from '@playwright/test';

test('a brand sources 500 shirts, receives two quotes and requests a sample', async ({ page, browser, baseURL }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/brand/find-factory');
  await expect(page).toHaveURL(/\/brand\/login$/);
  await expect(page.getByLabel('Demo account')).toHaveValue('harbour-thread');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Find a factory' }).first().click();
  await page.getByRole('button', { name: 'Extract requirements' }).click();
  await expect(page.getByLabel('Quantity (pieces)', { exact: true })).toHaveValue('500');
  await expect(page.getByLabel('Delivery within (days)', { exact: true })).toHaveValue('70');
  await page.getByRole('button', { name: 'Find matching factories' }).click();
  await expect(page.getByText('3 eligible factories', { exact: false })).toBeVisible();
  await expect(page.getByText('Erode Circular Yarns')).toHaveCount(0);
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
    expect(errors).toEqual([]);
  } finally { await factory.close(); await second.close(); }
});
