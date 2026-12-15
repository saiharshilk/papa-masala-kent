import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { business } from './src/content/business';

const BASE = '/papa-masala-kent/';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const DAY_NAMES = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
} as const;

/** Builds <head> SEO tags + JSON-LD from business.ts at build time, so crawlers see them without JS. */
function seoHead(): Plugin {
  return {
    name: 'papa-seo-head',
    transformIndexHtml(html) {
      const b = business;
      const url = b.site.url;
      const ogImage = `${url}og-image.jpg`;
      const jsonLd: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'FoodEstablishment',
        name: b.name,
        url,
        image: ogImage,
        telephone: b.phone.e164,
        servesCuisine: ['Indian', 'Street food'],
        priceRange: b.priceRange,
        hasMap: b.mapsUrl,
        address: {
          '@type': 'PostalAddress',
          streetAddress: b.address.street,
          addressLocality: b.address.city,
          addressRegion: b.address.region,
          postalCode: b.address.postalCode,
          addressCountry: b.address.country,
        },
        geo: { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: b.rating.value,
          reviewCount: b.rating.count,
          bestRating: 5,
        },
      };
      if (b.hours) {
        jsonLd.openingHoursSpecification = (Object.keys(DAY_NAMES) as (keyof typeof DAY_NAMES)[])
          .filter((d) => b.hours![d])
          .map((d) => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: `https://schema.org/${DAY_NAMES[d]}`,
            opens: b.hours![d]!.open,
            closes: b.hours![d]!.close,
          }));
      }
      const socials = Object.values(b.socials).filter(Boolean);
      if (socials.length) jsonLd.sameAs = socials;

      const tags = [
        `<title>${esc(b.site.title)}</title>`,
        `<meta name="description" content="${esc(b.site.description)}" />`,
        b.isApprovedByOwner ? '' : `<meta name="robots" content="noindex" />`,
        `<link rel="canonical" href="${url}" />`,
        `<meta property="og:type" content="restaurant" />`,
        `<meta property="og:site_name" content="${esc(b.name)}" />`,
        `<meta property="og:title" content="${esc(b.site.title)}" />`,
        `<meta property="og:description" content="${esc(b.site.description)}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:image" content="${ogImage}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="The painted Papa Masala food truck with its logo." />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:image" content="${ogImage}" />`,
        `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
      ];
      return html.replace('<!--seo-head-->', tags.filter(Boolean).join('\n    '));
    },
  };
}

/**
 * Dev-only helper: lets the page POST a rendered canvas to /__poster?name=hero.webp so static
 * posters can be regenerated with `npm run dev` + opening `/?capture=1`. Not in production builds.
 */
function posterWriter(): Plugin {
  return {
    name: 'papa-poster-writer',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__poster', (req, res) => {
        const name = new URL(req.url ?? '', 'http://x').searchParams.get('name') ?? '';
        if (req.method !== 'POST' || !/^[a-z0-9-]+\.(webp|jpg|png)$/.test(name)) {
          res.statusCode = 400;
          return res.end('bad');
        }
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          const dir = name.startsWith('og-') ? resolve('public') : resolve('public/posters');
          mkdirSync(dir, { recursive: true });
          writeFileSync(resolve(dir, name), Buffer.concat(chunks));
          res.end('ok');
        });
      });
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), tailwindcss(), seoHead(), posterWriter()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
  },
});
