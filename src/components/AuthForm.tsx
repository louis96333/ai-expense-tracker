"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { login, signup, type AuthFormState } from "@/app/actions/auth";

type Mode = "login" | "signup";

const LEDGER_OPTIONS = [
  { value: "personal", icon: "👤", title: "個人記帳", desc: "只有自己看得到" },
  { value: "shared", icon: "👥", title: "共同記帳", desc: "需要邀請驗證碼" },
] as const;

export function AuthForm({ mode }: { mode: Mode }) {
  // Fields edited since the last submit: their error message is hidden as soon as the user types.
  const [edited, setEdited] = useState<ReadonlySet<string>>(new Set());
  const [state, action, pending] = useActionState<AuthFormState, FormData>((prev, formData) => {
    setEdited(new Set()); // new submit → show whatever errors come back
    return (mode === "login" ? login : signup)(prev, formData);
  }, undefined);
  const errorFor = (field: keyof NonNullable<NonNullable<AuthFormState>["errors"]>) =>
    edited.has(field) ? undefined : state?.errors?.[field];
  const markEdited = (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name;
    if (name && !edited.has(name)) setEdited(new Set(edited).add(name));
  };
  const isSignup = mode === "signup";
  const [ledger, setLedger] = useState<"personal" | "shared">("personal");
  // React resets uncontrolled inputs after a form action. Name/email come back from the
  // server via defaultValue; password and code are kept here in the browser instead,
  // so the server never has to send the password back.
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  return (
    <div className="rounded-[28px] bg-white p-5 shadow-float ring-1 ring-black/5 sm:p-7">
      {/* 登入 / 註冊 tabs: real links, so each has its own URL */}
      <nav className="mb-6 grid grid-cols-2 rounded-full bg-zinc-100 p-1 text-sm" aria-label="登入或註冊">
        {([
          ["login", "/login", "登入"],
          ["signup", "/signup", "註冊"],
        ] as const).map(([m, href, label]) => (
          <Link
            key={m}
            href={href}
            aria-current={mode === m ? "page" : undefined}
            className={`rounded-full py-2 text-center transition-colors ${
              mode === m ? "bg-white font-semibold text-zinc-900 shadow-card" : "text-zinc-500"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <h2 className="text-2xl font-bold tracking-tight">{isSignup ? "建立你的帳號" : "歡迎回來"}</h2>
      <p className="mb-6 mt-1 text-sm text-zinc-500">
        {isSignup ? "30 秒完成註冊，馬上用一句話記帳。" : "登入後繼續記帳。"}
      </p>

      <form action={action} onChange={markEdited} className="flex flex-col gap-4" noValidate>
        {isSignup && (
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 px-1 text-sm font-medium text-zinc-600">記帳方式</legend>
            <input type="hidden" name="ledger" value={ledger} />
            <div className="grid grid-cols-2 gap-2" role="radiogroup">
              {LEDGER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={ledger === opt.value}
                  onClick={() => setLedger(opt.value)}
                  className={`flex flex-col items-start rounded-2xl p-3 text-left transition-colors ${
                    ledger === opt.value ? "bg-accent-soft ring-2 ring-accent" : "bg-zinc-50 ring-1 ring-black/5"
                  }`}
                >
                  <span className="text-lg">{opt.icon}</span>
                  <span className="mt-1 font-semibold text-zinc-900">{opt.title}</span>
                  <span className="text-xs text-zinc-500">{opt.desc}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {isSignup && (
          <Field
            label="名稱"
            name="name"
            autoComplete="nickname"
            defaultValue={state?.values?.name}
            error={errorFor("name")}
          />
        )}
        <Field
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          defaultValue={state?.values?.email}
          error={errorFor("email")}
        />
        <Field
          label="密碼"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          placeholder={isSignup ? "至少 8 個字元" : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errorFor("password")}
        />
        {isSignup && ledger === "shared" && (
          <Field
            label="驗證碼"
            name="code"
            autoComplete="off"
            autoCapitalize="none"
            placeholder="請輸入邀請驗證碼"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            error={errorFor("code")}
          />
        )}

        {state?.message && edited.size === 0 && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-1 flex h-14 items-center justify-center rounded-2xl bg-accent font-semibold text-white shadow-accent transition active:scale-[0.98] active:bg-accent-strong disabled:opacity-60"
        >
          {pending ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : isSignup ? (
            "註冊"
          ) : (
            "登入"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-zinc-500">
        {isSignup ? "已經有帳號了？" : "還沒有帳號？"}
        <Link href={isSignup ? "/login" : "/signup"} className="ml-1 font-semibold text-accent">
          {isSignup ? "登入" : "註冊"}
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  name,
  error,
  ...props
}: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `field-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="px-1 text-sm font-medium text-zinc-600">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-13 rounded-2xl bg-zinc-50 px-4 text-[16px] text-zinc-900 placeholder:text-zinc-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
          error ? "ring-2 ring-red-400 focus:ring-red-500" : "ring-1 ring-black/5 focus:ring-accent"
        }`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="px-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
