"use server";

import { getCurrentUser } from "@/lib/dal";
import { connectDB } from "@/lib/mongodb";
import { isValidInviteCode } from "@/lib/invite";
import { Expense } from "@/models/Expense";
import { User } from "@/models/User";

export type JoinSharedState = { ok?: boolean; error?: string; moved?: number } | undefined;

/** Switch the signed-in personal account to the shared ledger (needs the invite code). */
export async function joinSharedLedger(_state: JoinSharedState, formData: FormData): Promise<JoinSharedState> {
  const user = await getCurrentUser();
  if (!user) return { error: "請先登入" };
  if (user.ledger === "shared") return { ok: true, moved: 0 };

  const code = String(formData.get("code") ?? "").trim();
  if (!code) return { error: "請輸入驗證碼" };
  if (!isValidInviteCode(code)) return { error: "驗證碼錯誤" };

  // Personal expenses stay private unless the user explicitly chose to bring them along.
  const moveExisting = formData.get("moveExisting") === "on";

  try {
    await connectDB();
    let moved = 0;
    if (moveExisting) {
      const res = await Expense.updateMany({ userId: user.id, ledger: "personal" }, { $set: { ledger: "shared" } });
      moved = res.modifiedCount;
    }
    await User.updateOne({ _id: user.id }, { $set: { ledger: "shared" } });
    return { ok: true, moved };
  } catch (err) {
    console.error("Join shared ledger error:", err);
    return { error: "加入失敗，請稍後再試" };
  }
}
