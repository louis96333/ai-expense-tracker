import "server-only";
import { Types, isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import { getSession } from "./session";
import { User, type Ledger } from "@/models/User";

// Data Access Layer: the one place that turns the session cookie into a verified user.

export type CurrentUser = { id: string; email: string; name: string; role: string; ledger: Ledger };

/** The signed-in user, or null. Checks the database so deleted users lose access. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();
  if (!session?.userId || !isValidObjectId(session.userId)) return null;

  await connectDB();
  const user = await User.findById(session.userId).lean<{
    _id: unknown;
    email: string;
    name: string;
    role: string;
    ledger: Ledger;
  }>();
  if (!user) return null;
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    ledger: user.ledger,
  };
}

/**
 * MongoDB filter for the expenses this user may see.
 * Uses a real ObjectId so it also works in aggregate() (which doesn't cast types).
 */
export function visibleExpensesFilter(user: CurrentUser) {
  return user.ledger === "personal"
    ? { ledger: "personal", userId: new Types.ObjectId(user.id) }
    : { ledger: "shared" };
}
