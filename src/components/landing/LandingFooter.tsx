import { FooterToolsNav } from "@/components/FooterToolsNav";
import { BRAND, TOOLS_PATH } from "@/lib/site";

/**
 * Footer for the English-only pages. Deliberately not the localized
 * footer: there are no translations of these pages to offer, so a
 * language switcher would advertise URLs that do not exist.
 */
export function LandingFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <FooterToolsNav />
      </div>
      <div className="container footer__inner">
        <span>{BRAND} · free browser-based tools, no sign-up required</span>
        <span>
          <a href={TOOLS_PATH}>All tools</a>
          &nbsp;·&nbsp;
          <a href="/">Image to base64</a>
          &nbsp;·&nbsp;
          <a href="/base64-to-image/">Base64 to image</a>
        </span>
      </div>
    </footer>
  );
}
