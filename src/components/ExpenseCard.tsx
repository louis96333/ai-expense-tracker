import { CATEGORY_ICON, CATEGORY_TINT, formatAmount, type ExpenseItem } from "@/lib/expense";

function Field({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <p className="truncate">
      {label}：{value}
    </p>
  );
}

export function ExpenseCard({
  item,
  showRecorder,
  onEdit,
}: {
  item: ExpenseItem;
  showRecorder: boolean;
  onEdit?: (item: ExpenseItem) => void;
}) {
  const editable = item.canEdit && !!onEdit;
  return (
    <div
      className={`relative flex gap-3 rounded-3xl bg-white p-4 shadow-card ring-1 ring-black/5 ${
        editable ? "transition active:scale-[0.99] active:bg-zinc-50" : ""
      }`}
    >
      {/* Whole card is tappable via a full-size button (a <button> can't wrap the headings below). */}
      {editable && (
        <button
          type="button"
          onClick={() => onEdit(item)}
          aria-label={`編輯 ${item.description}`}
          className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      )}
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${CATEGORY_TINT[item.category] ?? "bg-zinc-100"}`}
      >
        {CATEGORY_ICON[item.category] ?? "📦"}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="truncate font-semibold text-zinc-900">{item.description}</h3>
          <span className="shrink-0 font-mono font-semibold tabular-nums text-zinc-900">
            -{formatAmount(item.amount, item.currency)}
          </span>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-[13px] text-zinc-500">
          <Field label="分類" value={item.category} />
          <Field label="店家" value={item.merchant} />
          <Field label="付款人" value={item.payer} />
          <Field label="備註" value={item.note} />
        </div>
        {showRecorder && (
          <div className="mt-2.5 flex items-center gap-1.5 border-t border-zinc-100 pt-2.5 text-xs text-zinc-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent">
              {item.recordedBy.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <span className="font-medium text-zinc-700">{item.recordedBy}</span> 記錄
            </span>
          </div>
        )}
      </div>
      {editable && (
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0 self-center text-zinc-300" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      )}
    </div>
  );
}
