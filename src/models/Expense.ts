import { Schema, deleteModel, model, models, type InferSchemaType } from "mongoose";

// One document per expense, so we can query by day / month directly.
const ExpenseSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true }, // who recorded it
    // Which ledger it belongs to. Set when recorded; personal → shared only if the user opts in when joining.
    ledger: { type: String, enum: ["personal", "shared"], required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    category: { type: String, required: true },
    merchant: { type: String, default: null },
    payer: { type: String, default: null },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    note: { type: String, default: null },
    sourceText: { type: String, required: true }, // the text the user typed
    model: { type: String, required: true },
  },
  { timestamps: true }
);

ExpenseSchema.index({ userId: 1, date: 1 });

export type ExpenseDoc = InferSchemaType<typeof ExpenseSchema>;

// In dev, hot reload would keep a stale cached model (and silently drop new fields), so re-register it.
if (process.env.NODE_ENV !== "production" && models.Expense) deleteModel("Expense");

export const Expense = models.Expense || model("Expense", ExpenseSchema);
