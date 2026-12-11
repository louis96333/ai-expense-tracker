This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## OpenAI API Key（BYOK）

AI 記帳採用 BYOK（Bring Your Own Key）模式：每位使用者在右上角選單的「🔑 OpenAI API Key」輸入自己的金鑰。
金鑰只存在使用者的瀏覽器（localStorage），每次記帳時以 `X-OpenAI-Key` header 送到 `/api/analyze`，
伺服器只用它呼叫 OpenAI，不會儲存或記錄。登出（或登入過期）時會自動從瀏覽器清除。伺服器端不需要設定 `OPENAI_API_KEY`
（`OPENAI_MODEL` 仍可用來指定模型，預設 `gpt-4o-mini`）。

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
