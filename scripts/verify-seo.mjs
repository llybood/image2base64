#!/usr/bin/env node
/**
 * SEO verification for the built site.
 *
 * Runs against the static export in ./out, not against the source. The
 * point of a separate verifier is that the deliverable should not be
 * certified by the code that produced it.
 *
 *   node scripts/verify-seo.mjs
 *   node scripts/verify-seo.mjs https://your-domain.com   # also asserts the domain
 *
 * Exits non-zero on any failure.
 */

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
const realDomain = process.argv[2] || null;

let pass = 0;
const failures = [];

function ok(cond, label, detail) {
  if (cond) {
    pass++;
    console.log(`  PASS  ${label}`);
  } else {
    failures.push(label);
    console.log(`  FAIL  ${label}${detail ? `\n          ${detail}` : ""}`);
  }
}

/* ---------- target queries, mirrored from src/lib/site.ts ----------
 *
 * Keyed by (page, language), because the two tools target two different
 * query clusters. Sharing one list between them is precisely the mistake
 * the separate pages exist to avoid: the encoder's terms would then
 * certify the decoder without ever appearing on it.
 */

const TARGETS = {
  encode: {
    zh: [
      { query: "图片转 base64", probe: "图片转 base64" },
      { query: "图片转 base64 在线", probe: "图片转 base64 在线" },
      { query: "图片 url 转 base64", probe: "图片 url 转 base64" },
      { query: "base64 编码", probe: "base64 编码" },
      { query: "图片 base64 转换", probe: "图片 base64 转换" },
    ],
    en: [
      { query: "convert image url to base64", probe: "convert image url to base64" },
      { query: "convert image to base64", probe: "convert image to base64" },
      { query: "image to base64 online", probe: "image to base64 online" },
      { query: "base64 encode", probe: "base64 encode" },
      { query: "image to base64 converter", probe: "image to base64 converter" },
    ],
    de: [
      { query: "bild zu base64", probe: "bild zu base64" },
      { query: "bild in base64 umwandeln", probe: "bild in base64 umwandeln" },
      // German compounds the noun, so the page writes "Bild-URL" while the
      // query is typed with a space. The probe is the literal on the page.
      { query: "bild url zu base64", probe: "bild-url zu base64" },
      { query: "base64 kodieren", probe: "base64 kodieren" },
      { query: "base64 konverter", probe: "base64 konverter" },
    ],
  },
  decode: {
    zh: [
      { query: "base64 转图片", probe: "base64 转图片" },
      { query: "base64 转图片 在线", probe: "base64 转图片 在线" },
      { query: "base64 解码", probe: "base64 解码" },
      { query: "base64 转 png", probe: "base64 转 png" },
      { query: "base64 转图片 工具", probe: "base64 转图片 工具" },
    ],
    en: [
      { query: "convert base64 to image", probe: "convert base64 to image" },
      { query: "base64 to image converter", probe: "base64 to image converter" },
      { query: "base64 to image online", probe: "base64 to image online" },
      { query: "decode base64 to image", probe: "decode base64 to image" },
      { query: "base64 to png", probe: "base64 to png" },
    ],
    de: [
      { query: "base64 zu bild", probe: "base64 zu bild" },
      { query: "base64 in bild umwandeln", probe: "base64 in bild umwandeln" },
      // Same compound problem as the forward page: German writes
      // "Base64-Bild-Konverter" as one hyphenated word while the query is
      // typed with spaces. `probe` is the literal on the page.
      { query: "base64 bild konverter", probe: "base64-bild-konverter" },
      { query: "base64 dekodieren", probe: "base64 dekodieren" },
      { query: "base64 zu png", probe: "base64 zu png" },
    ],
  },
};

/*
 * SERP budgets, measured in display width rather than character count.
 * A CJK glyph occupies about twice the width of a Latin one, so counting
 * characters would either wave through a bloated Chinese description or
 * reject a perfectly fine English one.
 */
const LIMITS = { title: 66, titleChars: 60, description: 200 };

/* ---------- routing, mirrored from src/lib/site.ts ----------
 *
 * Deliberately duplicated rather than imported: the verifier must not be
 * able to drift along with the code it is checking. English is the default
 * language, so it owns the site root and is what x-default must advertise.
 *
 * A URL is a (language, page) pair, not a language. The site ships two
 * tools, so "the German version" is ambiguous on its own — and a
 * language-only table cannot express it, which is exactly why the
 * assertions below are written per page rather than per language.
 *
 * If a language or a page is ever added, this block is the whole
 * contract: the checks at the bottom iterate PAGES × LANGS, so nothing
 * can end up routed but unchecked.
 *
 * The set must match src/lib/site.ts; the order need not, because every
 * assertion below is membership- or look-up based. It is kept in the same
 * order anyway so the two lists can be diffed at a glance.
 */
const LANGS = ["en", "de", "zh"];
const PAGES = ["encode", "decode"];
/** Mirrors BRAND in src/lib/site.ts. The WebApplication name is built
    from it, so the verifier has to know the literal, not import it. */
const BRAND = "Base64 Studio";
const HTML_LANG = { en: "en", zh: "zh-CN", de: "de" };
const DEFAULT_LANG = "en";

/** The page's path under each language's root. `encode` owns the root
    itself; `decode` sits one segment below it. */
const LANG_ROOT = { en: "/", zh: "/zh/", de: "/de/" };
const DECODE_SLUG = "base64-to-image/";

/**
 * The one place a URL is composed here, mirroring `pagePath` in
 * src/lib/site.ts. Every assertion below compares against this rather
 * than against a hard-coded string, so a page cannot be routed at one
 * path and checked at another.
 */
function pagePath(lang, page) {
  return page === "encode" ? LANG_ROOT[lang] : LANG_ROOT[lang] + DECODE_SLUG;
}

