import type { LanguageEngine, SupportedLanguage } from '../types';
import { catalog } from '../types/catalog';
import { binary } from './wasm-data';

type Kernel = {
  memory: WebAssembly.Memory;
  buffer(): number;
  output(): number;
  render(length: number, language: number): number;
};
let instance: Kernel | undefined;
function load(): Kernel {
  if (!instance) {
    const bytes = Uint8Array.from(atob(binary), c => c.charCodeAt(0));
    instance = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports as Kernel;
  }
  return instance;
}

export class SharedEngine implements LanguageEngine {
  private readonly index: number;
  constructor(readonly language: SupportedLanguage) {
    this.index = catalog.findIndex(([key]) => key === language);
    if (this.index < 0) throw new Error('Unknown language');
  }

  supports(lang: string) { return lang === this.language; }

  transliterateText(text: string): string {
    if (!text || this.language === 'english') return text;
    const engine = load();
    const input = new Uint8Array(engine.memory.buffer, engine.buffer(), 4096);
    // Keep existing Unicode, whitespace and line breaks intact. No network loads.
    return text.replace(/[!-~]{1,4096}/g, word => {
      for (let i=0; i<word.length; i++) input[i] = word.charCodeAt(i);
      const length = engine.render(word.length, this.index);
      const units = new Uint16Array(engine.memory.buffer, engine.output(), length);
      let result = '';
      for (let i=0; i<length; i+=4096)
        result += String.fromCharCode(...units.subarray(i, i+4096));
      return result;
    });
  }

  processInput(char: string) {
    return { valid: char.length > 0, output: this.transliterateText(char) };
  }
}
