# Bhasha for Chrome

Run `npm run build:extension` at the repository root. Enable developer mode in chrome://extensions, choose Load unpacked and select dist/chrome-extension. Reload existing tabs after installation. The zip is in dist/bhasha-ime-extension.zip.

Choose a layout and shortcut from the popup. Press F9 by default in a standard text or search field or textarea to switch to English and back. Escape restores the Roman spelling of the active word. Backspace undoes one Roman key. The popup syncs language and shortcut settings through Chrome storage. Transliteration runs locally.

Password and one-time-code fields, rich text editors and browser-internal pages are excluded. Use one active input method at a time. Run `npm run test:extension` for the browser test.

## Chrome Web Store update

Build `dist/bhasha-ime-extension.zip` from the repository root with `npm run build:extension`.
Check that the version in the manifest is higher than the version currently in the Chrome Web Store.

1. Open the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/) and select the existing Bhasha listing.
2. In **Package**, select **Upload New Package** and upload the ZIP.
3. Update **Store listing** and **Privacy practices** as needed. Describe offline transliteration in editable web fields, access to HTTP and HTTPS pages for that feature, and Chrome sync storage for the selected language and shortcut. The extension does not send typed text to a server.
4. Submit the update for review. Choose automatic publishing or release it manually after approval.

See [Google's update instructions](https://developer.chrome.com/docs/webstore/update/).
