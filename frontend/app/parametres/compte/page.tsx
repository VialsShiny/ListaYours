import type { Metadata } from "next";
import { voice } from "@/content/voice";
import { AccountView } from "@/components/account/AccountView";

export const metadata: Metadata = { title: voice.account.title };

export default function AccountPage() {
  return <AccountView />;
}
