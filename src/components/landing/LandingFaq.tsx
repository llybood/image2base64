import { Section } from "../sections/Section";
import { Code } from "../Markup";
import { LANDING_FAQ } from "@/lib/landingFaq";
import type { LandingSlug } from "@/lib/landings";

/**
 * FAQ accordion for a landing page. Same markup as the localized
 * FaqSection, but keyed only by slug — these pages have no language
 * dimension.
 */
export function LandingFaq({ slug }: { slug: LandingSlug }) {
  return (
    <Section id="faq" alt>
      <h2>Frequently asked questions</h2>
      <div className="faq">
        {LANDING_FAQ[slug].map((f, i) => (
          <details className="faq__item" key={f.q} open={i === 0}>
            <summary>{f.q}</summary>
            <div className="faq__a">
              <p>
                <Code text={f.a} />
              </p>
            </div>
          </details>
        ))}
      </div>
    </Section>
  );
}
