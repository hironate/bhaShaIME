'use client';

import { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';
import {
  LANGUAGES, shortcuts, matchesShortcut, Shortcut, BhashaIMEInjector, BhaSha,
  BhaShaInput,
  BhaShaTextarea,
  useBhaShaIME,
  SupportedLanguage,
  BhaShaInputRef,
  BhaShaTextareaRef,
  useDirectInputTransliteration,
} from '@bhashaime/core';

export default function LiveDemo() {
  const [layout, setLayout] =
    useState<SupportedLanguage>('gujarati');
  const [activeTab, setActiveTab] = useState<
    'typing' | 'input' | 'textarea' | 'hook' | 'direct'
  >('typing');
  const [english, setEnglish] = useState(false);
  const [shortcut, setShortcut] = useState<Shortcut>('F9');
  const field = useRef<HTMLTextAreaElement>(null);
  const selectedLanguage = english ? 'english' : layout;
  useEffect(() => {
    const saved = localStorage.getItem('bhashaShortcut') as Shortcut;
    if (shortcuts.includes(saved)) setShortcut(saved);
  }, []);
  useEffect(() => {
    if (!field.current) return;
    const ime = new BhashaIMEInjector(field.current, selectedLanguage);
    ime.setShortcut('Off');
    return () => ime.destroy();
  }, [selectedLanguage, activeTab]);

  // Refs for controlling demo components
  const inputDemoRef = useRef<{ setInput: (text: string) => void }>(null);
  const textareaDemoRef = useRef<{ setInput: (text: string) => void }>(null);
  const hookDemoRef = useRef<{ setInput: (text: string) => void }>(null);
  const directDemoRef = useRef<{ setInput: (text: string) => void }>(null);

  return (
    <div className="max-w-4xl mx-auto" onKeyDownCapture={event => {
      if (!matchesShortcut(event.nativeEvent, shortcut)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) setEnglish(value => !value);
    }}>
      <div className="flex flex-wrap justify-center items-center gap-3 mb-6">
        <select className="border rounded-lg p-2" aria-label="Typing language" value={layout}
          onChange={e => { setLayout(e.target.value as SupportedLanguage); setEnglish(false); }}>
          {Object.values(LANGUAGES).filter(lang => lang.code !== 'english').map(lang =>
            <option key={lang.code} value={lang.code}>{lang.name} · {lang.nativeName}</option>)}
        </select>
        <button className="bg-gray-900 text-white rounded-lg px-4 py-2"
          onClick={() => setEnglish(value => !value)}>
          Switch to {english ? LANGUAGES[layout].name : 'English'}
        </button>
        <label>Shortcut <select className="border rounded-lg p-2" value={shortcut}
          onChange={e => {
            setShortcut(e.target.value as Shortcut);
            localStorage.setItem('bhashaShortcut', e.target.value);
          }}>
          {shortcuts.map(key => <option key={key}>{key}</option>)}
        </select></label>
      </div>

      {/* Tab Selector */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex flex-wrap bg-gray-100 rounded-lg p-1">
          <button onClick={() => setActiveTab('typing')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${activeTab === 'typing' ? 'bg-white shadow-sm' : 'text-gray-600'}`}>
            Writing Pad
          </button>
          <button
            onClick={() => setActiveTab('input')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'input'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Input Component
          </button>
          <button
            onClick={() => setActiveTab('textarea')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'textarea'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Textarea Component
          </button>
          <button
            onClick={() => setActiveTab('hook')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'hook'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Hook
          </button>
          <button
            onClick={() => setActiveTab('direct')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'direct'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Direct Input
          </button>
        </div>
      </div>

      {/* Demo Container */}
      <div className="demo-container">
        {activeTab === 'typing' && (
          <label className="block text-sm font-medium">
            Typing in {LANGUAGES[selectedLanguage].name}
            <textarea ref={field} className="mt-3 block w-full rounded-lg border p-4 text-xl"
              rows={5} placeholder="Type namaste here" />
          </label>
        )}
        {activeTab === 'input' && (
          <InputDemo
            language={selectedLanguage}
            ref={inputDemoRef}
          />
        )}
        {activeTab === 'textarea' && (
          <TextareaDemo
            language={selectedLanguage}
            ref={textareaDemoRef}
          />
        )}
        {activeTab === 'hook' && (
          <HookDemo
            language={selectedLanguage}
            ref={hookDemoRef}
          />
        )}
        {activeTab === 'direct' && (
          <DirectInputDemo
            language={selectedLanguage}
            ref={directDemoRef}
          />
        )}
      </div>

      {/* Sample Text Suggestions */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600 mb-3">Try typing these examples:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {(layout === 'gujarati' ? ['namaste, kem chho?', 'gujaraatano prem', 'bhaaShaa'] :
            ['namaste', 'bhaarat', 'vidyaa']).map(text =>
            <button key={text} className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
              onClick={() => copyToDemo(text)}>{text}</button>)}
        </div>
      </div>
    </div>
  );

  function copyToDemo(text: string) {
    if (field.current) {
      const engine = new BhaSha();
      engine.setLanguage(selectedLanguage);
      field.current.value = engine.transliterateText(text);
      field.current.focus();
    } else if (activeTab === 'input' && inputDemoRef.current) {
      inputDemoRef.current.setInput(text);
    } else if (activeTab === 'textarea' && textareaDemoRef.current) {
      textareaDemoRef.current.setInput(text);
    } else if (activeTab === 'hook' && hookDemoRef.current) {
      hookDemoRef.current.setInput(text);
    } else if (activeTab === 'direct' && directDemoRef.current) {
      directDemoRef.current.setInput(text);
    }
  }
}

const InputDemo = forwardRef<
  { setInput: (text: string) => void },
  { language: SupportedLanguage }
>(({ language }, ref) => {
  const [output, setOutput] = useState('');
  const inputRef = useRef<BhaShaInputRef>(null);

  useImperativeHandle(ref, () => ({
    setInput: (text: string) => {
      inputRef.current?.setInput(text);
    },
  }));

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type in English:
        </label>
        <BhaShaInput
          ref={inputRef}
          key={language}
          language={language}
          placeholder={`Type in English to see ${language} script...`}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          onOutputChange={setOutput}
        />
      </div>
      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transliterated output:
          </label>
          <div className="demo-output">{output}</div>
        </div>
      )}
    </div>
  );
});

InputDemo.displayName = 'InputDemo';

const TextareaDemo = forwardRef<
  { setInput: (text: string) => void },
  { language: SupportedLanguage }
>(({ language }, ref) => {
  const [output, setOutput] = useState('');
  const textareaRef = useRef<BhaShaTextareaRef>(null);

  useImperativeHandle(ref, () => ({
    setInput: (text: string) => {
      textareaRef.current?.setInput(text);
    },
  }));

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type a paragraph in English:
        </label>
        <BhaShaTextarea
          ref={textareaRef}
          key={language}
          language={language}
          placeholder={`Type a longer text in English to see ${language} script...`}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={4}
          onOutputChange={setOutput}
        />
      </div>
      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transliterated output:
          </label>
          <div className="demo-output whitespace-pre-wrap">{output}</div>
        </div>
      )}
    </div>
  );
});

TextareaDemo.displayName = 'TextareaDemo';

const HookDemo = forwardRef<
  { setInput: (text: string) => void },
  { language: SupportedLanguage }
>(({ language }, ref) => {
  const { input, output, setInput } = useBhaShaIME({
    language,
    autoTransliterate: true,
  });

  useImperativeHandle(ref, () => ({
    setInput: (text: string) => {
      setInput(text);
    },
  }));

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Custom input using the hook:
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Type in English to see ${language} script...`}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transliterated output:
          </label>
          <div className="demo-output">{output}</div>
        </div>
      )}
    </div>
  );
});

