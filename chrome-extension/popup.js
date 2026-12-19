/* global chrome */
const language = document.querySelector('#language');
const shortcut = document.querySelector('#shortcut');
const toggle = document.querySelector('#toggle');
for (const [code, name, native] of globalThis.bhashaLayouts)
  if (code !== 'english') language.add(new Option(name + ' · ' + native, code));
async function refresh() {
  const settings = await chrome.storage.sync.get(['currentLanguage','selectedLanguage','shortcut']);
  const current = settings.currentLanguage || 'english';
  language.value = current === 'english' ? settings.selectedLanguage || 'gujarati' : current;
  shortcut.value = settings.shortcut || 'F9';
  const name = globalThis.bhashaLayouts.find(([id]) => id === language.value)[1];
  document.querySelector('#status').textContent = current === 'english' ? 'English' : name;
  toggle.textContent = 'Switch to ' + (current === 'english' ? name : 'English');
}
language.onchange = () => chrome.runtime.sendMessage({action:'select',language:language.value}).then(refresh);
toggle.onclick = () => chrome.runtime.sendMessage({action:'toggle'}).then(refresh);
shortcut.onchange = () => chrome.storage.sync.set({shortcut:shortcut.value});
chrome.storage.onChanged.addListener(refresh);
refresh();
