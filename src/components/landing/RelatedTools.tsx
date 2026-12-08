import { Section } from "../sections/Section";
import { LANDINGS, landingPath, type LandingKind, type LandingSlug } from "@/lib/landings";
import { TOOLS_PATH } from "@/lib/site";

const KIND_LABEL: Record<LandingKind, string> = {
  encode: "Encoder",
  decode: "Decoder",
  text: "Text tool",
  guide: "Guide",
};

/**
 * The internal-link block that turns a set of landing pages into a
 * hub. Two jobs at once: it gives a visitor somewhere useful to go
 * after finishing, and it gives a crawler followable links between the
 * format pages — which is the structural weakness the audit flagged.
 *
 * Cards are real anchors; the whole card is clickable. The heading is
 * an H2 like every other section, so the block carries context rather
 * than being an unlabelled link farm.
 */
export function RelatedTools({
  slugs,
  heading = "Related base64 tools",
  lede = "The same converter, focused on a different format or the opposite direction.",
  alt = false,
}: {
  slugs: LandingSlug[];
  heading?: string;
  lede?: string;
  alt?: boolean;
}) {
  return (
    <Section id="related" alt={alt}>
      <h2>{heading}</h2>
      <p className="section__lede">{lede}</p>

      <div className="cards3">
        {slugs.map((slug) => {
          const l = LANDINGS[slug];
          return (
            <a className="mini" href={landingPath(slug)} key={slug}>
              <span className="mini__k">{KIND_LABEL[l.kind]}</span>
              <h3>{l.short}</h3>
              <p>{l.blurb}</p>
            </a>
          );
        })}
      </div>

      <p style={{ marginTop: 28 }}>
        <a href={TOOLS_PATH}>Browse all base64 tools →</a>
      </p>
    </Section>
  );
}
