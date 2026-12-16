import {test, expect} from '@playwright/test';
import {materialTools,materialPath} from '../src/lib/material-content';
import AxeBuilder from '@axe-core/playwright';
for(const lang of ['en','de','ro'] as const)for(const tool of materialTools){
 test(`${lang}: ${tool.kind} calculation and responsive page`,async({page})=>{
  const path=materialPath(tool,lang);await page.setViewportSize({width:360,height:900});const response=await page.goto(path);expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText(tool[lang].title);await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://boxivora.com'+path);
  const form=page.locator('main form'),submit=form.locator('button[type=submit]');await expect(submit).toBeEnabled();await submit.click();await expect(page.locator('.result-panel dl')).toBeVisible();expect(await page.locator('.result-panel dl').innerText()).not.toMatch(/NaN|Infinity|undefined/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const axe=await new AxeBuilder({page}).analyze();expect(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  await form.locator('input[name=l0]').fill('0');await submit.click();await expect(form.locator('[role=alert]')).not.toBeEmpty();await expect(page.locator('.result-panel dl')).toHaveCount(0);
  await form.locator('select').selectOption(lang==='en'?'metric':'imperial');await submit.click();await expect(page.locator('.result-panel dl')).toBeVisible();
  await page.setViewportSize({width:1280,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
 });
}
