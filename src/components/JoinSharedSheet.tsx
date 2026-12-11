"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { joinSharedLedger, type JoinSharedState } from "@/app/actions/ledger";

/** Bottom sheet: enter the invite code to switch this personal account to the shared ledger. */
export function JoinSharedSheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState(""); // controlled, so it survives the action's form reset
  const [edited, setEdited] = useState(false); // typed since the last submit → hide the old error
  const [state, action, pending] = useActionState<JoinSharedState, FormData>(async (prev, formData) => {
    setEdited(false);
    const result = await joinSharedLedger(prev, formData);
    // Re-render the page with the new ledger; the app remounts and loads the shared data.
    if (result?.ok) router.refresh();
    return result;
  }, undefined);

  const error = edited ? undefined : state?.error;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Portal to <body>: the header's backdrop-blur would otherwise trap `position: fixed` inside it.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/30 backdrop-blur-[2px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-white px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3 text-zinc-900 shadow-float"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-200" />
        <h2 id="join-title" className="text-xl font-bold tracking-tight">
          👥 加入共同記帳本
        </h2>
        <p className="mt-1 text-sm text-zinc-500">輸入邀請驗證碼後，你就會和其他成員共用同一本帳。</p>

        <form action={action} className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="join-code" className="px-1 text-sm font-medium text-zinc-600">
              驗證碼
            </label>
            <input
              id="join-code"
              name="code"
              autoComplete="off"
              autoCapitalize="none"
              autoFocus
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setEdited(true);
              }}
              placeholder="請輸入邀請驗證碼"
              aria-invalid={!!error}
              className={`h-14 rounded-2xl bg-zinc-100 px-4 text-[16px] placeholder:text-zinc-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                error ? "ring-2 ring-red-400 focus:ring-red-500" : "focus:ring-accent"
              }`}
            />
            {error && <p className="px-1 text-sm text-red-600">{error}</p>}
          </div>

          <label className="flex items-start gap-3 rounded-2xl bg-zinc-50 p-4 ring-1 ring-black/5">
            <input type="checkbox" name="moveExisting" className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
            <span className="text-sm">
              <span className="font-semibold text-zinc-900">把我目前的個人記帳一起移過去</span>
              <span className="mt-0.5 block text-zinc-500">
                勾選後其他成員會看得到這些記帳。不勾選的話，它們會保留在資料庫，但加入後不會顯示。
              </span>
            </span>
          </label>

          <p className="px-1 text-xs text-zinc-400">加入後無法改回個人記帳本。</p>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onClose} className="h-12 rounded-2xl bg-zinc-100 font-medium text-zinc-700 active:bg-zinc-200">
              取消
            </button>
            <button
              type="submit"
              disabled={pending || !code.trim()}
              className="flex h-12 items-center justify-center rounded-2xl bg-accent font-semibold text-white shadow-accent transition active:bg-accent-strong disabled:opacity-50 disabled:shadow-none"
            >
              {pending ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                "加入"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
