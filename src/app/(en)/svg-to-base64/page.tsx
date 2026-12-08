import { LandingPage } from "@/components/landing/LandingPage";
import { buildLandingMetadata } from "@/lib/landings";

export const metadata = buildLandingMetadata("svg-to-base64");

export default function Page() {
  return <LandingPage slug="svg-to-base64" />;
}
