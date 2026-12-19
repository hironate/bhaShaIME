import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import examples from '@/content/keyboard-examples.json';
import KeyboardPractice from '@/components/KeyboardPractice';
import { getPlatform, keyboardPath, layouts, layoutTips, platformCodes, platforms } from '@/content/keyboards';

type Params = { os: string; language: string };
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return platformCodes.flatMap(os => layouts.map(language => ({ os, language: language.code })));
}

function pageData(params: Params) {
  const os = getPlatform(params.os);
  const language = layouts.find(layout => layout.code === params.language);
  if (!os || !language) notFound();
  return { os, language, platform: platforms[os], tip: layoutTips[language.code] };
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const { os, language, platform } = pageData(params);
  const title = `${language.name} keyboard for ${platform.title} | Bhasha IME`;
  const description = `Type ${language.name} in ${language.script} using Roman keys on ${platform.platform}. Practice in your browser and get the Bhasha installer for your system.`;
  const canonical = keyboardPath(os, language.code);
  return { title, description, alternates: { canonical }, openGraph: { title, description, url: canonical } };
}

export default function KeyboardPage({ params }: { params: Params }) {
  const { os, language, platform, tip } = pageData(params);
  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <Link href="/keyboards" className="text-blue-700 hover:underline">All keyboards</Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900">{language.name} keyboard for {platform.title}</h1>
      <p className="mt-4 text-lg text-gray-600">
        Use Roman keys to type {language.name} ({language.nativeName}) in {language.script} with Bhasha IME.
        Try the browser keyboard before installing the {platform.platform} app.
      </p>
      <p className="mt-3 text-sm text-gray-600">{platform.requirements}</p>
      <a download href={`/downloads/${platform.file}`} className="btn-primary mt-5 inline-flex">
        Download Bhasha for {platform.platform}
      </a>

      <section className="mt-9 rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
        <KeyboardPractice language={language.code} label={language.name} />
        <p className="mt-3 text-gray-600">{tip}</p>
        <dl className="mt-4 flex flex-wrap gap-4">
          {examples[language.code].map(([keys, result]) => (
            <div key={keys} className="min-w-24 rounded-md bg-gray-100 px-3 py-2">
              <dt className="font-mono text-xs text-gray-600">{keys}</dt>
              <dd className="text-lg">{result}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Set up {language.name} typing on {platform.title}</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-gray-700">
          {platform.steps.map(step => <li key={step}>{step}</li>)}
        </ol>
        <p className="mt-4 text-gray-600">{platform.caveat} Each installer includes all supported layouts.</p>
      </section>

      <nav aria-label="Related guides" className="mt-8 flex flex-wrap gap-4 border-t pt-5 text-blue-700">
        {platformCodes.filter(code => code !== os).map(code => (
          <Link key={code} href={keyboardPath(code, language.code)}>{language.name} for {platforms[code].title}</Link>
        ))}
        <Link href="/blog">Typing guides</Link>
      </nav>
    </main>
  );
}