/** Every (page, language) URL the site ships, in a stable order. */
const ALL_PATHS = PAGES.flatMap((page) => LANGS.map((lang) => pagePath(lang, page)));

/* ---------- English-only pages, mirrored from src/lib/landings.ts ----------
 *
 * These are not translations, so they have no hreflang set and are not
 * part of PAGES × LANGS. Their targets are mirrored here for the same
 * reason the localized ones are: a verifier that imports the table it
 * checks cannot catch a page that was added to the table but never
 * written, or written with the wrong keyword.
 *
 * `kind` drives which structured-data type is required — a guide that
 * claims WebApplication would be a lie, and the check knows the
 * difference.
 */
const LANDING_SLUGS = [
  "png-to-base64",
  "jpg-to-base64",
  "svg-to-base64",
  "base64-to-png",
  "base64-decoder",
  "base64-encoder",
  "image-to-base64-javascript",
  "image-to-base64-python",
  "image-to-base64-html",
];

const LANDING_KIND = {
  "png-to-base64": "encode",
  "jpg-to-base64": "encode",
  "svg-to-base64": "encode",
  "base64-to-png": "decode",
  "base64-decoder": "text",
  "base64-encoder": "text",
  "image-to-base64-javascript": "guide",
  "image-to-base64-python": "guide",
  "image-to-base64-html": "guide",
};

const LANDING_TARGETS = {
  "png-to-base64": ["png to base64", "convert png to base64", "png to base64 converter", "png to data uri", "png base64 encoding"],
  "jpg-to-base64": ["jpg to base64", "jpeg to base64", "convert jpg to base64", "jpg to base64 converter", "jpg to data uri"],
  "svg-to-base64": ["svg to base64", "convert svg to base64", "svg to base64 converter", "svg to data uri", "base64 svg"],
  "base64-to-png": ["base64 to png", "convert base64 to png", "base64 to png converter", "decode base64 to png", "base64 png decoder"],
  "base64-decoder": ["base64 decoder", "decode base64", "base64 decode online", "base64 to text", "decode base64 string"],
  "base64-encoder": ["base64 encoder", "encode base64", "base64 encode online", "text to base64", "base64 encode string"],
  "image-to-base64-javascript": ["image to base64 javascript", "javascript image to base64", "convert image to base64 javascript", "file to base64 javascript", "canvas to base64 javascript"],
  "image-to-base64-python": ["image to base64 python", "python image to base64", "convert image to base64 python", "python base64 encode image", "pil image to base64"],
  "image-to-base64-html": ["image to base64 html", "base64 image html", "data uri image html", "img src base64", "embed image in html base64"],
};

const TOOLS_PATH = "/tools/";
const landingPath = (slug) => `/${slug}/`;

/* Every page must reach all eight tool pages and the three guides from
 * its footer, so no page depends on the hub or on a related-tools block
 * to be discoverable. Mirrors src/lib/toolLinks.ts. */
const FOOTER_TOOL_PATHS = [
  "/",
  "/base64-to-image/",
  "/png-to-base64/",
  "/jpg-to-base64/",
  "/svg-to-base64/",
  "/base64-to-png/",
  "/base64-decoder/",
  "/base64-encoder/",
];
const GUIDE_SLUGS = LANDING_SLUGS.filter((slug) => LANDING_KIND[slug] === "guide");
const FOOTER_GUIDE_PATHS = GUIDE_SLUGS.map(landingPath);
const FOOTER_LINK_PATHS = [...FOOTER_TOOL_PATHS, ...FOOTER_GUIDE_PATHS];

const CJK = /[\u2E80-\u9FFF\uFF00-\uFF60\u3000-\u303F]/;
const width = (s) => [...s].reduce((n, c) => n + (CJK.test(c) ? 2 : 1), 0);

/* ---------- helpers ---------- */

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;|&#x2019;/g, "\u2019")
    .replace(/&hellip;/g, "\u2026")
    .replace(/&mdash;/g, "\u2014")
    .replace(/&ndash;/g, "\u2013")
    // German typographic quotes, which sit the opposite way round from
    // the English pair: opening is low-9, closing is high-6.
    .replace(/&bdquo;/g, "\u201E")
    .replace(/&ldquo;/g, "\u201C")
    .replace(/&rdquo;/g, "\u201D");

const attr = (html, re) => {
  const m = re.exec(html);
  return m ? decode(m[1]) : null;
};

/** Visible text: scripts, styles and tags removed. */
function visibleText(html) {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
  ).toLowerCase();
}

const headings = (html, level) =>
  [...html.matchAll(new RegExp(`<h${level}[^>]*>([\\s\\S]*?)</h${level}>`, "gi"))]
    .map((m) => decode(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim())
    .filter(Boolean);

/**
 * hreflang → absolute URL, read from the page head's alternate links.
 * Attribute matching is case-insensitive because the HTML uses `hrefLang`
 * while the sitemap uses `hreflang`.
 */
function alternates(html) {
  const map = {};
  for (const m of html.matchAll(/<link[^>]+rel="alternate"[^>]*>/gi)) {
    const hl = /hreflang="([^"]+)"/i.exec(m[0]);
    const href = /href="([^"]+)"/i.exec(m[0]);
    if (hl && href) map[hl[1]] = decode(href[1]);
  }
  return map;
}

/**
 * Pathname of an absolute URL, normalised to a trailing slash.
 *
 * Comparing bare paths rather than full URLs is what makes the x-default
 * assertion meaningful: "/" and "/zh/" both end in a slash, so a naive
 * `endsWith("/")` would pass for either one and prove nothing.
 */
function pathOf(url) {
  try {
    const p = new URL(url).pathname;
    return p.endsWith("/") ? p : `${p}/`;
  } catch {
    return null;
  }
}

