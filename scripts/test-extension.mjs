import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const extension = resolve('dist/chrome-extension');
const server = createServer((req,res) => {
  res.setHeader('content-type','text/html; charset=utf-8');
  res.end('<input value="prefix "><textarea></textarea><input type="password">');
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
let context;
try {
  context = await chromium.launchPersistentContext('', {
    channel:'chromium', headless:true,
    args:['--disable-extensions-except='+extension,'--load-extension='+extension]
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const page = await context.newPage();
  page.on('pageerror', console.error);
  await page.goto('http://127.0.0.1:'+server.address().port);
  const popup = await context.newPage();
  await popup.goto('chrome-extension://'+new URL(worker.url()).host+'/popup.html');
  const status = name => popup.waitForFunction(name => document.querySelector('#status').textContent === name,name);
  await status('English');
  assert.equal(await popup.locator('#language option').count(),24);
  await popup.click('#toggle');
  await status('Gujarati');
  const field = page.locator('textarea');
  await field.focus();
  const fixture = name => readFileSync('desktop-app/tests/'+name,'utf8');
  await page.keyboard.type(fixture('passage.keys'));
  await page.keyboard.press('F9');
  await page.keyboard.type(fixture('links.txt'));
  assert.equal(await field.inputValue(),fixture('passage.expected')+fixture('links.txt'));
  await status('English');
  await popup.selectOption('#shortcut','F8');
  await popup.selectOption('#language','hindi');
  await status('Hindi');
  const input = page.locator('input').first();
  await input.focus();
  await page.keyboard.press('End');
  await page.keyboard.type('namaste ');
  await page.keyboard.press('F8');
  await page.keyboard.type('hello ');
  await status('English');
  await page.keyboard.press('F8');
  await page.keyboard.type('namaste');
  await status('Hindi');
  assert.equal(await input.inputValue(),'prefix नमस्ते hello नमस्ते');
  const password = page.locator('input').last();
  await password.pressSequentially('namaste');
  assert.equal(await password.inputValue(),'namaste');
  console.log('24 layouts, Gujarati passage, English links, custom switch and password checks passed');
} finally {
  await context?.close();
  server.close();
}
