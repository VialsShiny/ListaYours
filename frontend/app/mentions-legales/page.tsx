import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { legal } from "@/content/voice-legal";

export const metadata: Metadata = { title: legal.mentions.title };

export default function MentionsLegalesPage() {
  return <LegalPage {...legal.mentions} />;
}
