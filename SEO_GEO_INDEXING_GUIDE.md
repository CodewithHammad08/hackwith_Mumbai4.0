# Hack With Mumbai 4.0 — SEO, GEO, Sitemap & Google Search Indexing Guide

Everything on-page, technical, and generative-engine-ready has been implemented in this repository for **`https://hack-with-mumbai-40.vercel.app/`** (BVUDET, Kharghar, Navi Mumbai • 27–28 February 2027).

---

## 1. Files Implemented in This Repository

| File | Purpose |
| --- | --- |
| [index.html](file:///c:/Users/Dell-Dxb/Desktop/hacka/index.html) | Technical SEO meta tags, Geo-location meta tags (`IN-MH`, `19.0305;73.0590`), Open Graph & Twitter cards, canonical + `hreflang="en-IN"`, Schema.org JSON-LD `@graph` (`WebSite`, `Organization`, `Event`, `EducationEvent`, `FAQPage`, `ItemList`, `VideoObject`, `BreadcrumbList`), and non-JS semantic `<noscript>` fallback. |
| [public/sitemap.xml](file:///c:/Users/Dell-Dxb/Desktop/hacka/public/sitemap.xml) | Valid XML Sitemap with **Google Image Sitemap** and **Google Video Sitemap** extensions covering `/`, `/intro`, and `/readme/HWI%20BROCHERS%20.pdf`. |
| [public/robots.txt](file:///c:/Users/Dell-Dxb/Desktop/hacka/public/robots.txt) | Crawler permissions explicitly allowing `Googlebot`, `Bingbot`, and Generative AI search crawlers (`OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`), plus canonical `Sitemap:` directive. |
| [public/llms.txt](file:///c:/Users/Dell-Dxb/Desktop/hacka/public/llms.txt) & [public/llms-full.txt](file:///c:/Users/Dell-Dxb/Desktop/hacka/public/llms-full.txt) | **Generative Engine Optimization (GEO)** — concise and complete Markdown knowledge bases for ChatGPT Search, Perplexity, Gemini, Claude, and Google AI Overviews. |
| [public/google-search-index.json](file:///c:/Users/Dell-Dxb/Desktop/hacka/public/google-search-index.json) | Structured keyword, geo-entity, and section index feed mapping all landing sections and URLs. |
| [public/manifest.webmanifest](file:///c:/Users/Dell-Dxb/Desktop/hacka/public/manifest.webmanifest) | PWA manifest linking official icons and `en-IN` app metadata. |
| [vercel.json](file:///c:/Users/Dell-Dxb/Desktop/hacka/vercel.json) | Updated SPA catch-all rewrite exclusion so `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `google-search-index.json`, and any Google Search Console verification file (`google*.html`) are served directly without being rewritten to `/index.html`. |

---

## 2. How to Complete Google Search Console Setup (5 Minutes)

Once your latest changes are deployed to Vercel (`https://hack-with-mumbai-40.vercel.app/`):

1. Open [Google Search Console](https://search.google.com/search-console) and click **Add property** → **URL prefix** → enter `https://hack-with-mumbai-40.vercel.app/`.
2. Choose **either**:
   - **Option A — HTML File Verification:** Download the `googleXXXXXXXXXXXX.html` file Google gives you and place it directly inside `public/` (no `vercel.json` edit needed — `vercel.json` already routes `google*.html` cleanly!). Commit & push, then click **Verify**.
   - **Option B — HTML Meta Tag Verification:** Copy the `content="..."` token from Google Search Console, uncomment `<meta name="google-site-verification" ... />` inside `index.html`, paste your token, commit & push, then click **Verify**.
3. Inside Google Search Console → **Sitemaps**, submit:
   `https://hack-with-mumbai-40.vercel.app/sitemap.xml`
4. Open **URL Inspection**, paste `https://hack-with-mumbai-40.vercel.app/`, run **Test Live URL**, and click **Request Indexing**.
5. Repeat **URL Inspection → Request Indexing** for `/readme/HWI%20BROCHERS%20.pdf` so Google indexes the brochure PDF as well.

---

## 3. Off-Page Authority Signals to Rank #1 for Target Keywords

To outrank aggregators when users search *"Hack With Mumbai 4.0"*, *"BVUDET hackathon"*, *"Navi Mumbai hackathon 2027"*, or *"Hack With India Mumbai"*:

1. **Backlink from Unstop:** Add `https://hack-with-mumbai-40.vercel.app/` inside the official Unstop hackathon description ("Official Event Website").
2. **Backlink from BVUDET College Website & HWI Portal:** Link `https://hack-with-mumbai-40.vercel.app/` from `https://hwi-murex.vercel.app/` and BVUDET's events/notices page.
3. **Social & GitHub Anchors:** Put `https://hack-with-mumbai-40.vercel.app/` in the website field of `@hwi_bvudet_nm` Instagram bio, LinkedIn company page/posts, and GitHub repository About website URL (`CodewithHammad08/hackwith_Mumbai4.0`).
4. **Google Rich Results Test:** Validate `https://hack-with-mumbai-40.vercel.app/` on [search.google.com/test/rich-results](https://search.google.com/test/rich-results) to confirm `Event`, `Organization`, `FAQPage`, and `BreadcrumbList` schemas show green checkmarks.

---

## 4. Verification Command

Run locally at any time after editing:

```bash
npm run build && npm run seo:check
```
