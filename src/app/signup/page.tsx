import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthLanding } from "@/components/AuthLanding";

export const metadata: Metadata = { title: "註冊 · AI 記帳本" };

export default function SignupPage() {
  return (
    <AuthLanding>
      <AuthForm mode="signup" />
    </AuthLanding>
  );
}
