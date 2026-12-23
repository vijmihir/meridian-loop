import { test, expect } from '@playwright/test';
import type { QueueEntry } from '../features/factory/types';
import type { Product } from '../shared/product';
import type { Match } from '../shared/marketplace';

test('a staff decision changes the same scoped evidence in matching, factory profile and shop', async ({page,browser,playwright,baseURL})=>{
  const makerId='kaveri-organic-knits', name='Dye-house assessment';
  const brand=await playwright.request.newContext({baseURL});
  const secondURL = process.env.MERIDIAN_TEST_DATABASE_URL && baseURL
    ? 'http://127.0.0.1:' + (Number(new URL(baseURL).port)+1)
    : baseURL;
  const maker=await playwright.request.newContext({baseURL:secondURL});
  const shopper=await browser.newContext({baseURL:secondURL});
  try {
    await brand.post('/api/session',{data:{id:'harbour-thread'}});
    await maker.post('/api/session',{data:{id:makerId}});
    expect((await maker.get('/api/staff/certificates')).status()).toBe(403);
    expect((await maker.post('/api/certificates/check',{data:{makerId,cert:name}})).status()).toBe(409);
    await page.request.post('/api/session',{data:{id:'team'}});
    await page.goto('/staff');
    await page.getByLabel('Queue').selectOption('all');
    const row=page.getByRole('article').filter({has:page.getByRole('heading',{name,exact:true})});
    const before=(await (await page.request.get('/api/staff/certificates')).json() as QueueEntry[]).find(c=>c.name===name)!;
    const requirements={product:'T-shirts',quantity:500,material:'organic cotton',price:8,days:70,destination:'',certifications:[name],must:['certifications']};
    for (const [decision,status,eligible] of [['request-changes','changes-requested',false],['reject','rejected',false],['approve','checked',true]] as const) {
      await row.getByRole('combobox',{name:'Decision',exact:true}).selectOption(decision);
      await row.getByLabel('Reviewer note').fill('Walkthrough scope inspection');
      await row.getByRole('button',{name:'Record decision'}).click();
      await expect(page.getByRole('status')).toHaveText('Decision saved for '+name+'.');
      await expect.poll(async()=>{
        const product:Product=await (await page.request.get('/api/products/harbour-crew')).json();
        return product.evidence.find(c=>c.name===name)?.status;
      }).toBe(status);
      const profile=await (await maker.get('/api/me')).json();
      expect(profile.company.certifications.find((c:{name:string})=>c.name===name).check.status).toBe(status);
      const matches:Match[]=await (await brand.post('/api/matching/results',{data:requirements})).json();
      expect(matches.some(m=>m.id===makerId)).toBe(eligible);
    }
    const productPage=await shopper.newPage();
    await productPage.goto('/shop/products/harbour-crew');
    await expect(productPage.locator('.evidence-entry').filter({hasText:name})).toContainText('Checked in demo');
    expect((await page.request.post('/api/staff/certificates/review',{data:{makerId,siteId:before.siteId,name,revision:before.revision,decision:'reject',note:'Stale decision'}})).status()).toBe(409);
  } finally {await brand.dispose();await maker.dispose();await shopper.close();}
});

test('a factory answers an invitation from its phone, quotes, and a revision keeps its terms', async ({ page, playwright, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await page.request.post('/api/session', { data: { id: 'kaveri-organic-knits' } })).ok()).toBeTruthy();
  await page.goto('/factory/dashboard');
  await expect(page.getByRole('heading', { name: 'Production desk' })).toBeVisible();
  const overview = page.getByRole('list', { name: 'Production overview' });
  await expect(overview.getByRole('link', { name: /^Invitations to answer \d+$/ })).toHaveAttribute('href', '/factory/requests');
  await page.getByRole('region', { name: 'Needs your response' }).getByRole('link', { name: /Organic cotton bodysuit three-pack/ }).click();
  await expect(page).toHaveURL(/\/factory\/requests\/rfq-1004$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await page.getByRole('button', { name: 'Accept invitation' }).click();
  await expect(page.getByRole('status')).toHaveText('Invitation accepted. Add your quotation below.');
  await page.getByLabel('Unit price (US$)').fill('8.40');
  await page.getByLabel('Trade terms').selectOption('EXW');
  await page.getByRole('button', { name: 'Send quotation' }).click();
  await expect(page.getByRole('status')).toHaveText('Quotation sent to Little Sprout.');
  const response = page.getByRole('region', { name: 'Your response' });
  await expect(response).toContainText('US$8.40');
  await expect(response).toContainText('Waiting for the brand');

  await response.getByText('Revise quotation').click();
  await expect(response.getByLabel('Trade terms')).toHaveValue('EXW');
  await expect(response.getByLabel('Unit price (US$)')).toHaveValue('8.4');
  await response.getByLabel('Unit price (US$)').fill('8.20');
  await response.getByRole('button', { name: 'Send revised quotation' }).click();
  await expect(response).toContainText('US$8.20');
  await response.getByText('Earlier versions (1)').click();
  await expect(response.getByRole('listitem').filter({ hasText: 'Version 1' })).toContainText('US$8.40 a piece');

  await page.getByRole('link', { name: 'Quotes', exact: true }).click();
  await expect(page.getByRole('link', { name: /Organic cotton bodysuit three-pack/ })).toContainText('US$8.20 a piece');

  const brand = await playwright.request.newContext({ baseURL });
  try {
    await brand.post('/api/session', { data: { id: 'little-sprout' } });
    const detail = await (await brand.get('/api/rfqs/rfq-1004')).json();
    expect(detail.quotes).toContainEqual(expect.objectContaining({ makerId: 'kaveri-organic-knits', status: 'quoted', unitPrice: 8.2, incoterm: 'EXW' }));
  } finally { await brand.dispose(); }
});

