import os
import sys
from typing import Any

from sentence_transformers import SentenceTransformer

from supabase_client import supabase


MODEL_NAME = "all-MiniLM-L6-v2"
PAGE_SIZE = 500
INSERT_BATCH_SIZE = 100
model = SentenceTransformer(MODEL_NAME)


def _fetch_all(table_name: str, columns: str) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    offset = 0
    while True:
        page = (
            supabase.table(table_name)
            .select(columns)
            .range(offset, offset + PAGE_SIZE - 1)
            .execute()
            .data
            or []
        )
        rows.extend(page)
        if len(page) < PAGE_SIZE:
            return rows
        offset += len(page)


def _safe_error_message(error: Exception) -> str:
    message = str(error)
    secret = os.environ.get("SUPABASE_KEY")
    if secret:
        message = message.replace(secret, "[redacted]")
    return message


def create_embeddings() -> int:
    articles = _fetch_all("articles", "id,title,category,content,source")
    if not articles:
        print("No articles found; existing document sections were left untouched.")
        return 0

    texts: list[str] = []
    for article in articles:
        required = ("title", "category", "content", "source")
        if any(not str(article.get(field, "")).strip() for field in required):
            raise ValueError(f"Article {article.get('id', '<unknown>')} is missing required text.")
        texts.append(
            f"Title: {article['title']}\n"
            f"Category: {article['category']}\n"
            f"Content: {article['content']}"
        )

    records: list[dict[str, Any]] = []
    for start in range(0, len(articles), INSERT_BATCH_SIZE):
        article_batch = articles[start : start + INSERT_BATCH_SIZE]
        text_batch = texts[start : start + INSERT_BATCH_SIZE]
        embeddings = model.encode(
            text_batch,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        if len(embeddings) != len(article_batch):
            raise RuntimeError("Embedding model returned an incomplete batch.")

        for article, embedding in zip(article_batch, embeddings):
            records.append(
                {
                    "title": article["title"],
                    "category": article["category"],
                    "content": article["content"],
                    "source": article["source"],
                    "embedding": embedding.tolist(),
                }
            )

    old_sections = _fetch_all("document_sections", "id")
    old_ids = [section["id"] for section in old_sections if "id" in section]
    if len(old_ids) != len(old_sections):
        raise ValueError("A document section is missing its id; refusing to replace the index.")

    inserted = 0
    for start in range(0, len(records), INSERT_BATCH_SIZE):
        batch = records[start : start + INSERT_BATCH_SIZE]
        result = supabase.table("document_sections").insert(batch).execute()
        returned = result.data or []
        if len(returned) != len(batch):
            raise RuntimeError(
                "Supabase did not confirm every inserted section; the prior index was retained."
            )
        inserted += len(returned)

    deleted = 0
    for start in range(0, len(old_ids), INSERT_BATCH_SIZE):
        batch_ids = old_ids[start : start + INSERT_BATCH_SIZE]
        result = (
            supabase.table("document_sections")
            .delete()
            .in_("id", batch_ids)
            .execute()
        )
        deleted += len(result.data or [])

    print(
        f"Processed {len(articles)} articles; inserted {inserted} new "
        f"document sections and removed {deleted} previous sections."
    )
    return len(articles)


if __name__ == "__main__":
    try:
        create_embeddings()
    except Exception as error:
        print(
            f"RAG ingestion failed ({type(error).__name__}): "
            f"{_safe_error_message(error)}",
            file=sys.stderr,
        )
        raise SystemExit(1) from None
