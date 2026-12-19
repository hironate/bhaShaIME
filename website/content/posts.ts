type Post = {
  slug: string;
  title: string;
  description: string;
  paragraphs: string[];
  next: { href: string; label: string };
};

export const posts: Post[] = [
  {
    slug: 'write-your-first-gujarati-message',
    title: 'Write your first Gujarati message with Roman keys',
    description: 'Start with a familiar greeting, check the vowel marks, and send a short Gujarati message you wrote yourself.',
    paragraphs: [
      'Start with a message you already know how to say. A greeting to a friend is a good first draft because you can spot when it sounds wrong. Open the Gujarati browser keyboard and type “namaste, kem chho?” slowly. Give the composer a moment between letters so you can see how a short sequence turns into a single Gujarati sound.',
      'Type one more sentence before touching the language menu. If you get stuck on a word, try it by itself. A different vowel length or consonant spelling can change the result more than you expect. Learning a few patterns from your own messages is easier than memorizing a chart on day one.',
      'Read the result aloud, then copy it into your messaging app. Check names, punctuation, and the space before an emoji. The first successful message will give you a few familiar words to reuse the next time you type.',
    ],
    next: { href: '/keyboards/mac/gujarati', label: 'Try the Gujarati keyboard and see the Mac setup' },
  },
  {
    slug: 'hindi-names-on-a-roman-keyboard',
    title: 'Typing Hindi names without guessing at the spelling',
    description: 'Use Bhasha to draft Hindi names in Devanagari and check the details before pasting them into a form.',
    paragraphs: [
      'A contact name is an easy place to notice where transliteration needs human judgment. Two people with the same Roman spelling can use different Hindi spellings. If a name has to appear on an invitation, a badge, or a form, keep a Devanagari spelling from the person nearby while you type.',
      'Start in the Hindi browser keyboard. Compare “ka” and “kaa” and watch how the longer vowel changes the word. Try typing the name, then compare each character and vowel sign with the spelling you were given. Removing the last Roman key and trying a different vowel is often faster than editing the middle of a finished cluster.',
      'Test a copy in the destination before sending it. In an address form, keep any identifiers exactly as requested and mark which fields call for Hindi. A short final check is worth more than a longer list of keyboard rules.',
    ],
    next: { href: '/keyboards/mac/hindi', label: 'Practice on the Hindi keyboard' },
  },
  {
    slug: 'a-five-minute-mac-typing-setup',
    title: 'A five-minute typing setup for Bhasha on Mac',
    description: 'Set up the Mac writing pad, try a shortcut, and check system input in a scratch document.',
    paragraphs: [
      'Install Bhasha and start in the writing pad. Pick the language you type most often and enter a phrase you can recognize at a glance. This first check gives you a known starting point before you change any macOS input settings.',
      'Open Shortcut in Bhasha Pad and press the combination you want to record. F9 is the default. If a function key is already bound to media controls, try it with Fn or choose a different combination. Avoid a shortcut you already use for copying or switching apps. Try a short Indic phrase, press the shortcut and enter an English word, then press it again and finish the phrase.',
      'If you want to try the system input preview, enable a Bhasha input source and use an empty TextEdit document as your first test. If that app still receives Roman text, you can keep writing in the pad and copy the finished sentence.',
    ],
    next: { href: '/keyboards/mac/gujarati', label: 'See the Mac installer and setup steps' },
  },
  {
    slug: 'using-the-windows-composer',
    title: 'How to fit the Windows composer into your day',
    description: 'Use the taskbar picker and composer to insert an Indic sentence into a Windows app.',
    paragraphs: [
      'The Windows workflow works well in short bursts. Keep your email, note, or document in front of you. Select the destination text field and open the Bhasha composer with Ctrl + Alt + B. Try it in a new note first so you can learn what happens when you press Enter.',
      'Pick your layout from the composer or the Bhasha icon in the taskbar. Type one sentence in the composer, check the preview, then press Enter to insert it. If you opened the composer in the wrong window, press Esc and return to the right field. Use F9 inside the composer when you need an English name or abbreviation.',
      'For a longer message, work a paragraph at a time and leave the final punctuation check to the destination app. That makes it easier to catch a missed space or an incorrect spelling while the sentence is still fresh.',
    ],
    next: { href: '/keyboards/windows/hindi', label: 'Get the Windows composer' },
  },
  {
    slug: 'ibus-first-typing-check',
    title: 'A practical first test for Bhasha and IBus',
    description: 'Install the Debian package, select your layout in IBus, and diagnose a first typing attempt.',
    paragraphs: [
      'Before you install, check the basics. The desktop package is for amd64 Debian-family systems with IBus. If you use a different input framework on your desktop, keep the browser pad handy while you work out which input system your session uses.',
      'Install the DEB, restart IBus, and add the Bhasha input source for the language you want. Open a plain text editor, select the new source and type a short word. If you still get Roman letters, check the active source in the desktop menu and try the test in a new editor window. A single word is enough for that first check.',
      'If the text appears as boxes, paste the same word into a document with a suitable font. This separates a font problem from an input source problem. Once the test word renders, try a full sentence and switch back to English before returning to your regular work.',
    ],
    next: { href: '/keyboards/linux/kannada', label: 'See the Linux installer and IBus instructions' },
  },
  {
    slug: 'switch-languages-inside-a-sentence',
    title: 'Switch between English and an Indic layout mid-sentence',
    description: 'Keep names, product codes and Indic prose together with a shortcut you can remember.',
    paragraphs: [
      'A message about a train, an invoice or a school meeting often needs both scripts. Write the first part in your selected layout, finish the word, then toggle to English before entering a booking reference or address. Toggle again when you return to the sentence. The switch should affect what you type next and leave the earlier words in place.',
      'Practice with a two-part message. Write a familiar greeting, add a space, switch to English, type a short project name, and switch back. Doing it twice with a blank text field is enough to learn where the shortcut fits in the rhythm of a sentence.',
      'Choose a key you can reach comfortably. If a shortcut opens browser help or triggers a system function, select another binding in Bhasha. Check the selected layout after changing devices because the keyboard and available shortcuts can differ.',
    ],
    next: { href: '/#demo', label: 'Test language switching in the live demo' },
  },
  {
    slug: 'where-the-chrome-extension-can-type',
    title: 'Where the Bhasha Chrome extension can type',
    description: 'Learn when to use the extension, the browser writing pad, or your desktop input method.',
    paragraphs: [
      'The extension is a useful choice when the words belong in a standard web text field. Pick a language in the extension popup, click into the field, and type with Roman keys. Try a small draft before editing a form you care about. You can switch back to English in the popup or with the configured shortcut.',
      'If a page uses its own rich text editor, the field may handle keystrokes differently. The same applies to protected or browser-internal pages. When a field does not respond, write the sentence in the Bhasha web writing pad and paste the finished text. That also gives you somewhere to review a longer draft before submitting it.',
      'The engine processes typed text in the browser. Chrome sync storage is used for the chosen layout and shortcut. Use the writing pad if you only need to type one sentence and would rather try it before installing an extension.',
    ],
    next: { href: '/#demo', label: 'Try the browser writing pad' },
  },
  {
    slug: 'font-check-before-publishing',
    title: 'What to check when Indic text shows as boxes',
    description: 'Find out whether a missing glyph is coming from your font, editor, or exported document.',
    paragraphs: [
      'If the writing pad shows the right letters and a document shows empty squares, copy one short word into a second app. The characters can still be present even when the current font cannot draw them. This is especially easy to notice with Modi, Ol Chiki, Meetei Mayek, or Sora Sompeng.',
      'Look for a font that covers the exact script. Apply it to the sample and open the document again. For writing that mixes scripts, test an English word and two Indic words in the same paragraph. An editor can fall back to another font while the exported PDF uses different font settings.',
      'Before publishing, open the exported file in a different viewer and copy one word back into your editor. You want it to look correct and remain selectable. Keep that sample with the project so you can repeat the same check whenever you change fonts.',
    ],
    next: { href: '/keyboards/mac/marathi-modi', label: 'Try a Modi sample for your font test' },
  },
  {
    slug: 'pick-the-script-before-you-type',
    title: 'Choose the script before you start a multilingual draft',
    description: 'See why the script matters when Bhasha offers related layouts for the same language.',
    paragraphs: [
      'Ask what the finished text should look like before you choose a layout. A Marathi document often uses Devanagari, while an archival transcription may call for Modi. In Bhasha these are separate layouts. The script name under each keyboard helps you pick the right one.',
      'The same check is helpful for Manipuri. The Manipuri layout in Bhasha uses Bengali script. The Meitei layout outputs Meetei Mayek. Try a sample from each and compare it with the text you are working from. If someone sent you a style guide or a previous draft, use it as your reference.',
      'Once you have chosen the script, check fonts and line breaks in the destination. Keep a small sample at the top of a working document so you can see which layout you used later. This is particularly handy when you are preparing more than one version of the same material.',
    ],
    next: { href: '/keyboards', label: 'Compare language and script options' },
  },
  {
    slug: 'a-short-transliteration-practice',
    title: 'Practice vowel length and consonants in ten minutes',
    description: 'Build a personal cheat sheet by comparing Roman key sequences in the browser keyboard.',
    paragraphs: [
      'Open the keyboard for your usual language and type a few small pairs. “ka” and “ki” show how vowel signs attach. “ka” and “kaa” make it easier to see the effect of vowel length. Type them side by side and circle the result you recognize from your own writing.',
      'Next, choose two words that tripped you up in a real draft. Type each word a few ways until you find the form you meant. Write down the Roman input next to the output. A cheat sheet made from two difficult words will help more on your next message than a page of examples you never use.',
      'Finish with a full sentence and read it once aloud. Close the pad and try to type the same line the next day. Keep the spellings you remembered and revisit the one or two keys that still feel awkward.',
    ],
    next: { href: '/keyboards/windows/tamil', label: 'Try a few key pairs on the Tamil keyboard' },
  },
  {
    slug: 'add-indic-typing-to-one-react-form',
    title: 'Start with one Indic field in your React form',
    description: 'Use the Bhasha engine or React components to add a focused typing option to an existing form.',
    paragraphs: [
      'Pick one field where Indic input helps. A display name or a message body is a practical starting point. Try the Bhasha demo first with the language your users need, then build a small form example that displays the Roman input and the resulting text during development.',
      'Use the library’s input or textarea component if you want a ready-made control. The engine class fits a form where you already manage state and validation yourself. Store the final text you want to display, and test how the form behaves when someone pastes Indic text or switches back to English.',
      'Before adding the feature to more fields, run through selections, backspace, mobile input, and form submission. Use a couple of names or sentences chosen by someone who writes the language regularly. That check often finds issues a component snapshot would miss.',
    ],
    next: { href: '/docs', label: 'Explore Bhasha for React and TypeScript' },
  },
  {
    slug: 'proofread-a-bilingual-note',
    title: 'A quick proofreading routine for bilingual notes',
    description: 'Give a short mixed-script note a final pass before sending, printing, or sharing it.',
    paragraphs: [
      'Draft the note in sections. Enter the opening sentence in the main language, switch to English for any address, code or title that needs it, then return to the main language. Leave yourself a line break where the reader will need a pause. You can tighten the formatting after the words are in place.',
      'Read the note once for meaning and once for details. Pay extra attention to names, dates, phone numbers and words you corrected midway through typing. If a Roman spelling produced a different-looking word from what you expected, check the finished Unicode text in the actual message or document.',
      'Do the last read in the destination app. Fonts, line wraps and links may look different from the draft pad. For an invitation or a form that will be shared widely, ask a reader who knows the language to check the final version.',
    ],
    next: { href: '/keyboards/linux/punjabi', label: 'Try the Punjabi keyboard and see Linux setup' },
  },
];
