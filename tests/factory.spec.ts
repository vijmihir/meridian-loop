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
