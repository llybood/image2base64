import { FOOTER_COLUMNS } from "@/lib/toolLinks";

/**
 * The site-wide internal-link block, rendered in both footers so every
 * page — the localized tools, the English-only format pages and the
 * guides — is one hop from all eleven tool and guide pages.
 *
 * Column titles are plain spans, not headings: the tool card titles are
 * deliberately outside the document outline (see UploadCard), and the
 * footer should not put a row of H2s back into it.
 */
export function FooterToolsNav() {
  return (
    <nav className="footer__tools" aria-label="Base64 tools and guides">
      {FOOTER_COLUMNS.map((col) => (
        <div className="footer__col" key={col.title}>
          <span className="footer__h">{col.title}</span>
          {col.links.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}