/**
 * Order-insensitive comparison of two {code: value} maps.
 *
 * Used for alternates blocks, where the keys are a set and the insertion
 * order is an implementation detail. Comparing serialised objects would
 * make a harmless reordering look like a failure.
 */
function sameMap(a, b) {
  const ka = Object.keys(a).sort();
  const kb = Object.keys(b).sort();
  if (ka.length !== kb.length) return false;
  if (!ka.every((k, i) => k === kb[i])) return false;
  return ka.every((k) => a[k] === b[k]);
}

/** The page's <footer> block. Both footer variants render the full
    site-wide nav, so the assertion is scoped here rather than to the
    whole document, where a related-tools card could mask a missing
    footer link. */
function footerHtml(html) {
  const m = /<footer[\s\S]*?<\/footer>/i.exec(html);
  return m ? m[0] : "";
}

/** All JSON-LD nodes from a document, flattening @graph and arrays. */
function ldNodes(html) {
  const nodes = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1]);
      nodes.push(...(Array.isArray(parsed) ? parsed : parsed["@graph"] || [parsed]));
    } catch {
      /* A malformed block is reported by the page-level parse check. */
    }
  }
  return nodes;
}

/** Number of cards inside the page's related-tools section, or null. */
function relatedCardCount(html) {
  const m = /<section[^>]*id="related"[^>]*>([\s\S]*?)<\/section>/i.exec(html);
  if (!m) return null;
  return [...m[1].matchAll(/<a class="mini"/g)].length;
}

/**
 * Absolute URLs the page advertises in machine-readable metadata.
 *
 * Deliberately excludes body prose. The guide legitimately shows
 * "example.com/pic.png" as a documentation sample, and the URL field
 * uses it as a placeholder — neither says anything about where the site
 * claims to live. Only canonical / alternate / og / twitter / JSON-LD
 * speak for the deployment, so only those are inspected.
 */
function metadataUrls(html) {
  const urls = [];
  for (const m of html.matchAll(/<link[^>]+href="([^"]+)"/gi)) urls.push(m[1]);
  for (const m of html.matchAll(/<meta[^>]+>/gi)) {
    const c = /content="([^"]*)"/i.exec(m[0]);
    if (c && /^https?:\/\//.test(c[1])) urls.push(c[1]);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    urls.push(m[1]);
  }
  return urls;
}

/* ---------- per-page checks ---------- */

