import { NextRequest } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const rawTopic = searchParams.get("topic") || "";
    const topic = rawTopic.trim();

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY" }), { status: 500 });
    }

    const client = new OpenAI({ apiKey });

    const system = "You are a world-class motivational quote writer. Generate short, original quotes (1–2 sentences). Avoid cliches, hashtags, emojis, and famous attributions. Keep it fresh, crisp, and inspiring.";
    const user = topic
        ? `Write an original motivational quote about: ${topic}. Return only the quote text, no author name or quotes.`
        : "Write an original motivational quote. Return only the quote text, no author name or quotes.";

    try {
        const completion = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: system },
                { role: "user", content: user },
            ],
            temperature: 0.9,
        });

        const text = (completion.choices?.[0]?.message?.content || "").trim();
        if (!text) {
            return new Response(JSON.stringify({ error: "No content" }), { status: 502 });
        }

        return Response.json(
            { text, author: "AI" },
            { headers: { "Cache-Control": "no-store" } }
        );
    } catch (err) {
        return new Response(JSON.stringify({ error: "Generation failed" }), { status: 500 });
    }
}