test('a factory submits a site certificate and it reaches the staff review queue', async ({ page, playwright, baseURL }) => {
  const name = 'Water stewardship audit';
  expect((await page.request.post('/api/session', { data: { id: 'kaveri-organic-knits' } })).ok()).toBeTruthy();
  await page.goto('/factory/certificates');
  const form = page.getByRole('form', { name: 'Submit a certificate for review' });
  await form.getByLabel('Certificate name').fill(name);
  await form.getByLabel('Issuer').fill('Sample water registry');
  await form.getByLabel('Scope of activity').fill('Dyeing at the Tirupur works');
  await form.getByLabel('Expiry date').fill('2028-06-30');
  await form.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page.getByRole('status')).toHaveText('Submitted for staff review.');
  await expect(form.getByLabel('Certificate name')).toHaveValue('');
  await expect(page.getByRole('listitem').filter({ hasText: name })).toContainText('Awaiting review');

  await form.getByLabel('Photo of the certificate').setInputFiles({ name: 'grs-scope-certificate.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('sample') });
  await expect(form).toContainText('Sample read for the demo: grs-scope-certificate.jpg was not uploaded or read.');
  await expect(form.getByLabel('Certificate name')).toHaveValue('Global Recycled Standard');
  await expect(form.getByLabel('Issuer')).toHaveValue('Control Union');
  await expect(form.getByLabel('Scope of activity')).toHaveValue('Garment manufacturing at Tirupur works');
  await form.getByRole('button', { name: 'Submit for review' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Global Recycled Standard' })).toContainText('Awaiting review');
  await expect(form.getByLabel('Certificate name')).toHaveValue('');

  const staff = await playwright.request.newContext({ baseURL });
  try {
    await staff.post('/api/session', { data: { id: 'team' } });
    const queue: QueueEntry[] = await (await staff.get('/api/staff/certificates')).json();
    expect(queue).toContainEqual(expect.objectContaining({ makerId: 'kaveri-organic-knits', name, status: 'checking' }));
  } finally { await staff.dispose(); }
});

test('the factory dashboard flags renewals and gaps, and My page shows what brands read', async ({ page }) => {
  expect((await page.request.post('/api/session', { data: { id: 'kaveri-organic-knits' } })).ok()).toBeTruthy();
  await page.goto('/factory/dashboard');
  await expect(page.getByRole('region', { name: 'Certificates to renew' })).toContainText('OEKO-TEX Standard 100');
  const completeness = page.getByRole('region', { name: 'Profile completeness' });
  await expect(completeness).toContainText(/\d of 9 complete/);
  await expect(completeness.getByRole('link', { name: 'Replace expired certificates' })).toHaveAttribute('href', '/factory/certificates');

  await page.getByRole('navigation', { name: 'Factory workspace' }).getByRole('link', { name: 'My page' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'My page' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save as PDF' })).toBeVisible();
  const about = page.getByRole('region', { name: 'About the factory' });
  await expect(about).toContainText('Export countries');
  await expect(about).toContainText('EXW, FOB');
  await expect(page.locator('.factory-certificate').filter({ hasText: 'GOTS' })).toContainText('Checked in demo');

  await page.getByRole('link', { name: 'Edit details' }).click();
  await page.getByLabel('Lowest price (US$)').fill('9');
  await page.getByLabel('Highest price (US$)').fill('8');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('Write a price range, the lower price first.');
  await page.getByLabel('Lowest price (US$)').fill('7.6');
  await page.getByLabel('Highest price (US$)').fill('7.6');
  await page.getByRole('checkbox', { name: 'CIF' }).check();
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Profile saved.');
  await page.getByRole('link', { name: 'View my page' }).click();
  await expect(page.getByRole('region', { name: 'About the factory' })).toContainText('EXW, FOB, CIF');
});
