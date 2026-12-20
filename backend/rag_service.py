from sentence_transformers import SentenceTransformer

from supabase_client import supabase


embedding_model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)


def search_documents(question: str):
    question_embedding = embedding_model.encode(
        question,
        normalize_embeddings=True,
    ).tolist()

    result = supabase.rpc(
        "match_document_sections",
        {
            "query_embedding": question_embedding,
            "match_threshold": 0.30,
            "match_count": 5,
        },
    ).execute()

    return result.data
