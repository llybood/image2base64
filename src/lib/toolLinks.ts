import {
  CORE_RELATED,
  LANDING_GROUPS,
  LANDINGS,
  landingPath,
  type LandingSlug,
} from "./landings";
import { TOOLS_PATH } from "./site";

export type FooterColumn = {
  title: string;
  links: { href: string; label: string }[];
};

/**
 * The site-wide footer link set: the two main localized tools, the
 * English-only format and text pages, and the three developer guides.
 *
 * Built from the same registry that feeds the /tools/ hub, so a page
 * added there appears here without a second edit. The order matches
 * LANDING_GROUPS, which is the order the hub renders.
 */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Main tools",
    links: [
      { href: CORE_RELATED.home.href, label: CORE_RELATED.home.short },
      { href: CORE_RELATED.decode.href, label: CORE_RELATED.decode.short },
      { href: TOOLS_PATH, label: "All tools" },
    ],
  },
  ...LANDING_GROUPS.map((group) => ({
    title: group.title,
    links: group.slugs.map((slug: LandingSlug) => ({
      href: landingPath(slug),
      label: LANDINGS[slug].short,
    })),
  })),
];
