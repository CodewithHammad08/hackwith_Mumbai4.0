import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');
const CANONICAL_ORIGIN = 'https://hack-with-mumbai-40.vercel.app';

const errors = [];
const warnings = [];
const passed = [];

const checkFileExists = (relPath, base = publicDir) => {
  const fullPath = path.join(base, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing file: ${path.relative(rootDir, fullPath)}`);
    return null;
  }
  return fs.readFileSync(fullPath, 'utf8');
};

// 1. Validate index.html (prefer dist/index.html if built, else source index.html)
const htmlTargetDir = fs.existsSync(path.join(distDir, 'index.html')) ? distDir : rootDir;
const htmlContent = checkFileExists('index.html', htmlTargetDir);

if (htmlContent) {
  const requiredMetaChecks = [
    { name: '<title>', regex: /<title>[^<]+<\/title>/i },
    { name: 'meta description', regex: /<meta\s+name=["']description["']\s+content=["'][^"']+["']/i },
    { name: 'meta keywords', regex: /<meta\s+name=["']keywords["']\s+content=["'][^"']+["']/i },
    { name: 'meta robots', regex: /<meta\s+name=["']robots["']\s+content=["'][^"']*index,\s*follow/i },
    { name: 'canonical link', regex: /<link\s+rel=["']canonical["']\s+href=["']https:\/\/hack-with-mumbai-40\.vercel\.app\/["']/i },
    { name: 'geo.region IN-MH', regex: /<meta\s+name=["']geo\.region["']\s+content=["']IN-MH["']/i },
    { name: 'geo.position', regex: /<meta\s+name=["']geo\.position["']\s+content=["']19\.0305;73\.0590["']/i },
    { name: 'og:url', regex: /<meta\s+property=["']og:url["']/i },
    { name: 'og:image', regex: /<meta\s+property=["']og:image["']/i },
    { name: 'twitter:card', regex: /<meta\s+name=["']twitter:card["']/i },
    { name: 'llms.txt discovery link', regex: /href=["']https:\/\/hack-with-mumbai-40\.vercel\.app\/llms\.txt["']/i },
    { name: 'sitemap discovery link', regex: /href=["']https:\/\/hack-with-mumbai-40\.vercel\.app\/sitemap\.xml["']/i },
    { name: 'noscript fallback content', regex: /<noscript>[\s\S]*<h1>/i },
  ];

  for (const check of requiredMetaChecks) {
    if (check.regex.test(htmlContent)) {
      passed.push(`HTML ${check.name} present`);
    } else {
      errors.push(`HTML missing: ${check.name}`);
    }
  }

  // Validate JSON-LD syntax
  const ldMatches = [...htmlContent.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length === 0) {
    errors.push('No JSON-LD <script type="application/ld+json"> block found in index.html');
  } else {
    ldMatches.forEach((m, idx) => {
      try {
        const parsed = JSON.parse(m[1]);
        const graphNodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
        passed.push(`JSON-LD block #${idx + 1} valid JSON (${graphNodes.length} graph node(s))`);

        const titleMatch = htmlContent.match(/<title>([^<]+)<\/title>/i);
        if (titleMatch) {
          const titleLen = titleMatch[1].trim().length;
          if (titleLen > 65) warnings.push(`<title> is ${titleLen} chars (Google truncates ~60 chars).`);
          else passed.push(`<title> optimal Google SERP length (${titleLen} chars)`);
        }

        const descMatch = htmlContent.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
        if (descMatch) {
          const descLen = descMatch[1].trim().length;
          if (descLen > 165) warnings.push(`meta description is ${descLen} chars (Google truncates ~155–160 chars).`);
          else passed.push(`meta description optimal Google SERP length (${descLen} chars)`);
        }

        const websiteNode = graphNodes.find((n) => n['@type'] === 'WebSite');
        const ogSiteMatch = htmlContent.match(/<meta\s+property=["']og:site_name["']\s+content=["']([^"']+)["']/i);
        if (websiteNode && ogSiteMatch && websiteNode.name === ogSiteMatch[1]) {
          passed.push(`Site Name aligned: "${websiteNode.name}" (WebSite.name === og:site_name)`);
        } else {
          warnings.push('WebSite.name and og:site_name do not match.');
        }

        const bcNode = graphNodes.find((n) => n['@type'] === 'BreadcrumbList');
        if (bcNode && Array.isArray(bcNode.itemListElement)) {
          const offOrigin = bcNode.itemListElement.some((el) => !String(el.item || '').startsWith(CANONICAL_ORIGIN));
          if (offOrigin) errors.push('BreadcrumbList contains cross-origin URL.');
          else passed.push('BreadcrumbList uses same-origin canonical URLs');
        }

        const itemListNode = graphNodes.find((n) => n['@type'] === 'ItemList');
        if (itemListNode && Array.isArray(itemListNode.itemListElement)) {
          const urls = itemListNode.itemListElement.map((el) => el.url).filter(Boolean);
          const uniqueUrls = new Set(urls);
          if (urls.length === itemListNode.itemListElement.length && uniqueUrls.size === urls.length) {
            passed.push(`ItemList has ${urls.length} unique canonical URLs`);
          } else {
            errors.push('ItemList contains missing or duplicate URLs (causes Google Carousels non-critical issue).');
          }
        }

        const eventNode = graphNodes.find((n) => {
          const types = Array.isArray(n['@type']) ? n['@type'] : [n['@type']];
          return types.includes('Event');
        });
        if (eventNode) {
          for (const field of ['name', 'startDate', 'endDate', 'location', 'organizer', 'performer', 'offers', 'image', 'eventStatus']) {
            if (eventNode[field]) {
              passed.push(`Event schema includes "${field}"`);
            } else {
              errors.push(`Event schema missing field "${field}"`);
            }
          }
        }
      } catch (err) {
        errors.push(`JSON-LD block #${idx + 1} invalid JSON: ${err.message}`);
      }
    });
  }

  const gscHtmlFiles = fs.readdirSync(publicDir).filter((f) => /^google[a-zA-Z0-9_-]+\.html$/.test(f));
  const hasGscMeta = /<meta\s+name=["']google-site-verification["']\s+content=["'][^"']+["']/.test(htmlContent);

  if (gscHtmlFiles.length > 0) {
    passed.push(`Google Search Console verification file(s) present: ${gscHtmlFiles.join(', ')}`);
  } else if (hasGscMeta) {
    passed.push('Google Search Console meta verification tag active in index.html');
  } else {
    warnings.push('Google Search Console verification token is commented out in index.html — add your token or drop public/googleXXXX.html once registered in GSC.');
  }
}

// 2. Validate robots.txt
const robotsTxt = checkFileExists('robots.txt');
if (robotsTxt) {
  if (robotsTxt.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`)) {
    passed.push('robots.txt declares canonical Sitemap URL');
  } else {
    errors.push('robots.txt missing Sitemap directive');
  }
  if (/User-agent:\s*Googlebot/i.test(robotsTxt) && /User-agent:\s*OAI-SearchBot/i.test(robotsTxt)) {
    passed.push('robots.txt allows Googlebot and Generative AI Search bots (GEO)');
  }
}

// 3. Validate sitemap.xml + verify every local referenced image/video/PDF exists in public/
const sitemapXml = checkFileExists('sitemap.xml');
if (sitemapXml) {
  if (sitemapXml.startsWith('<?xml version="1.0"') && sitemapXml.includes('<urlset') && sitemapXml.includes('</urlset>')) {
    passed.push('sitemap.xml structure valid');
  } else {
    errors.push('sitemap.xml invalid root structure');
  }

  const locRegex = /<(?:loc|image:loc|video:thumbnail_loc|video:content_loc)>([^<]+)<\/(?:loc|image:loc|video:thumbnail_loc|video:content_loc)>/g;
  const assetUrls = [...sitemapXml.matchAll(locRegex)].map((m) => m[1].trim());
  for (const url of assetUrls) {
    if (!url.startsWith(CANONICAL_ORIGIN)) {
      errors.push(`sitemap.xml contains non-canonical origin URL: ${url}`);
      continue;
    }
    const rawPath = decodeURIComponent(url.slice(CANONICAL_ORIGIN.length));
    if (rawPath === '/' || rawPath === '/intro') continue;
    const localFile = path.join(publicDir, rawPath.replace(/^\//, ''));
    if (!fs.existsSync(localFile)) {
      errors.push(`sitemap.xml points to missing public file: ${rawPath}`);
    }
  }
  if (sitemapXml.includes(`${CANONICAL_ORIGIN}/intro`)) {
    errors.push('sitemap.xml contains non-canonical /intro duplicate URL');
  } else {
    passed.push('sitemap.xml excludes duplicate canonical /intro route');
  }
  passed.push(`sitemap.xml verified ${assetUrls.length} canonical URLs & media assets`);
}

// 4. Validate GEO llms.txt & llms-full.txt & google-search-index.json & manifest
for (const geoFile of ['llms.txt', 'llms-full.txt', 'manifest.webmanifest', 'google-search-index.json']) {
  const raw = checkFileExists(geoFile);
  if (raw) {
    if (geoFile.endsWith('.json') || geoFile.endsWith('.webmanifest')) {
      try {
        JSON.parse(raw);
        passed.push(`${geoFile} valid JSON`);
      } catch (e) {
        errors.push(`${geoFile} invalid JSON: ${e.message}`);
      }
    } else {
      passed.push(`${geoFile} present (${raw.length} bytes)`);
    }
  }
}

// 5. Validate vercel.json excludes SEO files from SPA rewrite catch-all
const vercelJsonRaw = checkFileExists('vercel.json', rootDir);
if (vercelJsonRaw) {
  try {
    const vercelCfg = JSON.parse(vercelJsonRaw);
    const catchAllRule = vercelCfg.rewrites?.find((r) => r.destination === '/index.html' && r.source !== '/intro');
    const expectedExclusions = ['sitemap', 'robots', 'llms', 'manifest', 'google'];
    if (catchAllRule && expectedExclusions.every((token) => catchAllRule.source.includes(token))) {
      passed.push('vercel.json excludes sitemap.xml, robots.txt, llms*.txt, manifest.webmanifest & google*.html from SPA rewrite');
    } else {
      errors.push('vercel.json catch-all SPA rewrite does not exclude SEO/GEO files!');
    }
  } catch (e) {
    errors.push(`vercel.json invalid JSON: ${e.message}`);
  }
}

// 6. Validate dist/ copies static files if built
if (fs.existsSync(distDir)) {
  const gscDistFiles = fs.readdirSync(publicDir).filter((f) => /^google[a-zA-Z0-9_-]+\.html$/.test(f));
  const expectedDistFiles = ['sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt', 'google-search-index.json', 'manifest.webmanifest', ...gscDistFiles];
  for (const f of expectedDistFiles) {
    if (!fs.existsSync(path.join(distDir, f))) {
      errors.push(`dist/ missing built static file: ${f}`);
    }
  }
  passed.push('dist/ contains all SEO/GEO/Sitemap files');
} else {
  warnings.push('dist/ folder not found (run `npm run build` before final verification).');
}

// Report
console.log('\n=== HACK WITH MUMBAI 4.0 — SEO & GEO AUDIT ===\n');
for (const p of passed) console.log(`  [PASS] ${p}`);
for (const w of warnings) console.warn(`  [WARN] ${w}`);
for (const e of errors) console.error(`  [FAIL] ${e}`);
console.log(`\nSummary: ${passed.length} passed, ${warnings.length} warning(s), ${errors.length} error(s).\n`);

if (errors.length > 0) {
  process.exit(1);
}
