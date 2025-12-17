import { SitemapStream, streamToPromise } from 'sitemap';
import { createWriteStream } from 'fs';
import { resolve } from 'path';

const hostname = 'https://logik-systems.com';

const links = [
  { url: '/', changefreq: 'daily', priority: 1.0 },
  { url: '/pricing', changefreq: 'weekly', priority: 0.9 },
  { url: '/features', changefreq: 'weekly', priority: 0.8 },
  { url: '/dashboard', changefreq: 'daily', priority: 0.7 },
  { url: '/dashboard/systems', changefreq: 'daily', priority: 0.7 },
  { url: '/dashboard/agi', changefreq: 'daily', priority: 0.7 },
  { url: '/soul', changefreq: 'weekly', priority: 0.6 },
  { url: '/superintelligence', changefreq: 'weekly', priority: 0.6 },
  { url: '/playground', changefreq: 'weekly', priority: 0.6 },
];

async function generateSitemap() {
  const sitemap = new SitemapStream({ hostname });
  const writeStream = createWriteStream(resolve('./client/public/sitemap.xml'));

  sitemap.pipe(writeStream);

  links.forEach(link => sitemap.write(link));

  sitemap.end();

  await streamToPromise(sitemap);
  
  console.log('✅ Sitemap generated successfully at client/public/sitemap.xml');
}

generateSitemap().catch(console.error);
