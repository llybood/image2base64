import { LandingPage } from "@/components/landing/LandingPage";
import { buildLandingMetadata } from "@/lib/landings";

export const metadata = buildLandingMetadata("image-to-base64-python");

export default function Page() {
  return <LandingPage slug="image-to-base64-python" />;
}
