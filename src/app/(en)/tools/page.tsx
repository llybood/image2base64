import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { Section } from "@/components/sections/Section";
import {
  LANDING_GROUPS,
  LANDINGS,
  TOOLS_LAST_MODIFIED,
  buildToolsMetadata,
  landingPath,
} from "@/lib/landings";
import { BRAND, TOOLS_PATH, abs } from "@/lib/site";

export const metadata: Metadata = buildToolsMetadata();

/**
 * The hub. It exists to give every English-only page one crawlable
 * parent, and to give a visitor a single URL that lists the whole
 * toolbox. Groups and their order come from LANDING_GROUPS, so a page
 * added to LANDING_SLUGS that is not filed in a group would be missing
 * here — which the verifier checks against.
 */
export default function ToolsPage() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Base64 Studio tools",
    dateModified: TOOLS_LAST_MODIFIED,
    itemListElement: LANDING_GROUPS.flatMap((g) => g.slugs).map((slug, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: LANDINGS[slug].h1,
      url: abs(landingPath(slug)),
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: BRAND, item: abs("/") },
      { "@type": "ListItem", position: 2, name: "All tools", item: abs(TOOLS_PATH) },
    ],
  };

  return (
    <>
      <Nav lang="en" toolsCurrent />

      <section className="hero">
        <div className="container">
          <h1>All base64 tools</h1>
          <p>
            Convert images to base64 and back, encode or decode text, and copy working code for
            JavaScript, Python and HTML. Every tool runs in your browser — files and strings are
            never uploaded.
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="/">
              Image to base64
            </a>
            <a className="btn btn--ghost" href="/base64-to-image/">
              Base64 to image
            </a>
          </div>
        </div>
      </section>

      {LANDING_GROUPS.map((group, i) => (
        <Section key={group.title} id={`group-${i}`} alt={i % 2 === 1}>
          <h2>{group.title}</h2>
          <p className="section__lede">{group.lede}</p>
          <div className="cards3">
            {group.slugs.map((slug) => {
              const l = LANDINGS[slug];
              return (
                <a className="mini" href={landingPath(slug)} key={slug}>
                  <span className="mini__k">{l.short}</span>
                  <h3>{l.h1}</h3>
                  <p>{l.blurb}</p>
                </a>
              );
            })}
          </div>
        </Section>
      ))}

      <Section id="main-tools" alt={LANDING_GROUPS.length % 2 === 1}>
        <h2>The two main converters</h2>
        <p className="section__lede">
          The format pages are focused versions of these. The originals handle any supported image
          type, and both ship in English, German and Chinese.
        </p>
        <div className="cards2">
          <a className="mini" href="/">
            <span className="mini__k">Encoder</span>
            <h3>Image to Base64</h3>
            <p>
              Convert a file, a drag, a paste or an image URL to a data URI or raw base64 — with a
              byte-exact round trip and format detection from the bytes.
            </p>
          </a>
          <a className="mini" href="/base64-to-image/">
            <span className="mini__k">Decoder</span>
            <h3>Base64 to Image</h3>
            <p>
              Paste base64 or a data URI, preview the decoded image, check the detected format and
              download the original file.
            </p>
          </a>
        </div>
      </Section>

      <Section id="local">
        <h2>Why every tool runs locally</h2>
        <p className="section__lede">
          No upload step, no quota, no copy of your file on someone else&rsquo;s server — the
          conversion is JavaScript in the tab.
        </p>
        <div className="prose">
          <p>
            Base64 strings are often things you would rather not post to a stranger: an internal
            asset, a payload from an API response, a token. These tools read the input directly in
            page memory, and the browser&rsquo;s network panel is the proof — converting produces no
            request. The developer guides show the same operations as code, so the behaviour is
            reproducible outside this site as well.
          </p>
        </div>
      </Section>

      <LandingFooter />

      <script
        type="application/ld+json"
        // Static, author-written data — no user input reaches this payload.
        dangerouslySetInnerHTML={{ __html: JSON.stringify([itemList, breadcrumb]) }}
      />
    </>
  );
}
