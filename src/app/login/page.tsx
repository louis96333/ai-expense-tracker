import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthLanding } from "@/components/AuthLanding";

export const metadata: Metadata = { title: "登入 · AI 記帳本" };

export default function LoginPage() {
  return (
    <AuthLanding>
      <AuthForm mode="login" />
    </AuthLanding>
  );
}
