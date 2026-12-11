"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { clearApiKey, maskApiKey, setApiKey, useApiKey } from "@/lib/api-key";

/** Bottom sheet: enter / replace / remove the user's own OpenAI API key (BYOK). */
export function ApiKeySheet({ onClose, onSaved }: { onClose: () => void; onSaved?: () => void }) {
  const saved = useApiKey();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const key = value.trim();
    if (!key.startsWith("sk-") || key.length < 20 || /\s/.test(key)) {
      setError("格式不正確，OpenAI API Key 應以 sk- 開頭");
      return;
    }
    try {
      setApiKey(key);
    } catch {
      setError("無法儲存，請確認瀏覽器允許網站資料儲存");
      return;
    }
    onSaved?.();
    onClose();
  }

  // Portal to <body>: the header's backdrop-blur would otherwise trap `position: fixed` inside it.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/30 backdrop-blur-[2px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apikey-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-white px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3 text-zinc-900 shadow-float"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-200" />
        <h2 id="apikey-title" className="text-xl font-bold tracking-tight">
          🔑 OpenAI API Key
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          AI 記帳使用你自己的 OpenAI 金鑰，費用由你的 OpenAI 帳號支付。可到{" "}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent underline underline-offset-2"
          >
            OpenAI 後台
          </a>{" "}
          建立。
        </p>

        {saved && (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-zinc-50 px-4 py-3 ring-1 ring-black/5">
            <div className="min-w-0">
              <p className="text-xs text-zinc-400">目前使用</p>
              <p className="truncate font-mono text-sm text-zinc-800">{maskApiKey(saved)}</p>
            </div>
            <button
              type="button"
              onClick={() => clearApiKey()}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-red-600 active:bg-red-50"
            >
              移除
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="apikey-input" className="px-1 text-sm font-medium text-zinc-600">
              {saved ? "更換金鑰" : "金鑰"}
            </label>
            <input
              id="apikey-input"
              type="password"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
              placeholder="sk-..."
              aria-invalid={!!error}
              className={`h-14 rounded-2xl bg-zinc-100 px-4 font-mono text-[16px] placeholder:text-zinc-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                error ? "ring-2 ring-red-400 focus:ring-red-500" : "focus:ring-accent"
              }`}
            />
            {error && <p className="px-1 text-sm text-red-600">{error}</p>}
          </div>

          <p className="px-1 text-xs text-zinc-400">
            金鑰只會存在這個瀏覽器，記帳時直接轉送給 OpenAI，伺服器不會保存。登出時會自動清除。
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onClose} className="h-12 rounded-2xl bg-zinc-100 font-medium text-zinc-700 active:bg-zinc-200">
              取消
            </button>
            <button
              type="submit"
              disabled={!value.trim()}
              className="h-12 rounded-2xl bg-accent font-semibold text-white shadow-accent transition active:bg-accent-strong disabled:opacity-50 disabled:shadow-none"
            >
              儲存
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
