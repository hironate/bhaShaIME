import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { posts } from '@/content/posts';

type Params = { slug: string };
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return posts.map(({ slug }) => ({ slug }));
}

function getPost(slug: string) {
  const post = posts.find(item => item.slug === slug);
  if (!post) notFound();
  return post;
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const post = getPost(params.slug);
  const title = `${post.title} | Bhasha IME`;
  const url = `/blog/${post.slug}`;
  return {
    title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { title, description: post.description, type: 'article', url },
  };
}

export default function BlogPost({ params }: { params: Params }) {
  const post = getPost(params.slug);
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <Link href="/blog" className="text-blue-700 hover:underline">All typing guides</Link>
      <article className="mt-5">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">{post.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-gray-600">{post.description}</p>
        <div className="mt-7 space-y-5 text-base leading-8 text-gray-700">
          {post.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <Link className="btn-primary mt-8 inline-flex" href={post.next.href}>{post.next.label}</Link>
      </article>
    </main>
  );
}
