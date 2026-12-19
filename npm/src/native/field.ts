import { BhaSha } from './bhasha-engine';
import type { SupportedLanguage } from '../types';
import { matchesShortcut, Shortcut, shortcuts } from '../shortcut';

type Field = HTMLInputElement | HTMLTextAreaElement;
type Composition = { start: number; raw: string; rendered: string; value: string };

export class BhashaIMEInjector {
  private engine = new BhaSha();
  private pending = new WeakMap<Field, Composition>();
  private shortcut: Shortcut = 'F9';
  onToggle?: () => void;

  private events = new AbortController();

  constructor(target: Document | Field = document, language: SupportedLanguage = 'gujarati') {
    this.engine.setLanguage(language);
    const options = {capture:true, signal:this.events.signal};
    target.addEventListener('keydown', event => this.keyDown(event as KeyboardEvent), options);
    for (const name of ['blur','pointerdown','paste','cut','compositionstart']) {
      target.addEventListener(name, () => this.commit(), options);
    }
  }

  destroy() {
    this.events.abort();
    this.commit();
  }

  get currentLanguage() { return this.engine.getLanguage(); }
  commit() { this.pending = new WeakMap(); }
  setLanguage(language: SupportedLanguage) {
    this.commit();
    this.engine.setLanguage(language);
  }
  setShortcut(shortcut: Shortcut) {
    if (shortcuts.includes(shortcut)) this.shortcut = shortcut;
  }
  toggleLanguage() {
    this.commit();
    return this.engine.toggleLanguage();
  }

  private keyDown = (event: KeyboardEvent) => {
    const el = event.composedPath()[0] || event.target;
    if (event.defaultPrevented || event.isComposing) return;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) ||
        el.disabled || el.readOnly || (el instanceof HTMLInputElement && !['text','search'].includes(el.type)) ||
        el.autocomplete === 'one-time-code') return;
    if (matchesShortcut(event, this.shortcut)) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) {
        this.commit();
        if (this.onToggle) this.onToggle();
        else this.toggleLanguage();
      }
      return;
    }
    if (this.currentLanguage === 'english' || event.key === 'Shift') return;
    const {selectionStart: left, selectionEnd: right, value} = el;
    if (left === null || right === null) return;
    let state = this.pending.get(el);
    if (state && (state.value !== value || left !== right || left !== state.start + state.rendered.length))
      state = undefined;
    const key = event.key;
    if (event.ctrlKey || event.metaKey || event.altKey ||
        (!/^[a-zA-Z0-9.:*|+_@'~\\"-]$/.test(key) && !(state && (key === 'Backspace' || key === 'Escape')))) {
      this.pending.delete(el);
      return;
    }
    if (state && state.raw.length >= 256 && key.length === 1) state = undefined;
    const start = state?.start ?? left;
    const old = state?.raw ?? '';
    const raw = key === 'Backspace' ? old.slice(0,-1) : key === 'Escape' ? old : old + key;
    const rendered = key === 'Escape' ? raw : this.engine.transliterateText(raw);
    event.preventDefault();
    if (el.maxLength >= 0 && value.length - (right-start) + rendered.length > el.maxLength) return;
    el.setRangeText(rendered, start, right, 'end');
    if (raw && key !== 'Escape') this.pending.set(el,{start,raw,rendered,value:el.value});
    else this.pending.delete(el);
    el.dispatchEvent(new InputEvent('input', {
      bubbles:true, composed:true, data:rendered,
      inputType:key === 'Backspace' ? 'deleteContentBackward' : 'insertText'
    }));
  };
}
