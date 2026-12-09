import { plain } from "@/lib/faq";
import { LANDING_FAQ } from "@/lib/landingFaq";
import { LANDINGS, landingUrl, type LandingSlug } from "@/lib/landings";
import { ARTICLE_AUTHOR, BRAND, TOOLS_PATH, abs } from "@/lib/site";

/**
 * Structured data for an English-only page.
 *
 * Tool pages declare a WebApplication; guides declare a TechArticle —
 * claiming a web app on a page that hosts code samples instead of a
 * tool would be the structured-data equivalent of a bait-and-switch.
 * Every page also carries FAQPage (from the same data the accordion
 * renders) and a three-step BreadcrumbList.
 *
 * aggregateRating is deliberately absent: there is no rating data to
 * publish, and inventing one breaches search-engine policy.
 */
export function LandingJsonLd({ slug }: { slug: LandingSlug }) {
  const l = LANDINGS[slug];
  const url = landingUrl(slug);

  const faqPage = {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: "en",
    mainEntity: LANDING_FAQ[slug].map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
    })),
  };

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Base64 Studio", item: abs("/") },
      { "@type": "ListItem", position: 2, name: "All tools", item: abs(TOOLS_PATH) },
      { "@type": "ListItem", position: 3, name: l.h1, item: url },
    ],
  };

  const featureList =
    l.kind === "encode"
      ? [
          "Convert an image to base64 from a file, a drag, a paste or an image URL",
          "Copy either a data URI or the raw base64 string",
          "Format detected from the file's magic bytes, not its name",
          "Runs entirely in the browser — images are never uploaded",
        ]
      : l.kind === "decode"
        ? [
            "Decode base64 to an image with or without a data URI prefix",
            "Format read from the decoded bytes, with prefix mismatches reported",
            "Preview the result and download the original binary file",
            "Runs entirely in the browser — the string is never uploaded",
          ]
        : [
            "Encode UTF-8 text to standard base64",
            "Decode base64 back to UTF-8 text, including URL-safe input",
            "Normalise line breaks and missing padding before decoding",
            "Runs entirely in the browser — nothing is uploaded",
          ];

  const main =
    l.kind === "guide"
      ? {
          "@type": "TechArticle",
          "@id": `${url}#article`,
          headline: l.h1,
          description: l.description,
          inLanguage: "en",
          mainEntityOfPage: url,
          datePublished: l.dateModified,
          dateModified: l.dateModified,
          // A Person, not the brand. The name itself lives in one
          // constant in site.ts so the visible byline stays in step.
          author: ARTICLE_AUTHOR,
          publisher: { "@type": "Organization", name: BRAND },
          keywords: l.keywords.join(", "),
        }
      : {
          "@type": "WebApplication",
          "@id": `${url}#webapp`,
          name: `${BRAND} — ${l.h1}`,
          url,
          applicationCategory: "UtilitiesApplication",
          applicationSubCategory: l.kind === "text" ? "Base64 text converter" : "Image converter",
          operatingSystem: "Any",
          browserRequirements: "Requires JavaScript",
          inLanguage: "en",
          dateModified: l.dateModified,
          isAccessibleForFree: true,
          description: l.description,
          featureList,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        };

  const data = {
    "@context": "https://schema.org",
    "@graph": [main, faqPage, breadcrumb],
  };

  return (
    <script
      type="application/ld+json"
      // Static, author-written data — no user input reaches this payload.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
