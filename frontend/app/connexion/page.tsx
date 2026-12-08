import type { Metadata } from "next";
import { voice } from "@/content/voice";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: voice.auth.login.title };

export default function LoginPage() {
  return <AuthPage mode="login" />;
}
