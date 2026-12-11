"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CATEGORIES, CATEGORY_ICON, CATEGORY_TINT, type ExpenseItem } from "@/lib/expense";
import { apiFetch } from "@/lib/api-client";

type Props = {
  item: ExpenseItem;
  onClose: () => void;
  onSaved: (item: ExpenseItem) => void;
  onDeleted: (item: ExpenseItem) => void;
};

/** Bottom sheet to edit or delete one expense. The server re-checks permission on every call. */
export function EditExpenseSheet({ item, onClose, onSaved, onDeleted }: Props) {
  const [form, setForm] = useState({
    description: item.description,
    amount: String(item.amount),
    currency: item.currency,
    category: item.category,
    date: item.date,
    merchant: item.merchant ?? "",
    payer: item.payer ?? "",
    note: item.note ?? "",
  });
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError(null); // editing clears the last error
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    setError(null);
    try {
      const { expense } = await apiFetch<{ expense: ExpenseItem }>(`/api/expenses/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      onSaved(expense);
    } catch (err) {
      setError(err instanceof Error ? err.message : "儲存失敗");
      setBusy(null);
    }
  }

  async function remove() {
    setBusy("delete");
    setError(null);
    try {
      await apiFetch(`/api/expenses/${item.id}`, { method: "DELETE" });
      onDeleted(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : "刪除失敗");
      setBusy(null);
      setConfirmDelete(false);
    }
  }

  const input =
    "h-12 w-full rounded-2xl bg-zinc-100 px-4 text-[16px] text-zinc-900 placeholder:text-zinc-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent";

  // Portal to <body> so `position: fixed` isn't trapped by an ancestor's backdrop-filter.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/30 backdrop-blur-[2px]" onClick={() => !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-white text-zinc-900 shadow-float"
      >
        <div className="px-5 pt-3">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200" />
          <div className="flex items-center justify-between">
            <h2 id="edit-title" className="text-xl font-bold tracking-tight">
              編輯記帳
            </h2>
            <button onClick={onClose} disabled={!!busy} aria-label="關閉" className="rounded-full p-2 text-zinc-400 active:bg-zinc-100">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>

        <form id="edit-expense" onSubmit={save} className="flex flex-col gap-4 overflow-y-auto px-5 pb-4 pt-3">
          {error && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
              {error}
            </p>
          )}

          <Labeled label="項目">
            <input className={input} value={form.description} onChange={(e) => set("description")(e.target.value)} maxLength={50} required />
          </Labeled>

          <div className="grid grid-cols-[1fr_6rem] gap-3">
            <Labeled label="金額">
              <input
                className={`${input} font-mono tabular-nums`}
                inputMode="decimal"
                value={form.amount}
                onChange={(e) => set("amount")(e.target.value.replace(/[^\d.]/g, ""))}
                required
              />
            </Labeled>
            <Labeled label="幣別">
              <input
                className={`${input} uppercase`}
                value={form.currency}
                onChange={(e) => set("currency")(e.target.value.toUpperCase().slice(0, 3))}
                autoCapitalize="characters"
                required
              />
            </Labeled>
          </div>

          <fieldset>
            <legend className="mb-1.5 px-1 text-sm font-medium text-zinc-600">分類</legend>
            <div className="grid grid-cols-4 gap-2" role="radiogroup">
              {CATEGORIES.map((c) => {
                const active = form.category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => set("category")(c)}
                    className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-xs transition ${
                      active ? "bg-accent-soft font-semibold text-accent ring-2 ring-accent" : "bg-zinc-50 text-zinc-600 ring-1 ring-black/5"
                    }`}
                  >
                    <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-base ${CATEGORY_TINT[c]}`}>
                      {CATEGORY_ICON[c]}
                    </span>
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Labeled label="日期">
            <input type="date" className={input} value={form.date} onChange={(e) => set("date")(e.target.value)} required />
          </Labeled>

          <div className="grid grid-cols-2 gap-3">
            <Labeled label="店家">
              <input className={input} value={form.merchant} onChange={(e) => set("merchant")(e.target.value)} maxLength={50} placeholder="選填" />
            </Labeled>
            <Labeled label="付款人">
              <input className={input} value={form.payer} onChange={(e) => set("payer")(e.target.value)} maxLength={30} placeholder="選填" />
            </Labeled>
          </div>

          <Labeled label="備註">
            <input className={input} value={form.note} onChange={(e) => set("note")(e.target.value)} maxLength={100} placeholder="選填" />
          </Labeled>
        </form>

        {/* Actions */}
        <div className="border-t border-zinc-100 px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3">
          {confirmDelete ? (
            <div className="flex flex-col gap-2">
              <p className="text-center text-sm text-zinc-600">確定要刪除「{item.description}」嗎？刪除後無法復原。</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={!!busy}
                  className="h-12 rounded-2xl bg-zinc-100 font-medium text-zinc-700 active:bg-zinc-200"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={remove}
                  disabled={!!busy}
                  className="flex h-12 items-center justify-center rounded-2xl bg-red-600 font-semibold text-white active:bg-red-700 disabled:opacity-60"
                >
                  {busy === "delete" ? <Spinner /> : "確定刪除"}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[auto_1fr] gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={!!busy}
                className="h-12 rounded-2xl bg-red-50 px-5 font-medium text-red-600 active:bg-red-100"
              >
                刪除
              </button>
              <button
                type="submit"
                form="edit-expense"
                disabled={!!busy}
                className="flex h-12 items-center justify-center rounded-2xl bg-accent font-semibold text-white shadow-accent transition active:bg-accent-strong disabled:opacity-60"
              >
                {busy === "save" ? <Spinner /> : "儲存"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="px-1 text-sm font-medium text-zinc-600">{label}</span>
      {children}
    </label>
  );
}

function Spinner() {
  return <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}