HookDemo.displayName = 'HookDemo';

const DirectInputDemo = forwardRef<
  { setInput: (text: string) => void },
  { language: SupportedLanguage }
>(({ language }, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { bhaSha } = useBhaShaIME();

  useDirectInputTransliteration({
    ref: inputRef,
    language: language,
  });

  useImperativeHandle(ref, () => ({
    setInput: (text: string) => {
      if (inputRef.current) {
        // Since this is a direct hook, we can't just set the output.
        // We simulate the user typing the raw transliteration string.
        const engine = bhaSha.getEngine(language);
        if (engine) {
          inputRef.current.value = engine.transliterateText(text);
          // Manually dispatch an input event if needed by other listeners,
          // though the hook itself doesn't require it.
          const event = new Event('input', { bubbles: true });
          inputRef.current.dispatchEvent(event);
        }
      }
    },
  }));

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Type directly in the input field:
        </label>
        <input
          ref={inputRef}
          placeholder={`Type in English to see ${language} script...`}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <div>
        <p className="text-sm text-gray-600">
          With <code>useDirectInputTransliteration</code>, the transliteration
          happens directly in the input field you provide. There is no separate
          output state to manage.
        </p>
      </div>
    </div>
  );
});

DirectInputDemo.displayName = 'DirectInputDemo';
