import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Publishes a copy of src/data/survey.json at <site>/data/survey.json.
// The Apps Script backend reads it to validate survey answers,
// so the survey questions are defined in one place only.
function publishSurveyJson() {
  return {
    name: 'publish-survey-json',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'data/survey.json',
        source: readFileSync(new URL('./src/data/survey.json', import.meta.url), 'utf8'),
      });
    },
  };
}

// Link previews and search: fills the social-share tags and the schema.org
// Event data in index.html from src/data/event.json, so facts live in one place.
function shareTags() {
  const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return {
    name: 'share-tags',
    transformIndexHtml(html) {
      const e = read('./src/data/event.json');
      const host = read('./src/data/partners.json').hosts[0];
      const title = `${e.shortName} · ${e.courseTitle}`;
      const desc = `${e.name}: ${e.courseTitle}. ${e.tagline} ${e.datesLabel}, CeNAT, San José, Costa Rica.`;
      // Version tag from the image's contents, so link previews refetch it when it changes.
      const v = createHash('sha1').update(readFileSync(new URL('./public/hero/og.png', import.meta.url))).digest('hex').slice(0, 8);
      const image = `${e.siteUrl}hero/og.png?v=${v}`;
      const alt = `${e.name} logo and the course title, ${e.courseTitle}`;
      const [h0, h1] = e.dailyHours.split('–').map((h) => h.padStart(5, '0'));
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'EducationEvent',
        name: `${e.name}: ${e.courseTitle}`,
        description: e.tagline,
        startDate: `${e.startDate}T${h0}${e.utcOffset}`,
        endDate: `${e.endDate}T${h1}${e.utcOffset}`,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        inLanguage: ['en', 'es'],
        image: [image],
        url: e.siteUrl,
        sameAs: e.officialUrl,
        location: {
          '@type': 'Place',
          name: e.venue.name,
          address: { '@type': 'PostalAddress', streetAddress: e.venue.address, addressLocality: 'San José', addressCountry: 'CR' },
        },
        organizer: { '@type': 'Organization', name: host.fullName || host.name, url: host.url },
      };
      const m = (attr, key, val) => `    <meta ${attr}="${key}" content="${esc(val)}" />`;
      const tags = [
        m('name', 'description', desc),
        `    <link rel="canonical" href="${esc(e.siteUrl)}" />`,
        m('property', 'og:type', 'website'),
        m('property', 'og:site_name', e.name),
        m('property', 'og:locale', 'en_US'),
        m('property', 'og:locale:alternate', 'es_CR'),
        m('property', 'og:locale:alternate', 'pt_BR'),
        m('property', 'og:locale:alternate', 'fr_FR'),
        m('property', 'og:title', title),
        m('property', 'og:description', desc),
        m('property', 'og:url', e.siteUrl),
        m('property', 'og:image', image),
        m('property', 'og:image:secure_url', image),
        m('property', 'og:image:type', 'image/png'),
        m('property', 'og:image:width', '1200'),
        m('property', 'og:image:height', '630'),
        m('property', 'og:image:alt', alt),
        m('name', 'twitter:card', 'summary_large_image'),
        m('name', 'twitter:title', title),
        m('name', 'twitter:description', desc),
        m('name', 'twitter:image', image),
        m('name', 'twitter:image:alt', alt),
        `    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
      ].join('\n');
      return html.replace('    <!-- share-tags -->', tags).replace(/<title>.*<\/title>/, `<title>${esc(title)}</title>`);
    },
  };
}

// One small static page per capstone project at <site>/projects/<id>/, so a
// shared link gets that project's own preview (title, description, artwork).
// The page forwards visitors to the project's section, #/projects/<id>.
function projectPages() {
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return {
    name: 'project-pages',
    generateBundle() {
      const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
      const e = read('./src/data/event.json');
      const data = read('./src/data/projects.json');
      for (const p of data.projects) {
        const url = `${e.siteUrl}projects/${p.id}/`;
        const target = `${e.siteUrl}#/projects/${p.id}`;
        const img = `${e.siteUrl}projects/${p.assets}/social-preview.jpg`;
        const title = `${p.shortTitle} · Capstone Hackathon · ${data.subtitle}`;
        const desc = `${p.question} ${p.summary}`;
        const m = (a, k, v) => `<meta ${a}="${k}" content="${esc(v)}">`;
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${m('name', 'description', desc)}
<link rel="canonical" href="${esc(url)}">
${m('property', 'og:type', 'article')}
${m('property', 'og:site_name', e.name)}
${m('property', 'og:title', title)}
${m('property', 'og:description', desc)}
${m('property', 'og:url', url)}
${m('property', 'og:image', img)}
${m('property', 'og:image:width', '1200')}
${m('property', 'og:image:height', '630')}
${m('property', 'og:image:alt', p.artworkAlt)}
${m('name', 'twitter:card', 'summary_large_image')}
${m('name', 'twitter:title', title)}
${m('name', 'twitter:description', desc)}
${m('name', 'twitter:image', img)}
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<link rel="icon" href="${esc(e.siteUrl)}favicon.ico">
<style>body{font-family:system-ui,sans-serif;background:#132B45;color:#fff;padding:2rem}a{color:#3BB4E5}</style>
</head>
<body>
<p><a href="${esc(target)}">${esc(p.title)}</a> · ${esc(data.subtitle)}</p>
<script>location.replace(${JSON.stringify(target)});</script>
</body>
</html>
`;
        this.emitFile({ type: 'asset', fileName: `projects/${p.id}/index.html`, source: html });
      }
    },
  };
}

export default defineConfig({
  base: '/bigdata2026/',
  plugins: [react(), publishSurveyJson(), shareTags(), projectPages()],
});
