import { Section } from "../sections/Section";
import {
  CORE_RELATED,
  LANDINGS,
  landingPath,
  type LandingKind,
  type RelatedRef,
} from "@/lib/landings";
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
 * Every page carries six cards. The two localized tools are addressed
 * through CORE_RELATED so the homepage and /base64-to-image/ can appear
 * beside the English-only pages without inventing fake slugs for them.
 */
export function RelatedTools({
  slugs,
  heading = "Related base64 tools",
  lede = "The same converter, focused on a different format or the opposite direction.",
  alt = false,
}: {
  slugs: RelatedRef[];
  heading?: string;
  lede?: string;
  alt?: boolean;
}) {
  return (
    <Section id="related" alt={alt}>
      <h2>{heading}</h2>
      <p className="section__lede">{lede}</p>

      <div className="cards3">
        {slugs.map((ref) => {
          const item =
            ref === "home" || ref === "decode"
              ? CORE_RELATED[ref]
              : {
                  href: landingPath(ref),
                  kind: LANDINGS[ref].kind,
                  short: LANDINGS[ref].short,
                  blurb: LANDINGS[ref].blurb,
                };
          return (
            <a className="mini" href={item.href} key={item.href}>
              <span className="mini__k">{KIND_LABEL[item.kind]}</span>
              <h3>{item.short}</h3>
              <p>{item.blurb}</p>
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
