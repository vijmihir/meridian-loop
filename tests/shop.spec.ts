import { test,expect } from '@playwright/test';
test('shopper finds Harbour Crew, inspects scoped evidence and follows a merchant referral',async({page})=>{
  await page.goto('/');
  await page.getByRole('link',{name:'Explore the shop'}).click();
  await page.getByRole('link',{name:'Explore the Harbour Crew'}).click();
  await expect(page.getByRole('heading',{name:'Harbour Crew'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'What we checked'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Dye-house assessment'})).toBeVisible();
  await page.getByText('Try-on preview',{exact:true}).click();
  await expect(page.getByAltText('Adult model wearing an illustrative white cotton tee')).toBeVisible();
  await page.getByRole('button',{name:'Buy on brand’s site'}).click();
  await expect(page.getByRole('heading',{name:'Harbour Thread'})).toBeVisible();
  await expect(page.getByText('Demo merchant handoff')).toBeVisible();
});
