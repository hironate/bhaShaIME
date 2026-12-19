import { readFileSync } from 'fs';
import { join } from 'path';
import { BhaSha, getSupportedLanguages } from '../src';

test('every Indic layout matches the shared examples and survives an English round trip', () => {
  const engine = new BhaSha();
  const languages = getSupportedLanguages();
  const covered = new Set<string>();
  const rows = readFileSync(join(__dirname, '../../packages/engine/examples.tsv'), 'utf8');
  for (const line of rows.split('\n').filter(Boolean)) {
    const [index, code, raw, expected] = line.split('\t');
    const language = languages[Number(index)];
    expect(language).toBe(code);
    covered.add(code);
    engine.setLanguage(language);
    expect(engine.toggleLanguage()).toBe('english');
    expect(engine.transliterateText(raw)).toBe(raw);
    expect(engine.toggleLanguage()).toBe(language);
    expect(engine.transliterateText(raw)).toBe(expected);
  }
  expect(covered.size).toBe(24);
});