function checkPage(lang, page, file) {
  console.log(`\n=== ${lang.toUpperCase()} / ${page}  ${file} ===`);

  if (!existsSync(file)) {
    ok(false, `${file} exists`);
    return;
  }
  const html = readFileSync(file, "utf8");
  const text = visibleText(html);
  const h1s = headings(html, 1);
  const h2s = headings(html, 2);
  const headingText = [...h1s, ...h2s].join(" \u0000 ").toLowerCase();

  /* --- target query coverage --- */
  for (const t of TARGETS[page][lang]) {
    const inBody = text.includes(t.probe);
    const inHeading = headingText.includes(t.probe);
    ok(inBody, `query in body text: "${t.query}"`);
    ok(inHeading, `query in an H1/H2: "${t.query}"`);
  }

  /* --- title / description --- */
  const title = attr(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/i);
  ok(!!title, "has <title>");
  ok(!!desc, "has meta description");
  if (title) {
    ok(
      width(title) <= LIMITS.title,
      `title width ${width(title)} <= ${LIMITS.title} for "${title}"`,
      `raw length ${title.length}`
    );
    /* The brief caps the title at 60 characters outright, not just in
       display width, so a title cannot lean on narrow glyphs to slip
       past the width check. */
    ok(
      [...title].length <= LIMITS.titleChars,
      `title ${[...title].length} characters <= ${LIMITS.titleChars} for "${title}"`
    );
  }
  if (desc) {
    ok(
      width(desc) <= LIMITS.description,
      `description width ${width(desc)} <= ${LIMITS.description}`,
      `raw length ${desc.length}`
    );
  }

  /* --- canonical + hreflang --- */
  const expectedPath = pagePath(lang, page);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/i);
  ok(!!canonical, "has canonical");
  if (canonical) {
    ok(
      pathOf(canonical) === expectedPath,
      `canonical is this page's own path (${expectedPath})`,
      `got ${canonical}`
    );
  }
  const alt = alternates(html);
  // Every shipped language, plus x-default, must be declared — on every
  // page. A language that is routed but not advertised is unreachable to
  // a crawler, which is the whole failure mode hreflang exists to avoid.
  for (const want of [...LANGS.map((l) => HTML_LANG[l]), "x-default"]) {
    ok(want in alt, `hreflang="${want}" present`);
  }
  // Each annotation must point at *this page* in its language, not at the
  // language root and not at the sibling tool. This is the assertion the
  // second page was added to break, so it is spelled out per language
  // rather than only checked as a set.
  for (const l of LANGS) {
    const code = HTML_LANG[l];
    if (code in alt) {
      ok(
        pathOf(alt[code]) === pagePath(l, page),
        `hreflang="${code}" points at this page's ${l} counterpart (${pagePath(l, page)})`,
        `got ${alt[code]}`
      );
    }
  }
  // The point of the x-default annotation is to name the default
  // language's copy of *this* page, so this asserts where it points, not
  // merely that it exists. All three languages must agree on it.
  if ("x-default" in alt) {
    ok(
      pathOf(alt["x-default"]) === pagePath(DEFAULT_LANG, page),
      `x-default points at this page in the default language (${pagePath(DEFAULT_LANG, page)})`,
      `got ${alt["x-default"]}`
    );
  }
  // The reverse page's annotations must never resolve to a language root:
  // that would tell a crawler the German decoder is the English encoder.
  // The check above already rules it out, but it would keep passing if the
  // two pages ever collapsed onto one path — and this is the specific
  // regression worth naming.
  if (page === "decode") {
    for (const l of LANGS) {
      const code = HTML_LANG[l];
      if (code in alt) {
        ok(
          pathOf(alt[code]) !== LANG_ROOT[l],
          `hreflang="${code}" on the reverse page does not point at the encoder (${LANG_ROOT[l]})`,
          `got ${alt[code]}`
        );
      }
    }
  }

  /* --- html lang --- */
  // Anchor on whitespace so `data-lang="de"` cannot be mistaken for `lang`.
  const htmlLang = attr(html, /<html[^>]*\slang="([^"]+)"/i);
  ok(
    htmlLang === HTML_LANG[lang],
    `<html lang> is ${HTML_LANG[lang]}`,
    `got ${htmlLang}`
  );

  /* --- Open Graph locale pair --- */
  const ogLocale = attr(html, /<meta property="og:locale" content="([^"]*)"/i);
  ok(/^[a-z]{2}_[A-Z]{2}$/.test(ogLocale || ""), `og:locale is well-formed`, `got ${ogLocale}`);
  // Tool pages keep the generic card; only the guides declare article.
  const ogType = attr(html, /<meta property="og:type" content="([^"]*)"/i);
  ok(ogType === "website", "og:type is website", `got ${ogType}`);

  /* --- one H1, and it carries the head term --- */
  ok(h1s.length === 1, `exactly one <h1> (found ${h1s.length})`);
  ok(h2s.length >= 5, `at least 5 <h2> sections (found ${h2s.length})`);

  /* --- social cards --- */
  for (const prop of ["og:title", "og:description", "og:url", "og:image", "og:type"]) {
    ok(html.includes(`property="${prop}"`) || html.includes(`name="${prop}"`), `${prop} present`);
  }
  ok(
    html.includes('name="twitter:card"') || html.includes('property="twitter:card"'),
    "twitter:card present"
  );
  ok(/og-cover\.png/.test(html), "og:image points at the share card");

  /* --- robots --- */
  ok(/name="robots"[^>]*content="[^"]*index/.test(html), "page is indexable");

  /* --- structured data --- */
  const jsonLdBlocks = [
    ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi),
  ].map((m) => m[1]);
  ok(jsonLdBlocks.length >= 1, "has JSON-LD block");
  let graph = null;
  if (jsonLdBlocks.length) {
    try {
      const parsed = JSON.parse(jsonLdBlocks[0]);
      graph = parsed["@graph"] || [parsed];
      ok(true, "JSON-LD parses");
    } catch (e) {
      ok(false, "JSON-LD parses", e.message);
    }
  }
  if (graph) {
    const types = graph.map((n) => n["@type"]);
    ok(types.includes("WebApplication"), "JSON-LD has WebApplication");
    ok(types.includes("FAQPage"), "JSON-LD has FAQPage");
    const faq = graph.find((n) => n["@type"] === "FAQPage");
    const n = faq?.mainEntity?.length ?? 0;
    ok(n >= 5, `FAQPage has >= 5 questions (found ${n})`);
    const app = graph.find((n) => n["@type"] === "WebApplication");
    ok(app?.offers?.price === "0", "WebApplication declares a free offer");
    ok(
      !JSON.stringify(graph).includes("aggregateRating"),
      "no fabricated aggregateRating"
    );
    // Every structured-data URL on this site's own origin must describe
    // this page, not its sibling. External references — @context and
    // anything else on another host — are out of scope by construction,
    // which is why the comparison is origin-scoped rather than a plain
    // scan for site-shaped paths: "https://schema.org" resolves to "/".
    const ownOrigin = canonical ? new URL(canonical).origin : null;
    const wanted = new Set([
      ...LANGS.map((l) => pagePath(l, page)),
      pagePath(DEFAULT_LANG, page),
    ]);
    const offending = [];
    if (ownOrigin) {
      for (const m of JSON.stringify(graph).matchAll(/https?:\/\/[^"\s,)\\]+/g)) {
        let u;
        try {
          u = new URL(m[0]);
        } catch {
          continue;
        }
        if (u.origin !== ownOrigin) continue;
        const p = pathOf(m[0]);
        if (p && ALL_PATHS.includes(p) && !wanted.has(p)) offending.push(p);
      }
    }
    ok(
      offending.length === 0,
      "JSON-LD names no other page of this site",
      offending.length ? `found: ${[...new Set(offending)].join(", ")}` : undefined
    );

    /* --- title trio, and the name that carries the brand ---
     * <title>, og:title and twitter:title are one claim rendered three
     * times, so they must be byte-identical. WebApplication.name is
     * deliberately different: it is the brand prefix plus that title.
     * The title has a 60-character budget; the structured-data name does
     * not, which is why the brand lives only here. */
    const ogTitle = attr(html, /<meta property="og:title" content="([^"]*)"/i);
    const twTitle = attr(html, /<meta name="twitter:title" content="([^"]*)"/i);
    const appNode = graph.find((n) => n["@type"] === "WebApplication");
    const trio = { "<title>": title, "og:title": ogTitle, "twitter:title": twTitle };
    const trioValues = Object.values(trio).map((v) => (v ?? "").trim());
    ok(
      trioValues.every((v) => v && v === trioValues[0]),
      "title, og:title and twitter:title are strictly identical",
      `got ${JSON.stringify(trio)}`
    );
    const wantName = `${BRAND} — ${title}`;
    ok(
      appNode?.name === wantName,
      "WebApplication.name is the brand prefix plus the page title",
      `got ${appNode?.name} want ${wantName}`
    );

    // The reverse page's head term is "base64 to image"; "Base64 to PNG"
    // belongs to /base64-to-png/, and a contiguous copy here tells a
    // crawler the two pages compete for the same query.
    if (lang === "en" && page === "decode") {
      const overlap = Object.entries({ ...trio, "WebApplication.name": appNode?.name }).filter(
        ([, v]) => /base64 to png/i.test(v ?? "")
      );
      ok(
        overlap.length === 0,
        'no title or name rendering contains "Base64 to PNG"',
        overlap.map(([k, v]) => `${k}: ${v}`).join(" | ") || undefined
      );
    }
  }

  /* --- meta keywords: decode pages leave dedicated terms alone --- */
  if (page === "decode") {
    const kw = (attr(html, /<meta name="keywords" content="([^"]*)"/i) ?? "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const dedicated =
      lang === "en"
        ? ["base64 to png", "base64 to jpg", "base64 decoder"]
        : lang === "de"
          ? ["base64 zu png", "base64 zu jpg", "decoder"]
          : ["base64 转 png", "base64 转 jpg", "解码器"];
    const leaks = kw.filter((k) => dedicated.some((d) => k.includes(d)));
    ok(
      leaks.length === 0,
      `keywords leave format/decoder terms to their dedicated pages (${lang})`,
      leaks.join(", ") || undefined
    );
    if (lang === "en") {
      ok(kw.includes("data uri to image"), "keywords keep the decoder's own terms");
    }
  }

  /* --- footer: every tool page and guide is one hop away --- */
  const foot = footerHtml(html);
  ok(!!foot, "has a <footer> block");
  for (const href of FOOTER_LINK_PATHS) {
    ok(foot.includes(`href="${href}"`), `footer links to ${href}`);
  }

  /* --- related cards: six per block, as the registry declares --- */
  const relatedCount = relatedCardCount(html);
  if (relatedCount !== null) {
    ok(
      relatedCount >= 6,
      `related-tools block has at least 6 cards (found ${relatedCount})`
    );
  }

  /* --- tool card titles are UI labels, not headings --- */
  ok(
    !/<h2[^>]*class="[^"]*card__title/i.test(html),
    "no tool-card title is rendered as an H2"
  );

  /* --- cross-language links, reachable without JS --- */
  // Every other language *of this page* — not just one, and not the
  // language root. With three languages a page that links to only its
  // siblings' roots still looks fine to a naive check while sending the
  // visitor into the other tool.
  for (const l of LANGS.filter((x) => x !== lang)) {
    const href = `href="${pagePath(l, page)}"`;
    ok(html.includes(href), `links to the ${l} copy of this page (${href})`);
  }
  ok(/aria-current="true"/.test(html), "current language marked with aria-current");

  /* --- the tool hub is one click away from every page --- */
  ok(html.includes(`href="${TOOLS_PATH}"`), "links to the tool hub");

  /* --- the domain the page claims to live at --- */
  if (realDomain) {
    const urls = metadataUrls(html);
    const stale = urls.filter((u) => u.includes("example.com"));
    ok(
      stale.length === 0,
      "no placeholder domain left in canonical / og / hreflang / JSON-LD",
      stale.length ? `found in: ${stale.join(" | ").slice(0, 220)}` : undefined
    );
    ok(
      urls.some((u) => u.startsWith(realDomain)),
      `metadata advertises the real domain (${realDomain})`
    );
  }
}

