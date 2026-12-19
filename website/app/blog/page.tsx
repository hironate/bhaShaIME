import type { Metadata } from 'next';
import Link from 'next/link';
import { posts } from '@/content/posts';

export const metadata: Metadata = {
  title: 'Indic Typing Guides and Tips | Bhasha IME Blog',
  description: 'Practical guides to typing Gujarati, Hindi and other Indic languages with Bhasha on desktop and the web.',
  alternates: { canonical: '/blog' },
};

export default function BlogIndex() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-gray-900">Bhasha typing guides</h1>
      <p className="mt-4 max-w-2xl text-lg text-gray-600">Set up an Indic keyboard, learn a few Roman-key patterns, or make your next bilingual draft easier to write.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map(post => (
          <article key={post.slug} className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-semibold">
              <Link href={`/blog/${post.slug}`} className="text-blue-700 hover:underline">{post.title}</Link>
            </h2>
            <p className="mt-3 leading-relaxed text-gray-600">{post.description}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
