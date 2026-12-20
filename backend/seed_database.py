from supabase_client import supabase
from main import ARTICLES, EXERCISES


def seed_articles():
    response = (
        supabase
        .table("articles")
        .upsert(ARTICLES)
        .execute()
    )

    print("Articles inserted:", response.data)


def seed_exercises():
    response = (
        supabase
        .table("exercises")
        .upsert(EXERCISES)
        .execute()
    )

    print("Exercises inserted:", response.data)


if __name__ == "__main__":
    seed_articles()
    seed_exercises()
    print("Database seeding completed.")
