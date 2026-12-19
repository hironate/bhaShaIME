export const typingGuides = {
  'english-to-gujarati': {
    title: 'English to Gujarati',
    description: 'Type Gujarati with Roman keys. Try a phonetic spelling in the browser and copy the Gujarati text into your message or document.',
    layout: 'gujarati',
    examples: ['namaste', 'kem chho?'],
    heading: 'Write a Gujarati greeting',
    instructions: 'Type each word the way it sounds in Gujarati and use Space to finish the word. Read the result before copying it. The typing pad converts Roman spellings into Gujarati script. To translate a sentence written in English, translate its meaning first and then type the Gujarati words.',
  },
  'english-to-hindi': {
    title: 'English to Hindi',
    description: 'Type Hindi in Devanagari using Roman keys. Practice phonetic typing before copying the text into a document, message, or form.',
    layout: 'hindi',
    examples: ['namaste', 'bhaarat'],
    heading: 'Write your first Hindi word',
    instructions: 'Start with a Hindi word you know, such as “namaste”. Use Space to finish the word and check the spelling. Try “ka” followed by “kaa” to see how a longer vowel changes the written form. The pad converts the spelling and leaves translation of meaning to you.',
  },
  'shruti-keyboard': {
    title: 'Shruti Keyboard',
    description: 'Type Gujarati Unicode text with Bhasha and learn how to use the Shruti font in a supported document editor.',
    layout: 'gujarati',
    examples: ['namaste', 'gujaraatano prem'],
    heading: 'Use Gujarati text with Shruti',
    instructions: 'Shruti is a Gujarati Unicode font. Use the Gujarati phonetic keyboard below to enter text, then paste it into your editor and choose Shruti if it is installed. Changing fonts changes how the text looks. Your keyboard layout determines which letters are entered.',
  },
  'devanagari-keyboard': {
    title: 'Devanagari Keyboard',
    description: 'Try typing Devanagari with Roman keys and find a Bhasha layout for Hindi, Marathi, Nepali, Sanskrit, and other languages.',
    layout: 'hindi',
    examples: ['ka', 'ki', 'namaste'],
    heading: 'Choose the layout for your language',
    instructions: 'Devanagari is shared by several languages. The practice pad on this page uses the Hindi layout. For Marathi, Nepali, Sanskrit, or another language, use its own layout so you can check the phonetic input rules for the words you want to write.',
  },
} as const;

export type TypingGuide = keyof typeof typingGuides;
export const typingGuideSlugs = Object.keys(typingGuides) as TypingGuide[];

export function typingGuidePath(guide: TypingGuide) {
  return `/typing/${guide}`;
}
