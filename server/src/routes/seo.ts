import { Router } from 'express';
import { db } from '../db/client.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const baseUrl = env.siteUrl.replace(/\/$/, '');
    const projects = await db.query<{ slug: string }>(
      'SELECT slug FROM projects ORDER BY id DESC'
    );

    const staticRoutes = [
      { loc: '/', priority: '1.0', changefreq: 'weekly' },
      { loc: '/about', priority: '0.9', changefreq: 'monthly' },
      { loc: '/academics', priority: '0.9', changefreq: 'monthly' },
      { loc: '/experience', priority: '0.8', changefreq: 'monthly' },
      { loc: '/projects', priority: '0.9', changefreq: 'weekly' },
      { loc: '/certifications', priority: '0.8', changefreq: 'monthly' },
      { loc: '/resume', priority: '0.9', changefreq: 'monthly' },
      { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
    ];

    const urls = [
      ...staticRoutes.map(
        (r) => `  <url>
    <loc>${baseUrl}${r.loc}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
      ),
      ...projects.rows.map(
        (p) => `  <url>
    <loc>${baseUrl}/projects/${p.slug}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

router.get('/robots.txt', (_req, res) => {
  const baseUrl = env.siteUrl.replace(/\/$/, '');
  res.setHeader('Content-Type', 'text/plain');
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

export default router;
