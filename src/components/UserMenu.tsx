"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { logout } from "@/app/actions/auth";
import { JoinSharedSheet } from "./JoinSharedSheet";
import { clearApiKey, useApiKey } from "@/lib/api-key";

type MenuUser = { name: string; email: string; ledger: "personal" | "shared" };

/** Avatar button that opens a small menu with the account info, API key, 加入共同記帳本 and 登出. */
export function UserMenu({ user, onOpenApiKey }: { user: MenuUser; onOpenApiKey: () => void }) {
  const apiKey = useApiKey();
  const [open, setOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeJoin = useCallback(() => setJoining(false), []);

  // Close when tapping anywhere outside the menu.
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="帳號選單"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2f86ea] to-[#174f9e] text-sm font-semibold text-white shadow-card ring-2 ring-white"
      >
        {user.name.slice(0, 1).toUpperCase()}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-30 w-60 overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-black/5">
          <div className="border-b border-zinc-100 px-4 py-3">
            <p className="truncate font-semibold text-zinc-900">{user.name}</p>
            <p className="truncate text-xs text-zinc-400">{user.email}</p>
          </div>
          <button
            onClick={() => {
              setOpen(false);
              onOpenApiKey();
            }}
            className="flex w-full items-center justify-between border-b border-zinc-100 px-4 py-3 text-left text-sm text-zinc-800 active:bg-zinc-50"
          >
            <span>🔑 OpenAI API Key</span>
            <span className={`text-xs ${apiKey ? "text-emerald-600" : "text-amber-600"}`}>{apiKey ? "已設定" : "未設定"}</span>
          </button>
          {user.ledger === "personal" && (
            <button
              onClick={() => {
                setOpen(false);
                setJoining(true);
              }}
              className="w-full border-b border-zinc-100 px-4 py-3 text-left text-sm text-zinc-800 active:bg-zinc-50"
            >
              👥 加入共同記帳本
            </button>
          )}
          <form action={logout} onSubmit={() => clearApiKey()}>
            <button type="submit" className="w-full px-4 py-3 text-left text-sm text-red-600 active:bg-red-50">
              登出
            </button>
          </form>
        </div>
      )}
      {joining && <JoinSharedSheet onClose={closeJoin} />}
    </div>
  );
}
