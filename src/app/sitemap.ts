import type { MetadataRoute } from "next";
import {
  DEFAULT_LANG,
  LANGS,
  MODIFIED,
  PAGES,
  TOOLS_PATH,
  absoluteHreflangMap,
  abs,
  pagePath,
  type Lang,
  type Page,
} from "@/lib/site";
import { LANDINGS, LANDING_SLUGS, TOOLS_LAST_MODIFIED, landingPath } from "@/lib/landings";

export const dynamic = "force-static";

/**
 * Dates come from the content config, one per page, never from the
 * build clock. A build stamp would tell a crawler that all sixteen URLs
 * changed on the same day — which is both untrue and the fastest way to
 * teach it to ignore lastmod entirely. `dateModified` in each page's
 * JSON-LD reads the same field, so the sitemap and the structured data
 * can never disagree.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // One entry per (page, language) pair — the localized site. The
  // English-only tool and guide pages are appended below.
  //
  // The outer loop is over pages, so each page's languages are listed
  // together and every entry carries that *page's* alternates block. The
  // alternates are built from absoluteHreflangMap(page), i.e. from the
  // same function that generates the page head: a decoder entry points at
  // the decoders in the other two languages, never at the encoders. This
  // is also the second of the two independent places a crawler looks for
  // the pairing, so building both from one source is what keeps them from
  // ever disagreeing.
  const entries: MetadataRoute.Sitemap = [];

  for (const page of PAGES) {
    const languages = absoluteHreflangMap(page);
    for (const lang of LANGS) {
      entries.push(entry(lang, page, languages, MODIFIED[page][lang]));
    }
  }

  // The English-only pages. No alternates block: they exist once, and
  // declaring languages that do not exist would be a false signal. The
  // hub leads its group with the highest priority.
  entries.push({
    url: abs(TOOLS_PATH),
    lastModified: TOOLS_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.9,
  });

  for (const slug of LANDING_SLUGS) {
    entries.push({
      url: abs(landingPath(slug)),
      lastModified: LANDINGS[slug].dateModified,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}

function entry(
  lang: Lang,
  page: Page,
  languages: Record<string, string>,
  lastModified: string
): MetadataRoute.Sitemap[number] {
  // The default language's copy of each page leads its group and carries
  // full priority; the others trail it. Ordering is a weak hint, but it
  // keeps the sitemap reading the way the page head declares alternates.
  const isPrimary = lang === DEFAULT_LANG;

  return {
    url: abs(pagePath(lang, page)),
    lastModified,
    changeFrequency: "monthly",
    priority: isPrimary ? 1 : 0.9,
    alternates: { languages },
  };
}
