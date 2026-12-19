import type { SupportedLanguage } from '@bhashaime/core';
import catalog from '../../packages/engine/languages.json';

export const siteURL = 'https://bhashaime.hirenkavad.com';
type IndicLayout = Exclude<SupportedLanguage, 'english'>;

export const layouts = catalog
  .filter(([code]) => code !== 'english')
  .map(([code, name, nativeName, script]) => ({ code: code as IndicLayout, name, nativeName, script }));

export const platforms = {
  mac: {
    title: 'Mac',
    platform: 'macOS',
    requirements: 'macOS 12 or later on Apple silicon or Intel.',
    file: 'Bhasha-macOS.dmg',
    steps: [
      'Open the DMG, run Install Bhasha, then open Bhasha Pad from Applications.',
      'Select the layout in Bhasha Pad. Open Shortcut to record a key combination for switching to English.',
      'To try the system input preview, enable a Bhasha input source in Keyboard settings and select a layout from the Bhasha menu bar icon. Test in an empty TextEdit document before relying on it in another app.',
    ],
    caveat: 'The installer is unnotarized. The writing pad works independently of the experimental macOS system input source.',
  },
  windows: {
    title: 'Windows',
    platform: 'Windows',
    requirements: '64-bit Windows on Intel or AMD.',
    file: 'Bhasha-Windows-x64.exe',
    steps: [
      'Run the portable executable, then choose the layout from the Bhasha taskbar icon.',
      'Focus the destination field and press Ctrl + Alt + B to open the composer.',
      'Type a short phrase and press Enter to insert it. F9 switches typing modes inside the composer by default.',
    ],
    caveat: 'The unsigned Windows preview uses a composer window to insert text into the destination app.',
  },
  linux: {
    title: 'Linux',
    platform: 'Linux',
    requirements: 'Debian or Ubuntu on amd64 with IBus and glibc 2.31 or later.',
    file: 'Bhasha-Linux-amd64.deb',
    steps: [
      'Open the DEB with your package installer or use sudo apt install ./Bhasha-Linux-amd64.deb in the download folder.',
      'Restart IBus and add the corresponding Bhasha layout in your desktop input settings.',
      'Select the input source in your desktop and test it in a text editor. F9 is the default Bhasha toggle.',
    ],
    caveat: 'This preview targets Debian-family desktops using IBus. The package is built for amd64.',
  },
} as const;

export type Platform = keyof typeof platforms;
export const platformCodes = Object.keys(platforms) as Platform[];
export const keyboardPath = (os: Platform, language: string) => `/keyboards/${os}/${language}`;

export function getPlatform(code: string) {
  return platformCodes.find(platform => platform === code);
}

export const layoutTips: Record<IndicLayout, string> = {
  gujarati: 'Try typing “kem chho?” for a familiar greeting. Watch the text change between c, ch, and chh as the engine resolves the consonant.',
  hindi: 'Try “namaste” first. For a sense of vowel length, compare “ka” and “kaa” while watching the vowel sign appear.',
  assamese: 'Choose Assamese specifically when preparing text for an Assamese reader. Compare the output of the same keys with the Bengali layout before copying.',
  bengali: 'Start with “ka” and “ki” to see how the vowel changes the consonant. Use the Bengali layout when writing Bangla.',
  bodo: 'Choose Bodo even when your document uses a Devanagari font. Copy the sample into your destination first to check which font the app uses.',
  dogri: 'This layout writes Dogri in Devanagari. Keep the Dogri layout selected when checking the spelling in a longer draft.',
  kannada: 'Try “namaste” and compare “ka” with “ki”. Use a Kannada-capable font in the destination if vowel signs render incorrectly.',
  kashmiri: 'This layout writes Kashmiri in Devanagari. Confirm the script with your reader before you start a letter or document.',
  konkani: 'This layout writes Konkani in Devanagari. Confirm the expected script when preparing material for a particular audience.',
  maithili: 'This layout writes Maithili in Devanagari. Try a few words from your draft and proofread them before finalizing the text.',
  malayalam: 'Try “ka” and “ki”, then add another consonant. Check the completed cluster in the destination app before formatting a whole paragraph.',
  manipuri: 'Choose this layout for Manipuri in Bengali script. The separate Meitei layout outputs Meetei Mayek.',
  marathi: 'Choose this layout for Marathi in Devanagari. There is a separate Marathi Modi layout for writing in Modi.',
  'marathi-modi': 'Install a font that supports Modi if you see boxes. Try the sample in your document before sharing a historical transcription.',
  meitei: 'This layout produces Meetei Mayek. Check that the document font covers the script before exporting or printing.',
  nepali: 'Try “namaste” in the Nepali layout. Review names and addresses in the finished text before submitting a form.',
  odia: 'Compare “ka” and “ki” to see how vowel marks attach. Check the output in a destination using an Odia-capable font.',
  punjabi: 'This layout writes Punjabi in Gurmukhi. Confirm that your destination document and reader expect Gurmukhi.',
  sanskrit: 'Try a consonant cluster from your text and compare the result with your source. Proofread sandhi, diacritics, and any Vedic marks separately.',
  santali: 'This layout outputs Ol Chiki. Test the resulting letters in your destination font before sending a long message.',
  sindhi: 'This layout writes Sindhi in Devanagari. Confirm which script your reader expects before beginning.',
  sora: 'This layout writes Sora in Sora Sompeng. Missing glyphs may appear as boxes until you choose a font that covers the script.',
  tamil: 'Compare “ka” and “ki” first. When transliterating a name, check the Tamil spelling against a version your reader recognizes.',
  telugu: 'Try “ka” and “ki” and watch where the vowel signs appear. Check a compound or name in the finished document.',
};
