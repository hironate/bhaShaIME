import { catalog } from './catalog';
export type SupportedLanguage = typeof catalog[number][0];

// Language configuration interface
export interface LanguageConfig {
  name: string;
  nativeName: string;
  code: SupportedLanguage;
  script: string;
  direction: 'ltr' | 'rtl';
}

// Base interface for language-specific transliteration engines
export interface LanguageEngine {
  readonly language: SupportedLanguage;
  transliterateText(text: string): string;
  processInput(char: string): { valid: boolean; output: string };
  supports(lang: string): boolean;
}

// Language-specific configuration interface
export interface LanguageSpecificConfig {
  vowels: { [key: string]: { standalone: string; matra: string } };
  consonants: { [key: string]: string };
  numbers: { [key: string]: string };
  specialChars: { [key: string]: string };
  virama: string;
  anusvara: string;
  chandrabindu: string;
  visarga: string;
  nukta: string;
  avagrah: string;
  zwj: string;
  zwnj: string;
  inherentVowel: string;
}

export const LANGUAGES = Object.fromEntries(
  catalog.map(([code, name, nativeName, script]) => [
    code, { code, name, nativeName, script, direction: 'ltr' },
  ]),
) as Record<SupportedLanguage, LanguageConfig>;

// Utility functions
export const getLanguageConfig = (code: SupportedLanguage): LanguageConfig => {
  return LANGUAGES[code];
};

export const getSupportedLanguages = (): SupportedLanguage[] => {
  return Object.keys(LANGUAGES) as SupportedLanguage[];
};

export const isSupportedLanguage = (
  code: string,
): code is SupportedLanguage => {
  return Object.prototype.hasOwnProperty.call(LANGUAGES, code);
};

// Default export
export default LANGUAGES;
