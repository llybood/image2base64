import type { Landing } from "@/lib/landings";

/**
 * Hero for the English-only pages. The localized tools use the hero
 * copy in lib/dict.ts; these pages carry their own H1 because each one
 * answers a different query and there is no second language to key.
 *
 * A tool page's primary action jumps to the embedded tool; a guide has
 * no tool above the fold, so its primary action opens the converter on
 * the encoder page instead of scrolling to something that is absent.
 */
export function LandingHero({ landing }: { landing: Landing }) {
  const isGuide = landing.kind === "guide";
  const primaryHref = isGuide ? (landing.toolHref ?? "/") : "#tool";
  const primaryLabel = isGuide ? "Open the converter" : "Start converting";

  return (
    <section className="hero">
      <div className="container">
        <h1>{landing.h1}</h1>
        <p>{landing.lede}</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href={primaryHref}>
            {primaryLabel}
          </a>
          <a className="btn btn--ghost" href="#faq">
            Read the FAQ
          </a>
        </div>
      </div>
    </section>
  );
}
