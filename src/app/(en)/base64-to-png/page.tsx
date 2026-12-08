import { LandingPage } from "@/components/landing/LandingPage";
import { buildLandingMetadata } from "@/lib/landings";

export const metadata = buildLandingMetadata("base64-to-png");

export default function Page() {
  return <LandingPage slug="base64-to-png" />;
}
