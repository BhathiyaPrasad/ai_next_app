This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, set your environment variable for OpenAI:

```bash
# PowerShell (current session)
$env:OPENAI_API_KEY="sk-your-key"
# bash/zsh (current session)
export OPENAI_API_KEY="sk-your-key"
```

Alternatively, create a `.env.local` file in the project root with:

```bash
OPENAI_API_KEY=sk-your-key
```

Then run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Python Backend (FastAPI)

1) Install and run:

```bash
cd backend
python -m venv .venv
# Windows PowerShell
. .venv/ScriptS/Activate.ps1
# Or bash
source .venv/bin/activate
pip install -r requirements.txt

# set your key in this shell
export OPENAI_API_KEY="sk-your-key"

uvicorn backend.main:app --reload --port 8000
```

2) Frontend env (optional—defaults to http://localhost:8000):

```bash
export NEXT_PUBLIC_API_BASE_URL="http://localhost:8000"
```

The frontend fetches quotes from `${NEXT_PUBLIC_API_BASE_URL}/api/quotes`.

## What’s Included

- API route at `src/app/api/chat/route.ts` that streams responses from OpenAI
- Minimal chat UI in `src/app/page.tsx` with streaming display
- Tailwind CSS, TypeScript, App Router, `@/*` import alias

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
