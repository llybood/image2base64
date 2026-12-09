import type { Metadata } from "next";
import { ARTICLE_AUTHOR_NAME, BRAND, SITE_URL, TOOLS_PATH, abs } from "./site";

/* ============================================================
   English-only tool and guide pages.

   These sit outside the (language × page) model in site.ts on purpose.
   The two main tools ship in three languages and their hreflang sets
   are generated from LANGS × PAGES; a format page such as
   /png-to-base64/ exists in English only, so declaring German and
   Chinese alternates for it would be a lie. It gets a self-canonical
   and no hreflang set.

   Adding a page here is a two-part change: an entry below and a
   page.tsx under src/app/(en)/. The sitemap and the hub both iterate
   LANDING_SLUGS, so neither can silently fall behind.
   ============================================================ */

export const LANDING_SLUGS = [
  "png-to-base64",
  "jpg-to-base64",
  "svg-to-base64",
  "base64-to-png",
  "base64-decoder",
  "base64-encoder",
  "image-to-base64-javascript",
  "image-to-base64-python",
  "image-to-base64-html",
] as const;

export type LandingSlug = (typeof LANDING_SLUGS)[number];

/** `encode`/`decode` mount the image tools; `text` mounts the text
    encoder/decoder; `guide` mounts no tool and links back to one. */
export type LandingKind = "encode" | "decode" | "text" | "guide";

/** The two localized tools, addressed as related cards by the same
    registry that holds the format pages. */
export type CoreRelatedRef = "home" | "decode";

export type RelatedRef = LandingSlug | CoreRelatedRef;

export const CORE_RELATED: Record<
  CoreRelatedRef,
  { href: string; short: string; blurb: string; kind: LandingKind }
> = {
  home: {
    href: "/",
    short: "Image to Base64",
    blurb: "The main converter for any supported image — file, drag, paste or URL.",
    kind: "encode",
  },
  decode: {
    href: "/base64-to-image/",
    short: "Base64 to Image",
    blurb: "Paste base64 or a data URI and download the decoded image.",
    kind: "decode",
  },
};

/** The hub was published with the first batch of English-only pages. */
export const TOOLS_LAST_MODIFIED = "2026-12-09";

export type LandingTarget = { query: string; probe: string };

export type Landing = {
  slug: LandingSlug;
  kind: LandingKind;
  /** Which direction the text tool should start in (text pages only). */
  textMode?: "encode" | "decode";
  /** ISO date the page's copy last changed. Sitemap and JSON-LD read it. */
  dateModified: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  keywords: string[];
  /** Each query must appear in the body and in an H1/H2 — mirrors the
      rule the localized pages follow, and the verifier checks it. */
  targets: LandingTarget[];
  /** Short label for hub and related-tools cards. */
  short: string;
  blurb: string;
  /** Six cards shown at the bottom of this page, including the two main
      tools where the current page is not itself one of them. */
  related: RelatedRef[];
  /** Where a guide sends someone who wants the no-code tool. */
  toolHref?: string;
};

