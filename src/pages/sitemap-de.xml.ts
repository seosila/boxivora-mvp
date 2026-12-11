import type { APIRoute } from 'astro';
import { germanMethodologyPath, germanRoutes } from '../lib/german';

export const GET: APIRoute = ({ site }) => {
  const entries = ['/de/', '/de/ueber-uns/', germanMethodologyPath, ...germanRoutes.map(tool => tool.path)]
    .map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('\n') + '</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
