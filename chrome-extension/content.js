/* global chrome */
const ime = globalThis.bhashaIME;
const keys = ['currentLanguage','selectedLanguage','shortcut'];
let selected = 'gujarati';
ime.onToggle = () => {
  const next = ime.currentLanguage === 'english' ? selected : 'english';
  ime.setLanguage(next);
  chrome.runtime.sendMessage({ action:'select', language:next });
};
function applySettings(settings) {
  ime.setShortcut(settings.shortcut || 'F9');
  const current = settings.currentLanguage || 'english';
  selected = current === 'english' ? settings.selectedLanguage || 'gujarati' : current;
  if (ime.currentLanguage !== current) ime.setLanguage(current);
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && keys.some(key => key in changes))
    chrome.storage.sync.get(keys).then(applySettings);
});
chrome.storage.sync.get(keys).then(applySettings);
