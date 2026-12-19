import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import KeyboardPractice from '@/components/KeyboardPractice';
import { keyboardPath, layouts, platformCodes, platforms } from '@/content/keyboards';
import { typingGuidePath, typingGuideSlugs, typingGuides } from '@/content/typing-guides';

type Props = { params: { guide: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return typingGuideSlugs.map(guide => ({ guide }));
}

function getGuide(slug: string) {
  const key = typingGuideSlugs.find(guide => guide === slug);
  if (!key) notFound();
  return { key, ...typingGuides[key] };
}

export function generateMetadata({ params }: Props): Metadata {
  const guide = getGuide(params.guide);
  const title = `${guide.title} | Bhasha IME`;
  const canonical = typingGuidePath(guide.key);
  return {
    title,
    description: guide.description,
    alternates: { canonical },
    openGraph: { title, description: guide.description, url: canonical },
  };
}

export default function TypingGuidePage({ params }: Props) {
  const guide = getGuide(params.guide);
  const languageName = guide.layout === 'hindi' ? 'Hindi' : 'Gujarati';
  const relatedLayouts = guide.key === 'devanagari-keyboard'
    ? layouts.filter(layout => layout.script === 'Devanagari')
    : layouts.filter(layout => layout.code === guide.layout);

  return (
    <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <Link href="/keyboards" className="text-blue-700 hover:underline">All keyboards</Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900">{guide.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-gray-600">{guide.description}</p>

      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
        <KeyboardPractice language={guide.layout} label={languageName} />
        <p className="mt-3 text-gray-600">
          Try {guide.examples.map((keys, index) => (
            <span key={keys}>{index > 0 && ', '}<code>{keys}</code></span>
          ))}.
        </p>
      </section>

      <section className="mt-9">
        <h2 className="text-2xl font-semibold">{guide.heading}</h2>
        <p className="mt-3 leading-relaxed text-gray-700">{guide.instructions}</p>
        {guide.key === 'shruti-keyboard' && (
          <a href="https://learn.microsoft.com/en-us/typography/font-list/shruti" className="mt-3 inline-block text-blue-700 hover:underline">
            Shruti font information from Microsoft
          </a>
        )}
      </section>

      <nav aria-label="Desktop keyboard guides" className="mt-9 border-t border-gray-200 pt-5">
        <h2 className="text-xl font-semibold">Desktop keyboard guides</h2>
        <ul className="mt-4 space-y-3">
          {relatedLayouts.map(layout => (
            <li key={layout.code} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="min-w-24 font-medium">{layout.name}</span>
              {platformCodes.map(os => (
                <Link key={os} href={keyboardPath(os, layout.code)} className="text-blue-700 hover:underline"
                  aria-label={`${layout.name} keyboard for ${platforms[os].title}`}>
                  {platforms[os].title}
                </Link>
              ))}
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
