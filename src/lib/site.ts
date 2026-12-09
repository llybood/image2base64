import type { Metadata } from "next";

/* ============================================================
   Site-wide SEO configuration.

   Changing the domain is a one-line change: set SITE_URL in the
   environment (e.g. `.env.production`) and rebuild. No file in the
   tree hard-codes a hostname, so the language paths can never drift
   apart in the URLs they advertise.
   ============================================================ */

export const SITE_URL = (
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://example.com"
).replace(/\/+$/, "");

export const IS_PLACEHOLDER_DOMAIN = SITE_URL === "https://example.com";

export const BRAND = "Base64 Studio";

export const abs = (path: string) => `${SITE_URL}${path}`;

export type Lang = "zh" | "en" | "de";

/* ============================================================
   Routing: languages × pages.

   The site ships two tools in three languages, so a URL is a pair
   rather than a single value:

     (lang, page)  →  path

   The forward tool (image → base64) owns each language's root path
   because it is the older, better-established page. The reverse tool
   sits one segment below its language root:

     en   /                       /base64-to-image/
     de   /de/                    /de/base64-to-image/
     zh   /zh/                    /zh/base64-to-image/

   Three things must agree. Only the first is declared here; the other
   two are a filesystem fact and an intentional mirror, so neither can
   be derived from a value:

     1. LANGS / PAGES below — the two single lists (languages, pages).
        Every hreflang set, the sitemap, both switchers and the page
        head are generated from them.
     2. src/app/(en|de|zh)/ — the default language's pages sit directly
        in its route group; every other language is nested one directory
        deeper, named after its code.
     3. scripts/verify-seo.mjs — holds a deliberate copy of the routing
        table, so that the deliverable is not certified by the code that
        produced it. `npm run verify` asserts x-default follows
        DEFAULT_LANG and that each page's hreflang points at its own
        counterpart on the *same* page — the one pairing that a
        language-level map gets silently wrong.
   ============================================================ */

export const DEFAULT_LANG: Lang = "en";

/** The English-only tool hub. It sits outside the (language × page)
    model: the format pages and tutorials it lists ship in English only,
    so there is no hreflang set to declare for them. */
export const TOOLS_PATH = "/tools/";

/** Every language the site ships, default first. Order drives the
    language switcher, the hreflang set and the sitemap listing, so
    ordering only ever has to be corrected in this one place.

    Current order is en → de → zh: the default language leads, then the
    two secondary ones. Reordering is safe without touching anything
    else — hreflang sets and sitemap entries carry no ordering semantics,
    and `LANG_NAMES` below is keyed by code, not by position. */
export const LANGS: Lang[] = ["en", "de", "zh"];

/** Language names, each written in its own language.
    A language is the one label on a page that must NOT be translated:
    someone looking for German looks for "Deutsch", not for whatever the
    current page happens to call it. Shared by the header menu and the
    footer list so the two can never disagree. */
export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  zh: "中文",
  de: "Deutsch",
};

/* ------------------------------------------------------------
   Pages
   ------------------------------------------------------------ */

/** The two tools. `encode` = image → base64, `decode` = base64 → image. */
export type Page = "encode" | "decode";

/** Both tools, in the order the page switcher renders them. */
export const PAGES: Page[] = ["encode", "decode"];

/** Each language's root path. This is the `encode` page, and the parent
    directory of the `decode` page. */
export const LANG_ROOT: Record<Lang, string> = { en: "/", zh: "/zh/", de: "/de/" };

/** The single segment that distinguishes the reverse tool.
 *
 *  Deliberately identical in all three languages: `base64 to image` is
 *  searched in English even by non-English speakers, and a uniform slug
 *  keeps Chinese URLs free of percent-encoded characters. Changing it is
 *  this one line plus three directory renames. */
const DECODE_SLUG = "base64-to-image/";

/**
 * The path for one (language, page) pair — the only place a URL is
 * composed. Keeping it in one function is what stops a page from being
 * routed at one path and advertised at another.
 *
 * Note there is deliberately no `PATHS` map any more: a
 * language-keyed lookup cannot express "the same page in another
 * language", and every call site that silently resolved to the language
 * root would have been the exact bug this refactor exists to prevent.
 * Callers must now name the page they mean.
 */
export function pagePath(lang: Lang, page: Page): string {
  const root = LANG_ROOT[lang];
  return page === "encode" ? root : `${root}${DECODE_SLUG}`;
}