/* ---------- English-only page checks ---------- */

function checkLanding(slug) {
  const file = join(OUT, slug, "index.html");
  console.log(`\n=== LANDING / ${slug}  ${file} ===`);

  if (!existsSync(file)) {
    ok(false, `${file} exists`);
    return;
  }
  const html = readFileSync(file, "utf8");
  const text = visibleText(html);
  const h1s = headings(html, 1);
  const h2s = headings(html, 2);
  const headingText = [...h1s, ...h2s].join(" \u0000 ").toLowerCase();

  /* --- target query coverage, same rule as the localized pages --- */
  for (const q of LANDING_TARGETS[slug]) {
    ok(text.includes(q), `query in body text: "${q}"`);
    ok(headingText.includes(q), `query in an H1/H2: "${q}"`);
  }

  /* --- title / description --- */
  const title = attr(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/i);
  ok(!!title, "has <title>");
  ok(!!desc, "has meta description");
  if (title) {
    ok(
      width(title) <= LIMITS.title,
      `title width ${width(title)} <= ${LIMITS.title} for "${title}"`,
      `raw length ${title.length}`
    );
    /* The brief caps the title at 60 characters outright, not just in
       display width, so a title cannot lean on narrow glyphs to slip
       past the width check. */
    ok(
      [...title].length <= LIMITS.titleChars,
      `title ${[...title].length} characters <= ${LIMITS.titleChars} for "${title}"`
    );
  }
  if (desc) {
    ok(
      width(desc) <= LIMITS.description,
      `description width ${width(desc)} <= ${LIMITS.description}`,
      `raw length ${desc.length}`
    );
  }

  /* --- canonical, and the deliberate absence of hreflang --- */
  const expected = landingPath(slug);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/i);
  ok(!!canonical, "has canonical");
  if (canonical) {
    ok(pathOf(canonical) === expected, `canonical is this page's own path (${expected})`, `got ${canonical}`);
  }
  ok(
    Object.keys(alternates(html)).length === 0,
    "declares no hreflang set (this page exists in English only)"
  );

  /* --- social card type follows the page kind --- */
  const ogType = attr(html, /<meta property="og:type" content="([^"]*)"/i);
  const wantType = LANDING_KIND[slug] === "guide" ? "article" : "website";
  ok(ogType === wantType, `og:type is ${wantType}`, `got ${ogType}`);

  /* --- html lang --- */
  const htmlLang = attr(html, /<html[^>]*\slang="([^"]+)"/i);
  ok(htmlLang === "en", "<html lang> is en", `got ${htmlLang}`);

  /* --- structure --- */
  ok(h1s.length === 1, `exactly one <h1> (found ${h1s.length})`);
  ok(h2s.length >= 5, `at least 5 <h2> sections (found ${h2s.length})`);

  /* --- social cards --- */
  for (const prop of ["og:title", "og:description", "og:url", "og:image", "og:type"]) {
    ok(html.includes(`property="${prop}"`) || html.includes(`name="${prop}"`), `${prop} present`);
  }
  ok(
    html.includes('name="twitter:card"') || html.includes('property="twitter:card"'),
    "twitter:card present"
  );
  ok(/og-cover\.png/.test(html), "og:image points at the share card");

  /* --- robots --- */
  ok(/name="robots"[^>]*content="[^"]*index/.test(html), "page is indexable");

  /* --- internal links: a hub of followable pages, not orphans --- */
  ok(html.includes(`href="${TOOLS_PATH}"`), "links back to the tool hub");
  const landingLinks = new Set(
    [...html.matchAll(/href="(\/[a-z0-9-]+\/)"/gi)]
      .map((m) => m[1])
      .filter((href) => LANDING_SLUGS.includes(href.slice(1, -1)) && href !== expected)
  );
  ok(
    landingLinks.size >= 3,
    `links to at least 3 sibling tools (found ${landingLinks.size})`,
    `found: ${[...landingLinks].join(", ")}`
  );

  /* --- footer: every tool page and guide is one hop away --- */
  const foot = footerHtml(html);
  ok(!!foot, "has a <footer> block");
  for (const href of FOOTER_LINK_PATHS) {
    ok(foot.includes(`href="${href}"`), `footer links to ${href}`);
  }

  /* --- related cards: six per block on every landing page --- */
  const relatedCount = relatedCardCount(html);
  ok(relatedCount !== null, 'has a "Related base64 tools" block');
  if (relatedCount !== null) {
    ok(
      relatedCount >= 6,
      `related-tools block has at least 6 cards (found ${relatedCount})`
    );
  }

  /* --- tool card titles are UI labels, not headings --- */
  ok(
    !/<h2[^>]*class="[^"]*card__title/i.test(html),
    "no tool-card title is rendered as an H2"
  );

  /* --- structured data --- */
  const jsonLdBlocks = [
    ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi),
  ].map((m) => m[1]);
  ok(jsonLdBlocks.length >= 1, "has JSON-LD block");
  let graph = null;
  if (jsonLdBlocks.length) {
    try {
      const parsed = JSON.parse(jsonLdBlocks[0]);
      graph = parsed["@graph"] || [parsed];
      ok(true, "JSON-LD parses");
    } catch (e) {
      ok(false, "JSON-LD parses", e.message);
    }
  }
  if (graph) {
    const types = graph.map((n) => n["@type"]);
    const wanted = LANDING_KIND[slug] === "guide" ? "TechArticle" : "WebApplication";
    ok(types.includes(wanted), `JSON-LD main entity is ${wanted}`);
    ok(types.includes("FAQPage"), "JSON-LD has FAQPage");
    const faq = graph.find((n) => n["@type"] === "FAQPage");
    const n = faq?.mainEntity?.length ?? 0;
    ok(n >= 5, `FAQPage has >= 5 questions (found ${n})`);
    if (wanted === "WebApplication") {
      const app = graph.find((n) => n["@type"] === "WebApplication");
      ok(app?.offers?.price === "0", "WebApplication declares a free offer");
    }
    if (wanted === "TechArticle") {
      const art = graph.find((n) => n["@type"] === "TechArticle");
      // A bylined article credits a person; the brand is the publisher.
      ok(
        art?.author?.["@type"] === "Person",
        "TechArticle author is a Person",
        `got ${art?.author?.["@type"]}`
      );
      const authorName = art?.author?.name;
      ok(
        typeof authorName === "string" && authorName.trim().length > 1,
        "TechArticle author has a name"
      );
      // A Person who is actually the brand is the mismatch this check
      // exists for: the type would say person while the name says org.
      ok(authorName !== BRAND, "TechArticle author is not the brand name");
      const authorLinks = [
        art?.author?.url,
        ...(Array.isArray(art?.author?.sameAs) ? art.author.sameAs : []),
      ].filter(Boolean);
      ok(
        authorLinks.some((u) => String(u).includes("github.com/llybood")),
        "TechArticle author is backed by the GitHub profile"
      );
      ok(
        typeof authorName === "string" && text.includes(`by ${authorName.toLowerCase()}`),
        "visible byline names the structured-data author",
        `looking for "By ${authorName}"`
      );
      ok(
        typeof art?.datePublished === "string" && art.datePublished.includes("2026-"),
        "TechArticle declares a publication date",
        `got ${art?.datePublished}`
      );
      ok(
        art?.datePublished === art?.dateModified,
        "guide datePublished and dateModified agree (the copy shipped once)",
        `published ${art?.datePublished}, modified ${art?.dateModified}`
      );
    }
    ok(!JSON.stringify(graph).includes("aggregateRating"), "no fabricated aggregateRating");
  }

  /* --- the domain the page claims to live at --- */
  if (realDomain) {
    const urls = metadataUrls(html);
    const stale = urls.filter((u) => u.includes("example.com"));
    ok(
      stale.length === 0,
      "no placeholder domain left in canonical / og / hreflang / JSON-LD",
      stale.length ? `found in: ${stale.join(" | ").slice(0, 220)}` : undefined
    );
    ok(
      urls.some((u) => u.startsWith(realDomain)),
      `metadata advertises the real domain (${realDomain})`
    );
  }
}