export const LANDINGS: Record<LandingSlug, Landing> = {
  "png-to-base64": {
    slug: "png-to-base64",
    kind: "encode",
    dateModified: "2026-12-09",
    title: "PNG to Base64 Converter - Encode PNG Images Online",
    description:
      "Convert PNG to base64 online — drop a PNG, paste an image URL or use the clipboard. Get a data URI and raw base64, with nothing uploaded.",
    h1: "PNG to Base64 Converter",
    lede:
      "Convert PNG to base64 from a file, a drag, a paste or an image URL. The encoder reads the PNG in your browser and returns both a data URI and a raw base64 string — nothing is uploaded.",
    keywords: [
      "png to base64",
      "convert png to base64",
      "png to base64 converter",
      "png to data uri",
      "png base64 encoding",
    ],
    targets: [
      { query: "png to base64", probe: "png to base64" },
      { query: "convert png to base64", probe: "convert png to base64" },
      { query: "png to base64 converter", probe: "png to base64 converter" },
      { query: "png to data uri", probe: "png to data uri" },
      { query: "png base64 encoding", probe: "png base64 encoding" },
    ],
    short: "PNG to Base64",
    blurb: "Encode a PNG as a data URI or raw base64 string, locally.",
    related: ["home", "decode", "jpg-to-base64", "svg-to-base64", "base64-to-png", "base64-encoder"],
  },
  "jpg-to-base64": {
    slug: "jpg-to-base64",
    kind: "encode",
    dateModified: "2026-12-09",
    title: "JPG to Base64 Converter - Encode JPEG Images Online",
    description:
      "Convert JPG to base64 in your browser. Drop a JPEG, paste an image URL or use the clipboard; copy a data URI or raw base64 — nothing is uploaded.",
    h1: "JPG to Base64 Converter",
    lede:
      "Convert JPG to base64 without an upload step. Select a JPEG, drag it in, or paste it from the clipboard, and copy the data URI or the raw base64 string straight out of the result panel.",
    keywords: [
      "jpg to base64",
      "jpeg to base64",
      "convert jpg to base64",
      "jpg to base64 converter",
      "jpg to data uri",
    ],
    targets: [
      { query: "jpg to base64", probe: "jpg to base64" },
      { query: "jpeg to base64", probe: "jpeg to base64" },
      { query: "convert jpg to base64", probe: "convert jpg to base64" },
      { query: "jpg to base64 converter", probe: "jpg to base64 converter" },
      { query: "jpg to data uri", probe: "jpg to data uri" },
    ],
    short: "JPG to Base64",
    blurb: "Encode a JPEG photograph as base64 text in one step.",
    related: ["home", "decode", "png-to-base64", "svg-to-base64", "base64-to-png", "image-to-base64-html"],
  },
  "svg-to-base64": {
    slug: "svg-to-base64",
    kind: "encode",
    dateModified: "2026-12-09",
    title: "SVG to Base64 Converter - Encode SVG as Data URI",
    description:
      "Convert SVG to base64 without corrupting the markup. Paste SVG code or upload a file, copy the data URI, and inline it in CSS or HTML — locally.",
    h1: "SVG to Base64 Converter",
    lede:
      "Convert SVG to base64 as text, not as pixels. The encoder reads the markup byte for byte, so the decoded result is the original SVG — no raster round trip and no lost paths.",
    keywords: [
      "svg to base64",
      "convert svg to base64",
      "svg to base64 converter",
      "svg to data uri",
      "base64 svg",
    ],
    targets: [
      { query: "svg to base64", probe: "svg to base64" },
      { query: "convert svg to base64", probe: "convert svg to base64" },
      { query: "svg to base64 converter", probe: "svg to base64 converter" },
      { query: "svg to data uri", probe: "svg to data uri" },
      { query: "base64 svg", probe: "base64 svg" },
    ],
    short: "SVG to Base64",
    blurb: "Encode SVG markup as base64 while keeping it exact.",
    related: ["home", "decode", "png-to-base64", "jpg-to-base64", "base64-to-png", "image-to-base64-html"],
  },
  "base64-to-png": {
    slug: "base64-to-png",
    kind: "decode",
    dateModified: "2026-12-09",
    title: "Base64 to PNG Converter - Decode Base64 to PNG Online",
    description:
      "Decode base64 to PNG in the browser. Paste a base64 string or data URI, preview the PNG and download it — the format is read from the bytes, not the label.",
    h1: "Base64 to PNG Converter",
    lede:
      "Decode base64 to PNG with or without a data URI prefix. The decoder validates the string, identifies the format from the decoded bytes, and gives you a PNG file you can preview and download.",
    keywords: [
      "base64 to png",
      "convert base64 to png",
      "base64 to png converter",
      "decode base64 to png",
      "base64 png decoder",
    ],
    targets: [
      { query: "base64 to png", probe: "base64 to png" },
      { query: "convert base64 to png", probe: "convert base64 to png" },
      { query: "base64 to png converter", probe: "base64 to png converter" },
      { query: "decode base64 to png", probe: "decode base64 to png" },
      { query: "base64 png decoder", probe: "base64 png decoder" },
    ],
    short: "Base64 to PNG",
    blurb: "Decode a base64 string back into a downloadable PNG.",
    related: ["home", "decode", "png-to-base64", "jpg-to-base64", "base64-decoder", "base64-encoder"],
  },
  "base64-decoder": {
    slug: "base64-decoder",
    kind: "text",
    textMode: "decode",
    dateModified: "2026-12-09",
    title: "Base64 Decoder - Decode Base64 to Text Online",
    description:
      "Decode base64 to text online, entirely in your browser. Paste a string, handle URL-safe and unpadded variants, and read the UTF-8 result instantly.",
    h1: "Base64 Decoder",
    lede:
      "Decode base64 to text in the browser. Whitespace, the URL-safe alphabet and missing padding are normalised before decoding, and the result is read as UTF-8 — nothing is uploaded.",
    keywords: [
      "base64 decoder",
      "decode base64",
      "base64 decode online",
      "base64 to text",
      "decode base64 string",
    ],
    targets: [
      { query: "base64 decoder", probe: "base64 decoder" },
      { query: "decode base64", probe: "decode base64" },
      { query: "base64 decode online", probe: "base64 decode online" },
      { query: "base64 to text", probe: "base64 to text" },
      { query: "decode base64 string", probe: "decode base64 string" },
    ],
    short: "Base64 Decoder",
    blurb: "Decode base64 back to UTF-8 text, including URL-safe input.",
    related: ["home", "decode", "base64-encoder", "base64-to-png", "image-to-base64-html", "image-to-base64-javascript"],
  },
  "base64-encoder": {
    slug: "base64-encoder",
    kind: "text",
    textMode: "encode",
    dateModified: "2026-12-09",
    title: "Base64 Encoder - Encode Text to Base64 Online",
    description:
      "Encode text to base64 online with UTF-8 support. Paste text, get a standard base64 string instantly, and copy it — nothing leaves your browser.",
    h1: "Base64 Encoder",
    lede:
      "Encode text to base64 in the browser. The input is converted with TextEncoder first, so accented characters, CJK and emoji survive the round trip — then the bytes are encoded as standard base64.",
    keywords: [
      "base64 encoder",
      "encode base64",
      "base64 encode online",
      "text to base64",
      "base64 encode string",
    ],
    targets: [
      { query: "base64 encoder", probe: "base64 encoder" },
      { query: "encode base64", probe: "encode base64" },
      { query: "base64 encode online", probe: "base64 encode online" },
      { query: "text to base64", probe: "text to base64" },
      { query: "base64 encode string", probe: "base64 encode string" },
    ],
    short: "Base64 Encoder",
    blurb: "Encode UTF-8 text into a standard base64 string.",
    related: ["home", "decode", "base64-decoder", "base64-to-png", "image-to-base64-javascript", "image-to-base64-html"],
  },
  "image-to-base64-javascript": {
    slug: "image-to-base64-javascript",
    kind: "guide",
    toolHref: "/",
    dateModified: "2026-12-09",
    title: "Image to Base64 in JavaScript - FileReader & Canvas",
    description:
      "Working code for image to base64 in JavaScript: FileReader for files, canvas for remote images, and fetch for exact bytes. Copy-paste examples.",
    h1: "Image to Base64 in JavaScript",
    lede:
      "Three working ways to convert an image to base64 in JavaScript — FileReader for local files, canvas for images already on the page, and fetch for remote URLs. Each example is complete enough to paste into a console.",
    keywords: [
      "image to base64 javascript",
      "javascript image to base64",
      "convert image to base64 javascript",
      "file to base64 javascript",
      "canvas to base64 javascript",
    ],
    targets: [
      { query: "image to base64 javascript", probe: "image to base64 javascript" },
      { query: "javascript image to base64", probe: "javascript image to base64" },
      { query: "convert image to base64 javascript", probe: "convert image to base64 javascript" },
      { query: "file to base64 javascript", probe: "file to base64 javascript" },
      { query: "canvas to base64 javascript", probe: "canvas to base64 javascript" },
    ],
    short: "JavaScript Guide",
    blurb: "FileReader, canvas and fetch, with runnable snippets.",
    related: ["home", "decode", "image-to-base64-python", "image-to-base64-html", "png-to-base64", "base64-encoder"],
  },
  "image-to-base64-python": {
    slug: "image-to-base64-python",
    kind: "guide",
    toolHref: "/",
    dateModified: "2026-12-09",
    title: "Image to Base64 in Python - base64.b64encode Guide",
    description:
      "Image to base64 in Python with base64.b64encode, plus data URI building, Pillow conversion and size notes. Runnable examples for scripts and APIs.",
    h1: "Image to Base64 in Python",
    lede:
      "Convert an image to base64 in Python with the standard library, build a data URI for HTML or JSON, and know what the 33% overhead means before you inline a photo.",
    keywords: [
      "image to base64 python",
      "python image to base64",
      "convert image to base64 python",
      "python base64 encode image",
      "pil image to base64",
    ],
    targets: [
      { query: "image to base64 python", probe: "image to base64 python" },
      { query: "python image to base64", probe: "python image to base64" },
      { query: "convert image to base64 python", probe: "convert image to base64 python" },
      { query: "python base64 encode image", probe: "python base64 encode image" },
      { query: "pil image to base64", probe: "pil image to base64" },
    ],
    short: "Python Guide",
    blurb: "b64encode, data URIs and Pillow, step by step.",
    related: ["home", "decode", "image-to-base64-javascript", "image-to-base64-html", "png-to-base64", "base64-encoder"],
  },
  "image-to-base64-html": {
    slug: "image-to-base64-html",
    kind: "guide",
    toolHref: "/",
    dateModified: "2026-12-09",
    title: "Image to Base64 in HTML - Data URI img src Guide",
    description:
      "Image to base64 in HTML: build a data URI, use it in img src and CSS, and know when inlining beats a file request. Example markup included.",
    h1: "Image to Base64 in HTML",
    lede:
      "Put an image into HTML as text. This guide covers the data URI syntax, where it belongs in img src and CSS, and the size threshold above which a separate file is the better answer.",
    keywords: [
      "image to base64 html",
      "base64 image html",
      "data uri image html",
      "img src base64",
      "embed image in html base64",
    ],
    targets: [
      { query: "image to base64 html", probe: "image to base64 html" },
      { query: "base64 image html", probe: "base64 image html" },
      { query: "data uri image html", probe: "data uri image html" },
      { query: "img src base64", probe: "img src base64" },
      { query: "embed image in html base64", probe: "embed image in html base64" },
    ],
    short: "HTML Guide",
    blurb: "Data URI syntax for img src, CSS and email.",
    related: ["home", "decode", "image-to-base64-javascript", "image-to-base64-python", "svg-to-base64", "base64-encoder"],
  },
};

