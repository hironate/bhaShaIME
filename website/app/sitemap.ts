import type { MetadataRoute } from 'next';
import { keyboardPath, layouts, platformCodes, siteURL } from '@/content/keyboards';
import { posts } from '@/content/posts';
import { typingGuidePath, typingGuideSlugs } from '@/content/typing-guides';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    '/docs',
    '/docs/bhasha-engine',
    '/docs/bhashainput',
    '/docs/bhashatextarea',
    '/docs/injector',
    '/docs/use-bhasha-ime',
    '/docs/use-direct-input-transliteration',
    '/keyboards',
    ...typingGuideSlugs.map(typingGuidePath),
    ...platformCodes.flatMap(os => layouts.map(layout => keyboardPath(os, layout.code))),
    '/blog',
    ...posts.map(post => `/blog/${post.slug}`),
  ];

  return paths.map(path => ({ url: new URL(path || '/', siteURL).href }));
}
