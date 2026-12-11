import { test, expect } from '@playwright/test';
import { germanRoutes } from '../src/lib/german';
import AxeBuilder from '@axe-core/playwright';
const pairs=[{english:'/',path:'/de/'},...germanRoutes,{english:'/about/',path:'/de/ueber-uns/'},{english:'/terms/',path:'/de/nutzungsbedingungen/'},{english:'/privacy/',path:'/de/datenschutz/'},{english:'/contact/',path:'/de/kontakt/'},{english:'/methodology/',path:'/de/berechnungsmethoden/'}];
for(const pair of pairs) test('EN/DE layout and responsiveness '+pair.path, async ({page})=>{
 for(const width of [360,768,1280]) for(const path of [pair.english,pair.path]){
  await page.setViewportSize({width,height:900}); const res=await page.goto(path); expect(res?.status()).toBe(200); await expect(page.locator('h1')).toHaveCount(1); await expect(page.locator('header')).toBeVisible(); await expect(page.locator('footer')).toBeVisible(); expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width); if(germanRoutes.some(r=>r.path===pair.path)){await expect(page.locator('.form-panel')).toBeVisible(); await expect(page.locator('.result-panel')).toBeVisible();}
  if(width===360&&path===pair.path)expect((await new AxeBuilder({page}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});
for(const route of germanRoutes) test('DE calculator valid submission '+route.path,async({page})=>{await page.goto(route.path); const form=page.locator('main form');const button=form.locator('button[type=submit]');await expect(button).toBeEnabled();for(const input of await form.locator('input[required]').all()){if(await input.isVisible() && !(await input.inputValue())) await input.fill('10');}await button.click();const result=page.locator('.result-panel dl');await expect(result).toBeVisible();expect(await result.innerText()).not.toMatch(/NaN|Infinity/);});
