'use client';

import { BhashaIMEInjector, type SupportedLanguage } from '@bhashaime/core';
import { useEffect, useRef } from 'react';

export default function KeyboardPractice({ language, label }: { language: SupportedLanguage; label: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!field.current) return;
    const input = new BhashaIMEInjector(field.current, language);
    input.setShortcut('Off');
    return () => input.destroy();
  }, [language]);

  return (
    <label className="block">
      <span className="font-medium">Try typing in {label}</span>
      <textarea ref={field} rows={3} spellCheck={false}
        className="mt-2 w-full rounded-lg border border-gray-300 p-4 text-lg"
        placeholder="Try ka, ki, or a word of your own" />
    </label>
  );
}
