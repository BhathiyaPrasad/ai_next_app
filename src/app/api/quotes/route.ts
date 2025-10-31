import { NextRequest } from "next/server";

type Quote = {
    text: string;
    author: string;
    tags: string[]; // lowercase keywords/categories for matching
};

const QUOTES: Quote[] = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs", tags: ["work", "passion", "excellence", "creativity"] },
    { text: "It always seems impossible until it’s done.", author: "Nelson Mandela", tags: ["perseverance", "impossible", "grit", "courage"] },
    { text: "Don’t watch the clock; do what it does. Keep going.", author: "Sam Levenson", tags: ["discipline", "focus", "time", "consistency"] },
    { text: "The future depends on what you do today.", author: "Mahatma Gandhi", tags: ["action", "future", "initiative", "focus"] },
    { text: "You miss 100% of the shots you don’t take.", author: "Wayne Gretzky", tags: ["courage", "risk", "opportunity", "confidence"] },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", tags: ["resilience", "success", "failure", "courage", "grit"] },
    { text: "Whether you think you can or you think you can’t, you’re right.", author: "Henry Ford", tags: ["mindset", "belief", "confidence", "attitude"] },
    { text: "Hard work beats talent when talent doesn’t work hard.", author: "Tim Notke", tags: ["hard work", "discipline", "grit", "consistency"] },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain", tags: ["start", "action", "procrastination", "momentum"] },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan", tags: ["dream", "ambition", "courage", "risk"] },
    { text: "Everything you can imagine is real.", author: "Pablo Picasso", tags: ["creativity", "imagination", "innovation", "art"] },
    { text: "Opportunities don't happen, you create them.", author: "Chris Grosser", tags: ["opportunity", "initiative", "ownership", "action"] },
];

export const runtime = "edge";

const SYNONYMS: Record<string, string[]> = {
    creativity: ["creative", "creativeness", "innovation", "imagination", "art"],
    courage: ["brave", "risk", "dare", "fearless"],
    perseverance: ["grit", "resilience", "persist", "consistency", "discipline"],
    focus: ["concentration", "attention", "discipline"],
    success: ["achievement", "win", "victory"],
    action: ["start", "do", "initiative", "ownership", "momentum"],
    mindset: ["belief", "attitude", "confidence"],
};

function normalizeTopic(topic?: string | null): string | null {
    if (!topic) return null;
    const t = topic.toLowerCase().trim();
    if (!t) return null;
    return t;
}

function topicMatchesQuote(topic: string, quote: Quote): boolean {
    // direct tag match
    if (quote.tags.some((tag) => tag.includes(topic) || topic.includes(tag))) return true;
    // synonym expansion
    for (const [key, words] of Object.entries(SYNONYMS)) {
        if (key.includes(topic) || topic.includes(key) || words.some((w) => w.includes(topic) || topic.includes(w))) {
            if (quote.tags.includes(key) || quote.tags.some((t) => words.includes(t))) return true;
        }
    }
    // fallback: substring match in text
    return quote.text.toLowerCase().includes(topic);
}

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const topic = normalizeTopic(searchParams.get("topic"));

    let candidates = QUOTES;
    if (topic) {
        const filtered = QUOTES.filter((q) => topicMatchesQuote(topic, q));
        if (filtered.length > 0) candidates = filtered;
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    const quote = candidates[randomIndex];
    return Response.json({ text: quote.text, author: quote.author }, {
        headers: {
            "Cache-Control": "no-store",
        },
    });
}


