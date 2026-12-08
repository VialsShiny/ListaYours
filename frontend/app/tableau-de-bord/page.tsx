import type { Metadata } from "next";
import { voice } from "@/content/voice";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = { title: voice.dashboard.title };

export default function DashboardPage() {
  return <DashboardView />;
}
