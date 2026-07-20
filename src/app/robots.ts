import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

// AI/answer-engine crawlers are explicitly welcomed (generative engine
// optimization) — the catalog and llms.txt are meant to be read by them.
const aiCrawlers = ['GPTBot', 'ClaudeBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/api/' },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: '/', disallow: '/api/' })),
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
