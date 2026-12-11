import { Schema, deleteModel, model, models, type InferSchemaType } from "mongoose";

export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

// personal: only sees their own expenses. shared: sees the shared ledger (needs the invite code).
export const LEDGERS = ["personal", "shared"] as const;
export type Ledger = (typeof LEDGERS)[number];

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // bcrypt hash; excluded from queries unless asked for with .select("+password")
    password: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ROLES, default: "user" },
    ledger: { type: String, enum: LEDGERS, required: true },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

// In dev, hot reload would keep a stale cached model, so re-register it.
if (process.env.NODE_ENV !== "production" && models.User) deleteModel("User");

export const User = models.User || model("User", UserSchema);
