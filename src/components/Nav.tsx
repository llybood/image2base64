import { dict } from "@/lib/dict";
import { BRAND, PAGES, TOOLS_PATH, pagePath, type Lang, type Page } from "@/lib/site";
import { LangMenu } from "./LangMenu";
import { BrandMark } from "./tool/Icons";

/**
 * One row: the wordmark, then the two tools, then the tool hub, then the
 * language menu.
 *
 * The two tabs switch between the two localized tools. "All tools" opens
 * the English-only hub that carries the format pages, tutorials and text
 * encoder/decoder — a crawl path to every one of them from every page,
 * without turning the header into a nine-item menu.
 *
 * `page` is optional because the English-only tool pages are not part of
 * the (language × page) model: they have no localized counterpart, so
 * the language menu is omitted there rather than pointing at the wrong
 * page. Every localized page still passes it.
 *
 * Both clusters are built from real <a href> links rather than buttons.
 * That matters for two reasons: the rendered language always matches the
 * URL that canonical + hreflang advertise, and crawlers get followable
 * links along both dimensions instead of one.
 *
 * The row is allowed to wrap. On a phone the cluster takes the second
 * line rather than the labels shrinking — which reads as one deliberate
 * block rather than an overflow that was tolerated.
 */
export function Nav({
  lang,
  page,
  toolsCurrent = false,
}: {
  lang: Lang;
  page?: Page;
  toolsCurrent?: boolean;
}) {
  const d = dict[lang];

  return (
    <header className="nav">
      <div className="container nav__inner">
        <a className="nav__brand" href={pagePath(lang, "encode")}>
          <BrandMark width={22} height={22} />
          <span>{BRAND}</span>
        </a>

        <div className="nav__right">
          <nav className="tools" aria-label={d.toolNavLabel}>
            {PAGES.map((p) => (
              <a
                key={p}
                className="tools__btn"
                href={pagePath(lang, p)}
                aria-current={p === page ? "true" : undefined}
              >
                {p === "encode" ? d.toolEncode : d.toolDecode}
              </a>
            ))}
          </nav>

          <a
            className="nav__link"
            href={TOOLS_PATH}
            aria-current={toolsCurrent ? "true" : undefined}
          >
            {d.allTools}
          </a>

          {/* Only a localized page has a counterpart to switch to. The
              English-only landing pages pass no page and get no menu. */}
          {page && <LangMenu lang={lang} page={page} label={d.langMenuLabel} />}
        </div>
      </div>
    </header>
  );
}
