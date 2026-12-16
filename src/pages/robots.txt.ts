import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => new Response(
  'User-agent: *\nAllow: /\nSitemap: ' + new URL('/sitemap.xml', site).href + '\n' +
    'Sitemap: ' + new URL('/sitemap-ro.xml',site).href + '\n' +
    (import.meta.env.BOXIVORA_DE_INDEXABLE === 'true' ? 'Sitemap: ' + new URL('/sitemap-de.xml', site).href + '\n' : ''),
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