export const HTML_LANG: Record<Lang, string> = { zh: "zh-CN", en: "en", de: "de" };
export const OG_LOCALE: Record<Lang, string> = { zh: "zh_CN", en: "en_US", de: "de_DE" };

/** The other shipped languages, for switchers and OG alternateLocale. */
export function otherLangs(lang: Lang): Lang[] {
  return LANGS.filter((l) => l !== lang);
}

/**
 * hreflang code → path for one page, across every shipped language.
 *
 * Takes a page rather than only a language list, because the annotations
 * must pair *equivalent* pages: the reverse page's English counterpart is
 * "/base64-to-image/", never "/". A language-only map would tell a
 * crawler that the English version of the decoder is the encoder — the
 * classic multilingual pairing bug, and the reason this takes a page.
 *
 * Pass `withXDefault` when the caller needs the full annotation set, as
 * both the page head and the sitemap do.
 */
export function hreflangMap(page: Page, withXDefault = false): Record<string, string> {
  const map: Record<string, string> = Object.fromEntries(
    LANGS.map((l) => [HTML_LANG[l], pagePath(l, page)])
  );
  if (withXDefault) map["x-default"] = pagePath(DEFAULT_LANG, page);
  return map;
}

/**
 * hreflang set plus x-default for one page, made absolute. Used by the
 * sitemap, where every URL in an alternates block must be a full URL.
 */
export function absoluteHreflangMap(page: Page): Record<string, string> {
  return Object.fromEntries(
    Object.entries(hreflangMap(page, true)).map(([code, path]) => [code, abs(path)])
  );
}

/* ============================================================
   Target search queries.

   These are the five related queries this site is built to answer.
   They are not a `<meta keywords>` dump: each one maps to a real
   section of prose or a real FAQ entry, because the section is what
   actually ranks — the tag is not.

   `probe` is what the verification script looks for in the rendered
   HTML, so the claims below stay checkable rather than aspirational.
   ============================================================ */

export type TargetQuery = {
  /** The query as a user types it. */
  query: string;
  /** Lower-cased substring the verifier must find in the built page. */
  probe: string;
  /** Where it is carried on the page. */
  carriedBy: string;
};

export const TARGET_QUERIES_EN: TargetQuery[] = [
  {
    query: "convert image url to base64",
    probe: "convert image url to base64",
    carriedBy: 'H2 "Convert image URL to base64" + visible field label + FAQ',
  },
  {
    query: "convert image to base64",
    probe: "convert image to base64",
    carriedBy: 'Meta description + H2 "Convert image to base64 in three ways" + FAQ',
  },
  {
    query: "image to base64 online",
    probe: "image to base64 online",
    carriedBy: 'Meta description + H2 "Image to base64 online, with nothing uploaded"',
  },
  {
    query: "base64 encode",
    probe: "base64 encode",
    carriedBy: 'H2 "What base64 encode actually does to a file" + FAQ + spec tables',
  },
  {
    query: "image to base64 converter",
    probe: "image to base64 converter",
    carriedBy: "<title> + H1 + meta description + FAQ",
  },
];

export const TARGET_QUERIES_ZH: TargetQuery[] = [
  {
    query: "图片转 base64",
    probe: "图片转 base64",
    carriedBy: "标题 + H1 + 正文",
  },
  {
    query: "图片转 base64 在线",
    probe: "图片转 base64 在线",
    carriedBy: "H1 + H2 + 描述",
  },
  {
    query: "图片 url 转 base64",
    probe: "图片 url 转 base64",
    carriedBy: "H2 + 输入框可见标签 + FAQ",
  },
  {
    query: "base64 编码",
    probe: "base64 编码",
    carriedBy: "H2 + 正文 + FAQ + 描述",
  },
  {
    query: "图片 base64 转换",
    probe: "图片 base64 转换",
    carriedBy: "H2 + 正文",
  },
];

