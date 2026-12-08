import { LandingPage } from "@/components/landing/LandingPage";
import { buildLandingMetadata } from "@/lib/landings";

export const metadata = buildLandingMetadata("jpg-to-base64");

export default function Page() {
  return <LandingPage slug="jpg-to-base64" />;
}
