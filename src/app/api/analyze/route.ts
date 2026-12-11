import OpenAI from "openai";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Expense } from "@/models/Expense";
import { CATEGORIES, todayKey } from "@/lib/expense";
import { toExpenseItem } from "@/lib/expense-server";
import { getCurrentUser } from "@/lib/dal";

// Server-only: the API key never reaches the browser.
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

// Structured output schema: OpenAI guarantees the reply matches this shape.
const expenseSchema = {
  type: "object",
  additionalProperties: false,
  required: ["items", "summary"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["description", "amount", "currency", "category", "merchant", "payer", "date", "note"],
        properties: {
          description: { type: "string", description: "簡短的消費項目標題，例如「午餐 牛肉麵」" },
          amount: { type: "number", description: "金額，正數" },
          currency: { type: "string", description: "ISO 貨幣代碼，未提及時預設 TWD" },
          category: { type: "string", enum: CATEGORIES },
          merchant: { type: ["string", "null"], description: "店家或地點名稱，未提及則為 null" },
          payer: { type: ["string", "null"], description: "付款人姓名，未提及則為 null" },
          date: { type: ["string", "null"], description: "YYYY-MM-DD，未提及則為 null" },
          note: { type: ["string", "null"], description: "其他補充資訊，例如和誰一起，沒有則為 null" },
        },
      },
    },
    summary: { type: "string", description: "一句話總結這段文字中的花費" },
  },
};

type AnalysisResult = {
  items: {
    description: string;
    amount: number;
    currency: string;
    category: string;
    merchant: string | null;
    payer: string | null;
    date: string | null;
    note: string | null;
  }[];
  summary: string;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "請先登入" }, { status: 401 });

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "OPENAI_API_KEY is not set" }, { status: 500 });
  }

  let text: unknown;
  try {
    ({ text } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (typeof text !== "string" || !text.trim()) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }

  const today = todayKey();

  // 1. Ask OpenAI to extract expenses from the text
  let result: AnalysisResult;
  try {
    const response = await openai.responses.create({
      model: MODEL,
      instructions:
        `你是多人記帳助手。從使用者的文字中找出所有花費，逐筆拆成項目。` +
        `今天是 ${today}，請把「昨天」「上週五」等相對日期換算成實際日期；` +
        `文字中沒有提到任何日期或時間點時，date 一律回傳 null（系統會當作今天），不要自行猜測。` +
        `記帳的使用者名稱是「${user.name}」，文字中的「我」就是這位使用者，付款人請填入這個名稱。` +
        `店家：填入文字中提到的店名或消費地點（如「牛肉麵」「保齡球館」）。` +
        `備註：填入同行者、場合等補充資訊（如「跟朋友一起用餐」）。` +
        `若文字中沒有任何花費，items 回傳空陣列。`,
      input: text,
      text: {
        format: { type: "json_schema", name: "expense_analysis", strict: true, schema: expenseSchema },
      },
    });
    result = JSON.parse(response.output_text);
  } catch (err) {
    console.error("OpenAI API error:", err);
    const message = err instanceof Error ? err.message : "OpenAI request failed";
    return NextResponse.json({ error: `OpenAI: ${message}` }, { status: 502 });
  }

  if (result.items.length === 0) {
    return NextResponse.json({ expenses: [], summary: result.summary });
  }

  // 2. Save each expense to MongoDB (no date mentioned → today)
  try {
    await connectDB();
    const docs = await Expense.insertMany(
      result.items.map((item) => ({
        ...item,
        userId: user.id,
        ledger: user.ledger,
        date: item.date && DATE_RE.test(item.date) ? item.date : today,
        sourceText: text,
        model: MODEL,
      }))
    );
    return NextResponse.json({ expenses: docs.map((d) => toExpenseItem(d, user.name, true)), summary: result.summary });
  } catch (err) {
    console.error("MongoDB error:", err);
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json({ error: `儲存失敗（MongoDB: ${message}）` }, { status: 500 });
  }
}
