/* global chrome, importScripts */
importScripts('languages.js');
const languages = new Set(globalThis.bhashaLayouts.map(([id]) => id));
async function update(request) {
  const { currentLanguage = 'english', selectedLanguage = 'gujarati' } =
    await chrome.storage.sync.get(['currentLanguage','selectedLanguage']);
  const selected = currentLanguage === 'english' ? selectedLanguage : currentLanguage;
  const next = request.action === 'toggle'
    ? (currentLanguage === 'english' ? selected : 'english') : request.language;
  if (!languages.has(next)) throw new Error('Unsupported layout');
  await chrome.storage.sync.set({
    currentLanguage: next,
    selectedLanguage: next === 'english' ? selected : next
  });
  return next;
}
function badge(code) {
  const layout = globalThis.bhashaLayouts.find(([id]) => id === code);
  chrome.action.setBadgeText({ text: code === 'english' ? '' : layout?.[1].slice(0,3) || '' });
  chrome.action.setTitle({ title: 'Bhasha · ' + (layout?.[1] || 'English') });
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.currentLanguage) badge(changes.currentLanguage.newValue);
});
chrome.storage.sync.get('currentLanguage').then(s => badge(s.currentLanguage || 'english'));
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!['toggle','select'].includes(message.action)) return;
  update(message).then(reply, () => reply(null));
  return true;
});
