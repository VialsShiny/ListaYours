import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legal } from "@/content/voice-legal";

export const metadata: Metadata = { title: legal.privacy.title };

export default function PolitiqueDeConfidentialitePage() {
  return <LegalPage {...legal.privacy} />;
}