export const TARGET_QUERIES_DE: TargetQuery[] = [
  {
    query: "bild zu base64",
    probe: "bild zu base64",
    carriedBy: 'H2 „Bild zu Base64 konvertieren: drei Wege" + H1 + Beschreibung',
  },
  {
    query: "bild in base64 umwandeln",
    probe: "bild in base64 umwandeln",
    carriedBy: 'H2 „Bild in Base64 umwandeln online – ohne Upload" + Beschreibung',
  },
  {
    /* German compounds the noun, so the page writes "Bild-URL" while the
       query is typed with a space. The probe is the literal substring on
       the page; search engines treat the two as the same term. */
    query: "bild url zu base64",
    probe: "bild-url zu base64",
    carriedBy: 'H2 „Bild-URL zu Base64 umwandeln" + Feldlabel + FAQ',
  },
  {
    query: "base64 kodieren",
    probe: "base64 kodieren",
    carriedBy: 'H2 „Base64 kodieren: was dabei mit der Datei passiert" + FAQ + Spezifikationstabelle',
  },
  {
    query: "base64 konverter",
    probe: "base64 konverter",
    carriedBy: "<title> + H1 + Beschreibung + FAQ",
  },
];

/* ------------------------------------------------------------
   Target queries for the reverse tool (base64 → image).

   A separate set, not an extension: the two directions are searched as
   two distinct clusters, which is the whole reason the reverse tool gets
   its own page instead of a tab on the existing one. Two of these come
   straight from the Trends data that motivated the page — "convert
   base64 to image" (the fastest riser) and "base64 to image converter"
   (the top query) — and the rest are the natural variants around them.
   ------------------------------------------------------------ */

export const TARGET_QUERIES_EN_DECODE: TargetQuery[] = [
  {
    query: "convert base64 to image",
    probe: "convert base64 to image",
    carriedBy: "<title> + H1 + FAQ",
  },
  {
    query: "base64 to image converter",
    probe: "base64 to image converter",
    carriedBy: "<title> + H1 + meta description + FAQ",
  },
  {
    query: "base64 to image online",
    probe: "base64 to image online",
    carriedBy: 'Meta description + H2 "Base64 to image online, nothing uploaded"',
  },
  {
    query: "decode base64 to image",
    probe: "decode base64 to image",
    carriedBy: 'H2 "Decode base64 to image and get the bytes back" + FAQ',
  },
  {
    query: "base64 to png",
    probe: "base64 to png",
    carriedBy: 'H2 "Base64 to PNG, JPG, WebP or SVG" + format table',
  },
];

export const TARGET_QUERIES_ZH_DECODE: TargetQuery[] = [
  {
    query: "base64 转图片",
    probe: "base64 转图片",
    carriedBy: "标题 + H1 + 正文",
  },
  {
    query: "base64 转图片 在线",
    probe: "base64 转图片 在线",
    carriedBy: "H1 + H2 + 描述",
  },
  {
    query: "base64 解码",
    probe: "base64 解码",
    carriedBy: "H2 + 正文 + FAQ + 描述",
  },
  {
    query: "base64 转 png",
    probe: "base64 转 png",
    carriedBy: "H2 + 格式对照表",
  },
  {
    query: "base64 转图片 工具",
    probe: "base64 转图片 工具",
    carriedBy: "正文 + FAQ",
  },
];

export const TARGET_QUERIES_DE_DECODE: TargetQuery[] = [
  {
    query: "base64 zu bild",
    probe: "base64 zu bild",
    carriedBy: "Titel + H1 + Beschreibung",
  },
  {
    query: "base64 in bild umwandeln",
    probe: "base64 in bild umwandeln",
    carriedBy: 'H2 „Base64 in Bild umwandeln online – ohne Upload" + FAQ',
  },
  {
    /* Same compound problem as the forward page: German writes
       "Base64-Bild-Konverter" as one hyphenated word while the query is
       typed with spaces. `probe` is the literal on the page. */
    query: "base64 bild konverter",
    probe: "base64-bild-konverter",
    carriedBy: "Titel + H1 + FAQ",
  },
  {
    query: "base64 dekodieren",
    probe: "base64 dekodieren",
    carriedBy: 'H2 „Base64 dekodieren: was aus dem String wird" + FAQ',
  },
  {
    query: "base64 zu png",
    probe: "base64 zu png",
    carriedBy: 'H2 „Base64 zu PNG, JPG, WebP oder SVG" + Formattabelle',
  },
];

/* ============================================================
   Metadata
   ============================================================ */

