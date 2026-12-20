import os
import re
from functools import lru_cache

from dotenv import load_dotenv
from fastapi import HTTPException
from groq import (
    APIConnectionError,
    APIStatusError,
    AuthenticationError,
    Groq,
    RateLimitError,
)

from rag_service import search_documents


load_dotenv()

GROQ_MODEL = os.getenv(
    "GROQ_MODEL",
    "openai/gpt-oss-120b",
)

GREETINGS = {
    "hi",
    "hello",
    "hey",
    "hiya",
    "howdy",
    "hi there",
    "hello there",
    "good morning",
    "good afternoon",
    "good evening",
}


@lru_cache(maxsize=1)
def _get_groq_client() -> Groq:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="The AI coach is not configured. Set GROQ_API_KEY in the backend environment.",
        )
    return Groq(api_key=api_key)


def _is_greeting(question: str) -> bool:
    normalized = re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", question.casefold())).strip()
    return normalized in GREETINGS


def generate_fitness_answer(question: str):
    question = question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Enter a message.")

    if _is_greeting(question):
        return {
            "answer": (
                "Hi! I'm FitPartner AI, your fitness coach. I can help with workouts, "
                "nutrition, recovery, and exercise safety. What would you like to work on?"
            ),
            "sources": [],
        }

    documents = search_documents(question)

    if not documents:
        return {
            "answer": (
                "I could not find relevant information in the "
                "FitPartner knowledge base."
            ),
            "sources": [],
        }

    context = "\n\n".join(
        (
            f"Title: {document.get('title', '')}\n"
            f"Category: {document.get('category', '')}\n"
            f"Content: {document.get('content', '')}\n"
            f"Source: {document.get('source', '')}"
        )
        for document in documents
    )

    try:
        completion = _get_groq_client().chat.completions.create(
            model=GROQ_MODEL,
            temperature=0.2,
            max_tokens=600,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are FitPartner AI, a fitness education assistant. "
                        "Answer only using the provided context. "
                        "If the answer is unavailable, say so. "
                        "Do not diagnose diseases or prescribe treatment."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        f"Knowledge base context:\n{context}\n\n"
                        f"User question:\n{question}"
                    ),
                },
            ],
        )
    except AuthenticationError as error:
        raise HTTPException(
            status_code=503,
            detail="Groq rejected the backend API credentials. Check the server configuration.",
        ) from error
    except RateLimitError as error:
        raise HTTPException(
            status_code=503,
            detail="The Groq API rate limit was reached. Please try again later.",
        ) from error
    except APIConnectionError as error:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to the Groq API. Please try again later.",
        ) from error
    except APIStatusError as error:
        raise HTTPException(
            status_code=502,
            detail=f"The Groq API returned HTTP {error.status_code}.",
        ) from error

    answer = completion.choices[0].message.content

    return {
        "answer": answer,
        "sources": [
            {
                "title": document.get("title"),
                "source": document.get("source"),
                "similarity": document.get("similarity"),
            }
            for document in documents
        ],
    }
