import { LandingPage } from "@/components/landing/LandingPage";
import { buildLandingMetadata } from "@/lib/landings";

export const metadata = buildLandingMetadata("base64-decoder");

export default function Page() {
  return <LandingPage slug="base64-decoder" />;
}