function checkToolsHub() {
  const file = join(OUT, "tools", "index.html");
  console.log(`\n=== HUB  ${file} ===`);

  if (!existsSync(file)) {
    ok(false, `${file} exists`);
    return;
  }
  const html = readFileSync(file, "utf8");
  const h1s = headings(html, 1);
  const h2s = headings(html, 2);

  const title = attr(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/i);
  ok(!!title, "has <title>");
  ok(!!desc, "has meta description");
  if (title) {
    ok(width(title) <= LIMITS.title, `title width ${width(title)} <= ${LIMITS.title}`, `raw length ${title.length}`);
  }
  if (desc) {
    ok(
      width(desc) <= LIMITS.description,
      `description width ${width(desc)} <= ${LIMITS.description}`,
      `raw length ${desc.length}`
    );
  }

  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/i);
  ok(!!canonical && pathOf(canonical) === TOOLS_PATH, `canonical is ${TOOLS_PATH}`, `got ${canonical}`);
  ok(Object.keys(alternates(html)).length === 0, "declares no hreflang set");

  const htmlLang = attr(html, /<html[^>]*\slang="([^"]+)"/i);
  ok(htmlLang === "en", "<html lang> is en", `got ${htmlLang}`);

  ok(h1s.length === 1, `exactly one <h1> (found ${h1s.length})`);
  ok(h2s.length >= 5, `at least 5 <h2> sections (found ${h2s.length})`);
  ok(/name="robots"[^>]*content="[^"]*index/.test(html), "page is indexable");

  for (const slug of LANDING_SLUGS) {
    ok(html.includes(`href="${landingPath(slug)}"`), `links to /${slug}/`);
  }

  /* --- footer: every tool page and guide is one hop away --- */
  const foot = footerHtml(html);
  ok(!!foot, "has a <footer> block");
  for (const href of FOOTER_LINK_PATHS) {
    ok(foot.includes(`href="${href}"`), `footer links to ${href}`);
  }

  const jsonLdBlocks = [
    ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi),
  ].map((m) => m[1]);
  ok(jsonLdBlocks.length >= 1, "has JSON-LD block");
  if (jsonLdBlocks.length) {
    try {
      const parsed = JSON.parse(jsonLdBlocks[0]);
      const nodes = Array.isArray(parsed) ? parsed : parsed["@graph"] || [parsed];
      ok(true, "JSON-LD parses");
      ok(nodes.some((n) => n["@type"] === "ItemList"), "JSON-LD has ItemList");
      ok(!JSON.stringify(nodes).includes("aggregateRating"), "no fabricated aggregateRating");
    } catch (e) {
      ok(false, "JSON-LD parses", e.message);
    }
  }
}

