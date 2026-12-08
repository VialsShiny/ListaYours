import type { Metadata } from "next";
import { voice } from "@/content/voice";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata: Metadata = { title: voice.auth.register.title };

export default function RegisterPage() {
  return <AuthPage mode="register" />;
}