/** Target queries by (page, language) — the shape every consumer wants. */
export const TARGET_QUERIES: Record<Page, Record<Lang, TargetQuery[]>> = {
  encode: { en: TARGET_QUERIES_EN, zh: TARGET_QUERIES_ZH, de: TARGET_QUERIES_DE },
  decode: {
    en: TARGET_QUERIES_EN_DECODE,
    zh: TARGET_QUERIES_ZH_DECODE,
    de: TARGET_QUERIES_DE_DECODE,
  },
};


/** <title> per (page, language). Budget: 66 display columns, with CJK
    glyphs counted double — the verifier measures it that way. */
export const TITLES: Record<Page, Record<Lang, string>> = {
  encode: {
    zh: "图片转 Base64 在线 - PNG、JPG、WebP、SVG 免费，不上传",
    /* The second half names the formats people actually search for
       ("png to base64", "jpg to base64", "svg to base64") instead of
       "convert image URL to base64", which is a 20-a-month query. The
       primary head term stays first, and the whole title stays inside
       the 60-character budget the brief sets. */
    en: "Image to Base64 – PNG, JPG, WebP, SVG (Free, No Upload)",
    de: "Bild zu Base64 – PNG, JPG, WebP, SVG gratis, ohne Upload",
  },
  decode: {
    zh: "Base64 转图片在线工具 - Base64 解码还原 PNG/JPG 图片",
    /* "Base64 to PNG" belongs to /base64-to-png/, the format page. The
       main decoder keeps the head term ("base64 to image") and names the
       formats it also handles, so the two pages do not compete for one
       query. */
    en: "Base64 to Image Converter - Decode JPG, WebP or SVG Online",
    de: "Base64 zu Bild Konverter - Base64 dekodieren zu PNG",
  },
};

/* Kept short enough not to be truncated in the SERP. Several of each
   page's five target queries are carried elsewhere on purpose — by an H2,
   a field label or the FAQ — because cramming all five in here would read
   as stuffing and still get cut off. */
export const DESCRIPTIONS: Record<Page, Record<Lang, string>> = {
  encode: {
    zh: "免费在线图片转 Base64 工具：本地图片、粘贴或图片 URL 转 Base64，支持 PNG、JPG、WebP、SVG，输出 Data URI 与纯 Base64，全程浏览器本地处理，不上传。",
    en: "Free image to base64 converter: drop a file, paste an image or link a remote picture, and copy PNG, JPG, WebP or SVG as a data URI or raw base64. Nothing is uploaded.",
    de: "Kostenloser Bild-zu-Base64-Konverter: Bild als Datei, per Einfügen oder über eine Bild-URL umwandeln – PNG, JPG, WebP oder SVG als Data URI oder reiner Base64-String, ohne Upload.",
  },
  decode: {
    zh: "免费在线 Base64 转图片工具：粘贴 Base64 字符串或 Data URI 即可解码还原为 PNG、JPG、WebP、SVG 图片，可预览与下载，全程浏览器本地处理。",
    /* PNG is listed last on purpose: /base64-to-png/ is the PNG page. */
    en: "Free base64 to image converter — paste a base64 string or data URI and decode it to JPG, WebP, SVG, GIF or PNG, then download the file. Nothing is uploaded.",
    de: "Kostenloser Base64-zu-Bild-Konverter: Base64-String oder Data URI einfügen und zurück in eine PNG-, JPG-, WebP- oder SVG-Datei dekodieren – mit Vorschau, ohne Upload.",
  },
};

/**
 * Last content revision per page and language, as an ISO date.
 *
 * Sitemap lastmod and JSON-LD dateModified both read this map, so the
 * two machine-readable claims cannot drift apart. A page's date moves
 * only when its copy does; the footer and other shared chrome are not
 * "content" for this purpose.
 */
export const MODIFIED: Record<Page, Record<Lang, string>> = {
  encode: { en: "2026-12-09", de: "2026-12-09", zh: "2026-12-09" },
  decode: { en: "2026-12-10", de: "2026-12-09", zh: "2026-12-09" },
};

/**
 * Byline for the developer guides.
 *
 * A Person must be a person: labelling the brand as the author is worse
 * than the original Organization. The name below is the identity the
 * repository already publishes — package.json's author, the copyright
 * line and the GitHub account are all this handle — and the url makes
 * the identity verifiable, which an invented human name would not.
 * Both the visible byline and TechArticle read these constants, so
 * changing the display name is a one-line edit that updates the page
 * and the structured data together.
 */
