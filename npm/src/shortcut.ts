export const shortcuts = ['F9','F6','F7','F8','F10','F11','F12','Alt+Shift+B','Ctrl+Shift+Space','Off'] as const;
export type Shortcut = typeof shortcuts[number];

export function matchesShortcut(event: KeyboardEvent, shortcut: Shortcut): boolean {
  if (shortcut === 'Off' || event.metaKey || event.isComposing) return false;
  const parts = shortcut.split('+');
  const key = parts.pop();
  return parts.includes('Ctrl') === event.ctrlKey &&
    parts.includes('Alt') === event.altKey && parts.includes('Shift') === event.shiftKey &&
    (event.code === (key === 'B' ? 'KeyB' : key) || event.key === key);
}