/* ---------- site-level checks ---------- */

function checkSiteFiles() {
  console.log(`\n=== SITE FILES ===`);
  const robots = join(OUT, "robots.txt");
  const sitemap = join(OUT, "sitemap.xml");
  ok(existsSync(robots), "out/robots.txt generated");
  ok(existsSync(sitemap), "out/sitemap.xml generated");
  ok(existsSync(join(OUT, "favicon.svg")), "favicon.svg shipped");
  ok(existsSync(join(OUT, "og-cover.png")), "og-cover.png shipped");
  ok(existsSync(join(OUT, "apple-touch-icon.png")), "apple-touch-icon.png shipped");

  /* --- lastmod has one source: the per-page config ---
   * Asserted on the source as well as the output, because the failure
   * this guards against (a build clock) is invisible in a single run:
   * two builds on one day produce identical dates either way. */
  const sitemapSource = join("src", "app", "sitemap.ts");
  if (existsSync(sitemapSource)) {
    const src = readFileSync(sitemapSource, "utf8");
    ok(!/new Date\s*\(/.test(src), "sitemap never reads the build clock");
    ok(/MODIFIED/.test(src), "sitemap lastmod reads the per-page MODIFIED map");
  }

  if (existsSync(sitemap)) {
    const xml = readFileSync(sitemap, "utf8");
    // Every language must be annotated in the sitemap too, not just
    // listed — hreflang lives in two independent places by design.
    for (const l of LANGS) {
      ok(
        xml.includes(`hreflang="${HTML_LANG[l]}"`),
        `sitemap carries the ${HTML_LANG[l]} hreflang`
      );
    }

    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1]));
    // One URL per (page, language) pair, plus the English-only hub and
    // landings. Asserting the count against the routing tables rather
    // than a literal means adding a page cannot leave the sitemap
    // silently short.
    const expectedUrls = ALL_PATHS.length + LANDING_SLUGS.length + 1;
    ok(
      locs.length === expectedUrls,
      `sitemap lists exactly ${expectedUrls} URLs (found ${locs.length})`
    );
    for (const p of ALL_PATHS) {
      ok(locs.includes(p), `sitemap lists ${p}`);
    }
    for (const slug of LANDING_SLUGS) {
      ok(locs.includes(landingPath(slug)), `sitemap lists ${landingPath(slug)}`);
    }
    ok(locs.includes(TOOLS_PATH), `sitemap lists ${TOOLS_PATH}`);
    // No duplicate <loc>: two entries for one URL is a sitemap error, and
    // an easy one to introduce when the list is generated.
    ok(new Set(locs).size === locs.length, "sitemap lists no URL twice");

    /*
     * Per-entry alternates.
     *
     * This is the assertion the second page exists to make meaningful. A
     * sitemap that lists six URLs but gives every one of them the same
     * alternates block is worse than one that omits alternates entirely:
     * it actively tells a crawler that the decoder and the encoder are
     * translations of each other. So each block is checked against its own
     * page, read back out of its own <loc> rather than assumed.
     */
    const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
    ok(
      blocks.length === expectedUrls,
      `sitemap has one <url> block per URL (found ${blocks.length})`
    );

    let decodeBlocks = 0;
    for (const b of blocks) {
      const loc = pathOf(/<loc>([^<]+)<\/loc>/.exec(b)?.[1] ?? "");
      const page = loc && loc.includes(DECODE_SLUG) ? "decode" : "encode";
      const lang = LANGS.find((l) => pagePath(l, page) === loc);
      if (lang) {
        if (page === "decode") decodeBlocks++;
        const want = {};
        for (const l of LANGS) want[HTML_LANG[l]] = pagePath(l, page);
        want["x-default"] = pagePath(DEFAULT_LANG, page);

        const got = {};
        for (const m of b.matchAll(/hreflang="([^"]+)"\s+href="([^"]+)"/g)) {
          got[m[1]] = pathOf(m[2]);
        }
        ok(
          sameMap(got, want),
          `sitemap block ${loc} pairs with its own page in every language`,
          `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`
        );
      }
    }
    ok(
      decodeBlocks === LANGS.length,
      `every reverse page has its own sitemap block (found ${decodeBlocks})`
    );

    const xd = /hreflang="x-default"\s+href="([^"]+)"/i.exec(xml);
    ok(!!xd, "sitemap carries an x-default annotation");
    if (xd) {
      ok(
        pathOf(xd[1]) === pagePath(DEFAULT_LANG, "encode"),
        `sitemap x-default points at the default language (${pagePath(DEFAULT_LANG, "encode")})`,
        `got ${xd[1]}`
      );
    }

    /*
     * Per-entry lastmod.
     *
     * A build stamp gives every URL the same date, which teaches a
     * crawler to ignore lastmod altogether. Each entry must carry the
     * page's own date, and that date must be the one its structured
     * data publishes — two places writing one fact is the only way the
     * two can be checked against each other.
     */
    const lastmodByPath = new Map();
    for (const b of blocks) {
      const loc = pathOf(/<loc>([^<]+)<\/loc>/.exec(b)?.[1] ?? "");
      const lm = /<lastmod>([^<]+)<\/lastmod>/.exec(b)?.[1];
      if (loc) lastmodByPath.set(loc, lm);
    }
    const dates = [...lastmodByPath.values()].filter(Boolean);
    ok(
      new Set(dates).size >= 2,
      `sitemap has at least two distinct lastmod values (found ${new Set(dates).size})`
    );
    ok(
      dates.every((d) => /^\d{4}-\d{2}-\d{2}/.test(d)),
      "every sitemap entry carries a lastmod date"
    );

    const fileForPath = (p) => join(OUT, ...p.split("/").filter(Boolean), "index.html");
    let matched = 0;
    for (const [p, lm] of lastmodByPath) {
      const f = fileForPath(p);
      if (!lm || !existsSync(f)) continue;
      const node = ldNodes(readFileSync(f, "utf8")).find((n) =>
        ["WebApplication", "TechArticle", "ItemList"].includes(n["@type"])
      );
      if (!node?.dateModified) continue;
      matched++;
      ok(
        node.dateModified === lm,
        `lastmod for ${p} matches its JSON-LD dateModified (${lm})`,
        `JSON-LD has ${node.dateModified}`
      );
    }
    ok(
      matched === lastmodByPath.size,
      `every sitemap entry's lastmod is backed by page data (${matched}/${lastmodByPath.size})`
    );

    // The guides shipped on 9 December; their copy has not changed since.
    for (const slug of GUIDE_SLUGS) {
      const p = landingPath(slug);
      ok(
        lastmodByPath.get(p) === "2026-12-09",
        `guide ${p} lastmod is its publication date (2026-12-09)`,
        `got ${lastmodByPath.get(p)}`
      );
    }
  }
  if (existsSync(robots)) {
    const txt = readFileSync(robots, "utf8");
    ok(/Sitemap:/i.test(txt), "robots.txt points at the sitemap");
    // Host: was a Yandex-only hint; with the directive gone the file
    // contains nothing a crawler can interpret two ways.
    ok(!/^\s*Host:/im.test(txt), "robots.txt has no Host: directive");
    const unknown = txt
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((line) => !/^(User-Agent|Allow|Disallow|Sitemap):/i.test(line));
    ok(
      unknown.length === 0,
      "robots.txt contains only User-Agent / Allow / Disallow / Sitemap",
      unknown.join(" | ") || undefined
    );
  }
}

