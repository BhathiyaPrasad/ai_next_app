import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from openai import OpenAI


class Quote(BaseModel):
    text: str
    author: str = "AI"


def get_client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY")
    return OpenAI(api_key=api_key)


app = FastAPI(title="Motivation API", version="1.0.0")

# Allow local Next.js dev and common origins; adjust for production
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        os.getenv("CORS_ORIGIN", ""),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/quotes", response_model=Quote)
def get_quote(topic: Optional[str] = None):
    try:
        client = get_client()
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))

    system = (
        "You are a world-class motivational quote writer. Generate short, original quotes "
        "(1–2 sentences). Avoid cliches, hashtags, emojis, and famous attributions. "
        "Keep it fresh, crisp, and inspiring."
    )
    user = (
        f"Write an original motivational quote about: {topic}. Return only the quote text, no author name or quotes."
        if (topic and topic.strip())
        else "Write an original motivational quote. Return only the quote text, no author name or quotes."
    )

    try:
        completion = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=0.9,
        )
        text = (completion.choices[0].message.content or "").strip()
        if not text:
            raise HTTPException(status_code=502, detail="No content")
        return Quote(text=text)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Generation failed")


# For local run: uvicorn backend.main:app --reload --port 8000

