import { cpSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const source = 'chrome-extension';
const output = resolve('dist/chrome-extension');
const archive = resolve('dist/bhasha-ime-extension.zip');
const manifest = JSON.parse(readFileSync(source + '/manifest.json', 'utf8'));
const files = new Set([
  'manifest.json', 'popup.css', 'popup.js', 'languages.js',
  manifest.action.default_popup, manifest.background.service_worker,
  ...Object.values(manifest.icons), ...Object.values(manifest.action.default_icon),
  ...manifest.content_scripts.flatMap(script => script.js),

]);

cpSync('npm/dist/bhasha-ime-injector.js', source + '/ime-injector.js');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const file of files) {
  const path = file === 'ime-injector.js'
    ? 'npm/dist/bhasha-ime-injector.js'
    : source + '/' + file;
  if (!statSync(path).isFile()) throw new Error('Missing file ' + path);
  cpSync(path, output + '/' + file);
  if (file.endsWith('.js')) execFileSync(process.execPath, ['--check', file], { cwd: output });
}
rmSync(archive, { force: true });
execFileSync('zip', ['-q', archive, ...files], { cwd: output });
console.log('Load dist/chrome-extension in Chrome or distribute ' + archive);
