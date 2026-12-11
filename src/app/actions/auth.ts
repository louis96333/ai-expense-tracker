"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { createSession, deleteSession } from "@/lib/session";
import { User, type Ledger } from "@/models/User";
import { isValidInviteCode } from "@/lib/invite";

export type AuthFormState =
  | {
      errors?: { email?: string; password?: string; name?: string; code?: string };
      message?: string;
      values?: { email?: string; name?: string; ledger?: Ledger }; // re-fill the form after an error
    }
  | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim();
  // Anything other than "shared" is a personal account, so a tampered value can't skip the code.
  const ledger: Ledger = formData.get("ledger") === "shared" ? "shared" : "personal";
  const values = { email, name, ledger };

  const errors: NonNullable<AuthFormState>["errors"] = {};
  if (!name) errors.name = "請輸入名稱";
  else if (name.length > 30) errors.name = "名稱最多 30 個字";
  if (!EMAIL_RE.test(email)) errors.email = "請輸入有效的 Email";
  if (password.length < 8) errors.password = "密碼至少 8 個字元";
  // Only the shared ledger needs the invite code.
  if (ledger === "shared") {
    if (!code) errors.code = "請輸入驗證碼";
    else if (!isValidInviteCode(code)) errors.code = "驗證碼錯誤";
  }
  if (Object.keys(errors).length) return { errors, values };

  let user;
  try {
    await connectDB();
    // role is never taken from the form: everyone signs up as "user".
    user = await User.create({ email, name, password: await bcrypt.hash(password, 10), role: "user", ledger });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      return { errors: { email: "這個 Email 已經註冊過了" }, values };
    }
    console.error("Signup error:", err);
    return { message: "註冊失敗，請稍後再試", values };
  }

  await createSession(String(user._id), user.role);
  redirect("/");
}

export async function login(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const values = { email };

  if (!email || !password) return { message: "請輸入 Email 和密碼", values };

  let user;
  try {
    await connectDB();
    user = await User.findOne({ email }).select("+password");
  } catch (err) {
    console.error("Login error:", err);
    return { message: "登入失敗，請稍後再試", values };
  }

  // Same message either way, so the form doesn't reveal which emails are registered.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return { message: "Email 或密碼錯誤", values };
  }

  await createSession(String(user._id), user.role);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