/* ---------- run ---------- */

console.log("Base64 Studio — SEO verification");
if (realDomain) console.log(`domain under test: ${realDomain}`);
else console.log("(pass a domain as argv[2] to also assert the placeholder is gone)");

/** out/index.html for "/", out/zh/base64-to-image/index.html, and so on. */
const pageFile = (lang, page) =>
  join(OUT, ...pagePath(lang, page).split("/").filter(Boolean), "index.html");

// Driven by PAGES × LANGS, so nothing can end up routed but unchecked.
// The outer loop is over pages so that one page's languages are reported
// together — easier to diff against the source when something breaks.
let checked = 0;
for (const page of PAGES) {
  for (const lang of LANGS) {
    checkPage(lang, page, pageFile(lang, page));
    checked++;
  }
}
ok(
  checked === PAGES.length * LANGS.length,
  `every page × language combination was checked (${checked})`
);

// Driven by LANDING_SLUGS, so a landing page cannot be added to the
// registry and shipped without being checked.
for (const slug of LANDING_SLUGS) checkLanding(slug);
checkToolsHub();

checkSiteFiles();

console.log(`\n${"-".repeat(52)}`);
if (failures.length) {
  console.log(`${pass} passed, ${failures.length} FAILED:`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
console.log(`All ${pass} checks passed.`);
