import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Reserved: if a "?url=" prefill feature is ever added, those URLs
        // become near-duplicate permutations of this page.
        disallow: ["/*?url="],
      },
    ],
    // No `Host:` line: only Yandex ever consumed it, and an unverifiable
    // host directive is one more thing a crawler can disagree with.
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
