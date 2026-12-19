# Bhasha IME

Case-sensitive transliteration across 24 Indic layouts. Run the commands below from desktop-app. The shared C++17 engine runs offline. It holds the Roman spelling of the current word, recomputes the visible text as you type, and commits at a word boundary. No dictionary or network service is required.

## macOS

**Writing pad** — Open [Bhasha Pad](build/mac.noindex/Bhasha%20Pad.app) with ABC selected in macOS. Choose any layout and switch to English and back with F9 or the button. Click **Shortcut** to record a function key or a key combination using Control, Option or Command. Use **Turn Off** to disable the shortcut. Click **Quit** to close the pad. Some Mac keyboards require Fn. Copy all before closing. This is a scratch pad without file storage.

**System input** — Open [Bhasha-macOS.dmg](../website/public/downloads/Bhasha-macOS.dmg) and run **Install Bhasha**. The disk image supports Intel and Apple silicon Macs on macOS 12 or later. The installer places Bhasha Pad in `~/Applications` and Bhasha Indic in `~/Library/Input Methods`. It also upgrades existing Bhasha Gujarati and Bhasha Hindi installations. The preview is ad hoc signed and has no Apple notarization.

Keep Bhasha Pad running and choose a layout from the **Bhasha** menu at the top of the screen. Choose **English** there to return to your previous keyboard. The menu uses **Bhasha Indic** when enabled and can use an enabled Bhasha Gujarati or Hindi input source on an upgraded Mac. If it is missing, sign out and back in, then go to **System Settings → Keyboard → Text Input → Edit → + → Gujarati**. Add **Bhasha Indic** there. The older Gujarati and Hindi entries can be removed from that list once Bhasha Indic is enabled. While a Bhasha source is selected, press your recorded shortcut to switch between English and the selected layout. F9 is the default. The input menu offers **Bhasha Settings** when a Bhasha source is active.

Developers can also build and install from source with `mac/install.command` and the Xcode Command Line Tools. The pad's automated typing tests run independently of macOS input source activation. System-wide typing remains a preview.

To remove the input sources, select ABC, remove the Bhasha entries in Keyboard settings, then move only the installed Bhasha input bundles in your user Input Methods folder to Trash.

## Typing

| Type | Result |
|---|---|
| lekhak parichay | લેખક પરિચય |
| hiren kavaaD | હિરેન કવાડ |
| en-jiniyaring | એન્જિનિયરિંગ |
| pratiShThit | પ્રતિષ્ઠિત |
| sanskRuti | સંસ્કૃતિ |
| svaatantrya | સ્વાતંત્ર્ય |
| huM gujaraatee lakhuM chhuM. | હું ગુજરાતી લખું છું. |
| enD / en-D | એંડ / એન્ડ |
| 123 / 1-2-3- | ૧૨૩ / 123 |

- An explicit `a` prevents the next consonant from joining. Compare `kr` (ક્ર) with `kar` (કર).
- Use `aa` or `A` for આ, `ee` or `I` for ઈ and `oo` or `U` for ઊ. Try `sh` for શ and `Sh` for ષ.
- A dash after a consonant forces virama. Two or three dashes request a joiner or non-joiner. Use `M` for anusvara, `M-` for chandrabindu.
- In the Mac composer and IBus, Backspace removes one Roman key during composition. Escape commits the raw spelling. Space commits the word. A composition is limited to 256 keys.
- The Gujarati engine consumes unsupported letters silently. A lone c or G waits for a possible continuation.

## Windows x64

Run [Bhasha-Windows-x64.exe](../website/public/downloads/Bhasha-Windows-x64.exe). Use the Bhasha taskbar icon to choose a layout, open the composer, change its shortcut or quit. You can also focus the destination field and press **Ctrl+Alt+B**. Choose a language and type a short phrase. F9 changes the preview between English and the chosen language. Choose F6 through F12 or Off in the composer. Enter inserts Unicode into the original foreground window, Esc cancels. Reopen the composer and click Quit Bhasha to exit. This preview uses a hotkey window. Avoid sensitive fields. Elevated windows may reject insertion. Cross-compiled on macOS, untested on Windows.

Run `npm run build:desktop` from the repository root on macOS with Zig 0.13. The build embeds the logo and writes downloadable files to `website/public/downloads`.

## Linux

Install [Bhasha-Linux-amd64.deb](../website/public/downloads/Bhasha-Linux-amd64.deb) on a Debian or Ubuntu x86-64 desktop with glibc 2.31 or later. Run `sudo apt install ./Bhasha-Linux-amd64.deb` from its download folder. To build from source, use a desktop with IBus, Python 3, PyGObject, IBus introspection data and a C++17 compiler. On Debian-family systems the packages include ibus, python3-gi, gir1.2-ibus-1.0 and g++. For source builds, run `linux/install.sh` to install the shared library, engine and component XML system-wide using sudo. Restart IBus after finishing any active composition, then add your preferred Bhasha layout in the desktop input settings. Set ~/.config/bhasha/shortcut to F6 through F12 or Off before starting IBus. The default is F9. The bridge was tested on macOS. A live IBus session remains untested.

## Verification

Run `tests/run.sh` from the project folder. It checks 47 examples plus 684 consonant/sign combinations and 1,296 explicit consonant pairs. The Gujarati cases are also covered by the optional [reference comparison](tools/reference/README.md).

On macOS the test also sends individual events to the writing pad's NSTextView keyboard handler. It checks Backspace, types [the Roman passage](tests/passage.keys), switches to English for the links, and compares [the resulting text](build/typed.txt) byte for byte with a manual transcription. Typography, line wrap and link spacing are normalized. The screenshot's first Facebook handle was read as Ihirenkavad. The original screenshot and Windows programs are not distributed here.

For a separate foreground input-source diagnostic, run `MANUAL=1 tests/system.sh` and type `namaste` followed by Space in the test window within 45 seconds. The test attempts to restore the previous source. Add `Hindi` as the argument for Hindi.
