"use client";

import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

type Quote = { text: string; author: string };

export default function Home() {
	const [quote, setQuote] = useState<Quote | null>(null);
	const [loading, setLoading] = useState(false);
	const [copied, setCopied] = useState(false);
	const [topic, setTopic] = useState("");

	async function fetchQuote() {
		setLoading(true);
		setCopied(false);
		try {
			const qs = topic.trim() ? `?topic=${encodeURIComponent(topic.trim())}` : "";
			const res = await fetch(`${API_BASE}/api/quotes${qs}`, { cache: "no-store" });
			if (!res.ok) throw new Error("Failed to load quote");
			const data = (await res.json()) as Quote;
			setQuote(data);
		} finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		fetchQuote();
	}, []);

	async function handleCopy() {
		if (!quote) return;
		await navigator.clipboard.writeText(`"${quote.text}" — ${quote.author}`);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	}

	function handleTweet() {
		if (!quote) return;
		const text = encodeURIComponent(`"${quote.text}" — ${quote.author}`);
		const url = `https://twitter.com/intent/tweet?text=${text}`;
		window.open(url, "_blank");
	}

	return (
		<div className="min-h-screen w-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center px-4 py-10">
			<main className="w-full max-w-2xl">
				<div className="mb-8 text-center">
					<h1 className="text-white/90 text-3xl md:text-4xl font-semibold tracking-tight">Motivation, on demand</h1>
					<p className="text-white/70 mt-2">Enter a keyword (e.g. creativity, courage) and generate a quote.</p>
				</div>

				<div className="flex items-center gap-3 mb-6">
					<input
						type="text"
						value={topic}
						onChange={(e) => setTopic(e.target.value)}
						placeholder="Keyword (e.g., creativity, focus, courage)"
						className="flex-1 rounded-xl bg-white/90 px-4 py-3 text-black outline-none shadow border border-white/30"
					/>
					<button
						onClick={fetchQuote}
						disabled={loading}
						className="rounded-xl bg-black/80 text-white px-5 py-3 font-medium shadow hover:bg-black disabled:opacity-60"
					>
						{loading ? "Generating..." : "Generate"}
					</button>
				</div>

				<div className="relative rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl p-6 md:p-8">
					<div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
					<div className="relative">
						{quote ? (
							<>
								<p className="text-white text-xl md:text-2xl leading-relaxed">“{quote.text}”</p>
								<p className="text-white/80 mt-4 text-right">— {quote.author}</p>
							</>
						) : (
							<p className="text-white/80">Loading…</p>
						)}
					</div>
				</div>

				<div className="mt-6 flex flex-col sm:flex-row gap-3">
					<button
						onClick={fetchQuote}
						disabled={loading}
						className="inline-flex items-center justify-center rounded-xl bg-white text-indigo-700 px-5 py-3 font-medium shadow hover:shadow-md active:scale-[0.99] disabled:opacity-60"
					>
						{loading ? "Refreshing..." : "New Quote"}
					</button>
					<button
						onClick={handleCopy}
						disabled={!quote}
						className="inline-flex items-center justify-center rounded-xl bg-indigo-900/30 text-white px-5 py-3 font-medium border border-white/20 hover:bg-indigo-900/40 disabled:opacity-60"
					>
						{copied ? "Copied!" : "Copy"}
					</button>
					<button
						onClick={handleTweet}
						disabled={!quote}
						className="inline-flex items-center justify-center rounded-xl bg-indigo-900/30 text-white px-5 py-3 font-medium border border-white/20 hover:bg-indigo-900/40 disabled:opacity-60"
					>
						Tweet
					</button>
				</div>
			</main>
		</div>
	);
}
