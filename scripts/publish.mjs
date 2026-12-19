import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dryRun = process.argv.includes('--dry-run');
const dir = mkdtempSync(join(tmpdir(), 'bhasha-pack-'));
const npm = (args, env) => execFileSync(process.execPath, [process.env.npm_execpath, ...args],
  { cwd: root, stdio: 'inherit', env });
try {
  const env = { ...process.env };
  delete env.NPM_TOKEN;
  delete env.NODE_AUTH_TOKEN;
  npm(['pack', '--workspace', './npm', '--pack-destination', dir], env);
  const [file] = readdirSync(dir).filter(name => name.endsWith('.tgz'));
  if (!file) throw new Error('No npm package generated');
  const args = ['publish', join(dir, file), '--ignore-scripts', '--access', 'public',
    '--registry=https://registry.npmjs.org/'];
  if (dryRun) {
    args.push('--dry-run', '--offline');
  } else {
    const token = process.env.NPM_TOKEN || parseEnv(readFileSync(join(root, '.env'), 'utf8')).NPM_TOKEN;
    if (!token) throw new Error('Set NPM_TOKEN in the root .env file');
    env.NPM_TOKEN = token;
    env.npm_config_userconfig = join(dir, 'npmrc');
    writeFileSync(env.npm_config_userconfig, '//registry.npmjs.org/:_authToken=${NPM_TOKEN}\n', {mode: 0o600});
  }
  npm(args, env);
} finally {
  rmSync(dir, {recursive:true, force:true});
}
