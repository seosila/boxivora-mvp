import { test, expect } from '@playwright/test';
import { woodTools, woodPath } from '../src/lib/wood-content';
import { calculators } from '../src/lib/content';
import { romanianRoutes } from '../src/lib/romanian';
import { germanRoutes } from '../src/lib/german';
for(const lang of ['en','de','ro'] as const) {
 test('same catalog count '+lang,async({page})=>{
  await page.goto(lang==='en'?'/':'/'+lang+'/');
  await expect(page.locator('.tool-card')).toHaveCount(calculators.length);
  expect(romanianRoutes.length).toBe(germanRoutes.length);
 });
 for(const tool of woodTools) test(lang+' '+tool.kind+' calculation and languages',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto(woodPath(tool,lang));
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'en-US':lang);
  const submit=page.locator('form button[type=submit]');
  await expect(submit).toBeEnabled();await submit.click();
  await expect(page.locator('.result-panel dl')).toBeVisible();
  expect(await page.locator('.result-panel dl').innerText()).not.toMatch(/NaN|Infinity|∞/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  for(const other of ['en','de','ro'] as const) if(other!==lang){
    const link=page.locator('.language-links a[lang="'+(other==='en'?'en-US':other)+'"]');
    if(await link.count()) await expect(link).toHaveAttribute('href',woodPath(tool,other));
  }
 });
}