export const ARTICLE_AUTHOR_NAME = "llybood";

export const ARTICLE_AUTHOR_URL = "https://github.com/llybood";

export const ARTICLE_AUTHOR = {
  "@type": "Person",
  name: ARTICLE_AUTHOR_NAME,
  url: ARTICLE_AUTHOR_URL,
} as const;

export const OG_ALT: Record<Page, Record<Lang, string>> = {
  encode: {
    zh: "Base64 Studio 工具界面：把图片转换为 Base64 与 Data URI，全程浏览器本地处理",
    en: "The Base64 Studio interface: an image to base64 converter that runs entirely in your browser",
    de: "Die Oberfläche von Base64 Studio: ein Bild-zu-Base64-Konverter, der vollständig im Browser läuft",
  },
  decode: {
    zh: "Base64 Studio 工具界面：把 Base64 字符串解码还原为图片并下载，全程浏览器本地处理",
    en: "The Base64 Studio interface: a base64 to image converter that turns a string back into a downloadable image",
    de: "Die Oberfläche von Base64 Studio: ein Base64-zu-Bild-Konverter, der einen String zurück in ein herunterladbares Bild verwandelt",
  },
};

const KEYWORDS: Record<Page, Record<Lang, string[]>> = {
  encode: {
    zh: [
      "图片转 base64",
      "图片转 base64 在线",
      "图片 url 转 base64",
      "base64 编码",
      "图片 base64 转换",
      "data uri 生成",
      "png 转 base64",
      "svg 转 base64",
    ],
    en: TARGET_QUERIES_EN.map((t) => t.query).concat([
      "convert png to base64",
      "convert svg to base64",
      "data uri generator",
      "base64 image encoder",
    ]),
    de: TARGET_QUERIES_DE.map((t) => t.query).concat([
      "png zu base64",
      "svg zu base64",
      "data uri generator",
      "base64 bild",
    ]),
  },
  decode: {
    /* The decode keywords are written out rather than derived from the
       target-query lists: a target query is about the copy the page must
       contain, while a keyword is a claim about what the page is for.
       The format and decoder terms now belong to their dedicated pages
       (/base64-to-png/, /jpg-to-base64/, /base64-decoder/), so they are
       absent here even though the body still mentions them. */
    zh: [
      "base64 转图片",
      "base64 转图片 在线",
      "base64 解码",
      "base64 转图片 工具",
      "base64 解码图片",
      "data uri 转图片",
      "base64 图片还原",
    ],
    en: [
      "convert base64 to image",
      "base64 to image converter",
      "base64 to image online",
      "decode base64 to image",
      "data uri to image",
    ],
    de: [
      "base64 zu bild",
      "base64 in bild umwandeln",
      "base64 bild konverter",
      "base64 dekodieren",
      "data uri zu bild",
      "base64 entschlüsseln",
    ],
  },
};

export function buildMetadata(lang: Lang, page: Page): Metadata {
  const path = pagePath(lang, page);

  return {
    metadataBase: new URL(SITE_URL),
    title: TITLES[page][lang],
    description: DESCRIPTIONS[page][lang],
    keywords: KEYWORDS[page][lang],
    applicationName: BRAND,
    authors: [{ name: BRAND }],
    creator: BRAND,
    publisher: BRAND,
    alternates: {
      canonical: path,
      // Keyed by page as well as by language: the reverse page's English
      // counterpart is /base64-to-image/, so this cannot be derived from
      // the language alone. x-default names DEFAULT_LANG's copy of *this*
      // page — what a crawler offers a user whose language matches none
      // of the explicit entries.
      languages: hreflangMap(page, true),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      siteName: BRAND,
      title: TITLES[page][lang],
      description: DESCRIPTIONS[page][lang],
      url: path,
      locale: OG_LOCALE[lang],
      // Open Graph has no concept of "the other locale" — it takes a
      // list, so a three-language site declares two alternates rather
      // than picking one arbitrarily.
      alternateLocale: otherLangs(lang).map((l) => OG_LOCALE[l]),
      images: [
        {
          url: "/og-cover.png",
          width: 1200,
          height: 630,
          alt: OG_ALT[page][lang],
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLES[page][lang],
      description: DESCRIPTIONS[page][lang],
      images: [{ url: "/og-cover.png", alt: OG_ALT[page][lang] }],
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    category: "utilities",
  };
}
