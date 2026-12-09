import { Nav } from "@/components/Nav";
import { Workspace } from "@/components/Workspace";
import { Decoder } from "@/components/tool/Decoder";
import { LandingHero } from "./LandingHero";
import { LandingFaq } from "./LandingFaq";
import { LandingFooter } from "./LandingFooter";
import { LandingJsonLd } from "./LandingJsonLd";
import { RelatedTools } from "./RelatedTools";
import { TextTool } from "./TextTool";
import { Section } from "@/components/sections/Section";
import {
  Base64ToPngContent,
  JpgToBase64Content,
  PngToBase64Content,
  SvgToBase64Content,
} from "./content/FormatContent";
import { Base64DecoderContent, Base64EncoderContent } from "./content/ToolboxContent";
import { HtmlGuideContent, JavaScriptGuideContent, PythonGuideContent } from "./content/GuideContent";
import { LANDINGS, type LandingSlug } from "@/lib/landings";
import { ARTICLE_AUTHOR_NAME } from "@/lib/site";

/** "9 December 2026" from the ISO date stored in the content config. */
function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The single composition for all nine English-only pages.
 *
 * They differ in three places only: which tool mounts, which copy
 * renders, and which related pages are linked. Sharing the shell keeps
 * the pages consistent without generating near-duplicate templates —
 * the content itself is written per page.
 */
export function LandingPage({ slug }: { slug: LandingSlug }) {
  const l = LANDINGS[slug];

  return (
    <>
      <Nav lang="en" />
      <LandingHero landing={l} />

      {l.kind === "guide" && (
        <div className="container">
          {/* Same name as the TechArticle author in the JSON-LD: the
              visible byline and the structured data read one constant. */}
          <p className="byline">
            By {ARTICLE_AUTHOR_NAME} · Published{" "}
            <time dateTime={l.dateModified}>{longDate(l.dateModified)}</time>
          </p>
        </div>
      )}

      {l.kind === "encode" && <Workspace lang="en" />}
      {l.kind === "decode" && <Decoder lang="en" />}
      {l.kind === "text" && <TextTool mode={l.textMode ?? "encode"} />}

      <LandingContent slug={slug} />

      {l.kind === "guide" && (
        <Section id="try" alt>
          <h2>Convert an image without writing code</h2>
          <p className="section__lede">
            The converter does the same job in the browser: pick a file, paste a URL or drop an
            image, then copy either the data URI or the raw base64 string. Nothing is uploaded, and
            the format is read from the bytes rather than the file name.
          </p>
          <p style={{ marginTop: 24 }}>
            <a className="btn btn--primary" href={l.toolHref ?? "/"}>
              Open the image to base64 converter
            </a>
          </p>
        </Section>
      )}

      <LandingFaq slug={slug} />
      <RelatedTools slugs={l.related} />

      <LandingFooter />
      <LandingJsonLd slug={slug} />
    </>
  );
}

function LandingContent({ slug }: { slug: LandingSlug }) {
  switch (slug) {
    case "png-to-base64":
      return <PngToBase64Content />;
    case "jpg-to-base64":
      return <JpgToBase64Content />;
    case "svg-to-base64":
      return <SvgToBase64Content />;
    case "base64-to-png":
      return <Base64ToPngContent />;
    case "base64-decoder":
      return <Base64DecoderContent />;
    case "base64-encoder":
      return <Base64EncoderContent />;
    case "image-to-base64-javascript":
      return <JavaScriptGuideContent />;
    case "image-to-base64-python":
      return <PythonGuideContent />;
    case "image-to-base64-html":
      return <HtmlGuideContent />;
  }
}
