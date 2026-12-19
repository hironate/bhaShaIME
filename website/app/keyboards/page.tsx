import type { Metadata } from 'next';
import Link from 'next/link';
import { keyboardPath, layouts, platformCodes, platforms } from '@/content/keyboards';

export const metadata: Metadata = {
  title: 'Indic Keyboards for Mac, Windows and Linux | Bhasha IME',
  description: 'Browse 24 Indic keyboard layouts, try Roman-key transliteration and find installation instructions for Mac, Windows and Linux.',
  alternates: { canonical: '/keyboards' },
};

export default function KeyboardDirectory() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-gray-900">Indic keyboards for your computer</h1>
      <p className="mt-4 max-w-2xl text-lg text-gray-600">Choose a language and operating system to practice typing and find the matching installer.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {layouts.map(language => (
          <article key={language.code} className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="text-lg font-semibold">{language.name} <span className="ml-1 text-gray-600">{language.nativeName}</span></h2>
            <p className="mt-1 text-sm text-gray-600">{language.script}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-blue-700">
              {platformCodes.map(os => (
                <Link key={os} href={keyboardPath(os, language.code)} aria-label={`${language.name} keyboard for ${platforms[os].title}`}>
                  {platforms[os].title}
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