/** Landing path — the only place the URL shape is composed. */
export function landingPath(slug: LandingSlug): string {
  return `/${slug}/`;
}

/** The hub's three groups. Order is the reading order on /tools/. */
export const LANDING_GROUPS: { title: string; lede: string; slugs: LandingSlug[] }[] = [
  {
    title: "Format converters",
    lede: "One encoder or decoder per image format, each explaining what that format does to the base64 string.",
    slugs: ["png-to-base64", "jpg-to-base64", "svg-to-base64", "base64-to-png"],
  },
  {
    title: "Text toolbox",
    lede: "The two directions of base64 text conversion, with UTF-8 handling and URL-safe input.",
    slugs: ["base64-encoder", "base64-decoder"],
  },
  {
    title: "Developer guides",
    lede: "Runnable code for the two places images become base64 most often: JavaScript and Python — plus the HTML that consumes the result.",
    slugs: ["image-to-base64-javascript", "image-to-base64-python", "image-to-base64-html"],
  },
];

export function buildLandingMetadata(slug: LandingSlug): Metadata {
  const l = LANDINGS[slug];
  const path = landingPath(slug);
  // A guide is an article, so its card type and byline follow the
  // article; tool pages keep the generic website card and the brand.
  const isGuide = l.kind === "guide";

  return {
    metadataBase: new URL(SITE_URL),
    title: l.title,
    description: l.description,
    keywords: l.keywords,
    applicationName: BRAND,
    authors: [{ name: isGuide ? ARTICLE_AUTHOR_NAME : BRAND }],
    creator: BRAND,
    publisher: BRAND,
    /* No hreflang set: this page exists in English only. A self-canonical
       is the whole annotation it needs. */
    alternates: { canonical: path },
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
      type: isGuide ? "article" : "website",
      siteName: BRAND,
      title: l.title,
      description: l.description,
      url: path,
      locale: "en_US",
      images: [
        {
          url: "/og-cover.png",
          width: 1200,
          height: 630,
          alt: `${l.h1} — a Base64 Studio tool that runs in your browser`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: l.title,
      description: l.description,
      images: [{ url: "/og-cover.png", alt: l.h1 }],
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    category: "utilities",
  };
}

/** Absolute URL for structured data. */
export const landingUrl = (slug: LandingSlug) => abs(landingPath(slug));

/**
 * Metadata for the /tools/ hub. Kept beside the landing builder so the
 * canonical shape (robots, social image, no hreflang) is stated once.
 */
export function buildToolsMetadata(): Metadata {
  const title = "Base64 Tools: Image, Text and Developer Guides";
  const description =
    "Every Base64 Studio tool in one place: convert PNG, JPG and SVG images to base64, decode base64 to an image, and encode or decode text — all in the browser.";

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: ["base64 tools", "base64 converter", "image to base64", "base64 to image", "base64 decoder", "base64 encoder"],
    applicationName: BRAND,
    authors: [{ name: BRAND }],
    creator: BRAND,
    publisher: BRAND,
    alternates: { canonical: TOOLS_PATH },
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
      title,
      description,
      url: TOOLS_PATH,
      locale: "en_US",
      images: [
        {
          url: "/og-cover.png",
          width: 1200,
          height: 630,
          alt: "Base64 Studio — image and text base64 tools that run in your browser",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: "/og-cover.png", alt: "Base64 Studio tools" }],
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    category: "utilities",
  };
}
