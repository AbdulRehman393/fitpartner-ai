import csv
import json
import math
import os
import sys
from pathlib import Path
from typing import Any


DATA_DIR = Path(__file__).parent / "data"
ARTICLE_FIELDS = ("id", "title", "category", "content", "source")
EXERCISE_FIELDS = (
    "id",
    "name",
    "target_muscles",
    "agonist",
    "antagonist",
    "joint_actions",
    "body_position",
    "difficulty",
    "equipment",
    "instructions",
    "safety_tip",
)
ML_CSV_FIELDS = (
    "age",
    "sex",
    "bmi",
    "fitness_goal",
    "activity_level",
    "fitness_level",
    "equipment",
    "workout_minutes",
    "completed_workouts",
    "sleep_hours",
    "steps",
    "recommended_workout",
)
BATCH_SIZE = 100


def _read_records(filename: str, required_fields: tuple[str, ...]) -> list[dict[str, Any]]:
    path = DATA_DIR / filename
    with path.open(encoding="utf-8") as file:
        records = json.load(file)
    if not isinstance(records, list) or not records:
        raise ValueError(f"{path} must contain a non-empty JSON array.")

    for row_number, record in enumerate(records, start=1):
        if not isinstance(record, dict):
            raise ValueError(f"{filename} record {row_number} must be a JSON object.")
        missing = [field for field in required_fields if field not in record]
        if missing:
            raise ValueError(
                f"{filename} record {row_number} is missing: {', '.join(missing)}."
            )

    _validate_unique_records(records, filename)
    return records


def _validate_unique_records(records: list[dict[str, Any]], filename: str) -> None:
    ids = [record["id"] for record in records]
    names = [
        str(record.get("title", record.get("name", ""))).strip().casefold()
        for record in records
    ]
    if len(ids) != len(set(ids)):
        raise ValueError(f"{filename} contains duplicate ids.")
    if len(names) != len(set(names)):
        raise ValueError(f"{filename} contains duplicate titles or names.")


def validate_ml_dataset() -> int:
    path = DATA_DIR / "ml_training_dataset.csv"
    with path.open(newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        if tuple(reader.fieldnames or ()) != ML_CSV_FIELDS:
            raise ValueError(
                f"Expected ML CSV columns in this order: {', '.join(ML_CSV_FIELDS)}"
            )

        row_count = 0
        for row_number, row in enumerate(reader, start=2):
            for field in (
                "age",
                "bmi",
                "workout_minutes",
                "completed_workouts",
                "sleep_hours",
                "steps",
            ):
                try:
                    value = float(row[field])
                except (TypeError, ValueError) as error:
                    raise ValueError(f"Invalid {field} on ML CSV row {row_number}.") from error
                if not math.isfinite(value):
                    raise ValueError(f"Non-finite {field} on ML CSV row {row_number}.")
            if any(not (row[field] or "").strip() for field in ("sex", "fitness_goal", "activity_level", "fitness_level", "equipment", "recommended_workout")):
                raise ValueError(f"Missing categorical value on ML CSV row {row_number}.")
            row_count += 1

    if row_count == 0:
        raise ValueError("ML training dataset contains no records.")
    return row_count


def _upsert_records(supabase_client: Any, table_name: str, records: list[dict[str, Any]]) -> int:
    total = 0
    for start in range(0, len(records), BATCH_SIZE):
        batch = records[start : start + BATCH_SIZE]
        response = (
            supabase_client.table(table_name)
            .upsert(batch, on_conflict="id")
            .execute()
        )
        saved = response.data or []
        if len(saved) != len(batch):
            raise RuntimeError(
                f"Supabase did not confirm every {table_name} upsert "
                f"({len(saved)} of {len(batch)} records)."
            )
        total += len(saved)
    return total


def _safe_error_message(error: Exception) -> str:
    message = str(error)
    secret = os.environ.get("SUPABASE_KEY")
    if secret:
        message = message.replace(secret, "[redacted]")
    return message


def main() -> None:
    articles = _read_records("articles_dataset.json", ARTICLE_FIELDS)
    exercises = _read_records("exercises_dataset.json", EXERCISE_FIELDS)
    ml_rows = validate_ml_dataset()
    print(
        f"Validated {len(articles)} articles, {len(exercises)} exercises, "
        f"and {ml_rows} synthetic ML examples."
    )

    from supabase_client import supabase

    saved_articles = _upsert_records(supabase, "articles", articles)
    print(f"Successfully upserted {saved_articles} articles.")
    saved_exercises = _upsert_records(supabase, "exercises", exercises)
    print(f"Successfully upserted {saved_exercises} exercises.")
    print(
        f"ML dataset validated ({ml_rows} rows); it is loaded locally by ml_model.py "
        "and is not uploaded because the project has no ML table."
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(
            f"Data seeding failed ({type(error).__name__}): "
            f"{_safe_error_message(error)}",
            file=sys.stderr,
        )
        raise SystemExit(1) from None
