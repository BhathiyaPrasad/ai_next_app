import { NextRequest } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
	try {
		const { messages } = await req.json();
		if (!Array.isArray(messages)) {
			return new Response(JSON.stringify({ error: "Invalid body: messages[] required" }), { status: 400 });
		}

		const apiKey = process.env.OPENAI_API_KEY;
		if (!apiKey) {
			return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY" }), { status: 500 });
		}

		const client = new OpenAI({ apiKey });

		const completion = await client.chat.completions.create({
			model: "gpt-4o-mini",
			messages,
			stream: true,
		});

		const encoder = new TextEncoder();
		const stream = new ReadableStream<Uint8Array>({
			async start(controller) {
				try {
					for await (const chunk of completion) {
						const content = chunk.choices?.[0]?.delta?.content ?? "";
						if (content) {
							controller.enqueue(encoder.encode(content));
						}
					}
					controller.close();
				} catch (err) {
					controller.error(err);
				}
			},
		});

		return new Response(stream, {
			headers: {
				"Content-Type": "text/plain; charset=utf-8",
				"Cache-Control": "no-store",
			},
		});
	} catch (error) {
		return new Response(JSON.stringify({ error: "Bad Request" }), { status: 400 });
	}
}
