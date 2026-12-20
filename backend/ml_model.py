import csv
import math
from pathlib import Path
from statistics import median
from typing import Optional

from sklearn.feature_extraction import DictVectorizer
from sklearn.tree import DecisionTreeClassifier


DATASET_PATH = Path(__file__).parent / "data" / "ml_training_dataset.csv"
NUMERIC_FEATURES = (
    "age",
    "bmi",
    "workout_minutes",
    "completed_workouts",
    "sleep_hours",
    "steps",
)
CATEGORICAL_FEATURES = (
    "sex",
    "fitness_goal",
    "activity_level",
    "fitness_level",
    "equipment",
)
MODEL_NUMERIC_FEATURES = (
    "workout_minutes",
    "completed_workouts",
    "sleep_hours",
    "steps",
)
MODEL_CATEGORICAL_FEATURES = (
    "fitness_goal",
    "activity_level",
    "fitness_level",
    "equipment",
)
MODEL_FEATURES = MODEL_NUMERIC_FEATURES + MODEL_CATEGORICAL_FEATURES
CSV_COLUMNS = (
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


def _read_training_data(path: Path) -> tuple[list[dict[str, object]], list[str]]:
    if not path.is_file():
        raise FileNotFoundError(f"ML training dataset not found: {path}")

    feature_rows: list[dict[str, object]] = []
    labels: list[str] = []
    with path.open(newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        if tuple(reader.fieldnames or ()) != CSV_COLUMNS:
            raise ValueError(
                f"Expected CSV columns in this order: {', '.join(CSV_COLUMNS)}"
            )

        for row_number, row in enumerate(reader, start=2):
            label = (row.get("recommended_workout") or "").strip()
            if not label:
                raise ValueError(f"Missing recommendation label on CSV row {row_number}.")

            features: dict[str, object] = {}
            for name in NUMERIC_FEATURES:
                raw_value = (row.get(name) or "").strip()
                try:
                    value = float(raw_value)
                except ValueError as error:
                    raise ValueError(
                        f"Invalid {name} value on CSV row {row_number}."
                    ) from error
                if not math.isfinite(value):
                    raise ValueError(f"Non-finite {name} on CSV row {row_number}.")
                features[name] = value

            for name in CATEGORICAL_FEATURES:
                value = (row.get(name) or "").strip()
                if not value:
                    raise ValueError(f"Missing {name} on CSV row {row_number}.")
                features[name] = value

            feature_rows.append(features)
            labels.append(label)

    if not feature_rows:
        raise ValueError("ML training dataset contains no records.")
    if len(set(labels)) < 2:
        raise ValueError("ML training dataset must contain at least two workout labels.")
    return feature_rows, labels


def _fit_model(path: Path):
    rows, labels = _read_training_data(path)
    vectorizer = DictVectorizer(sparse=True)
    model_rows = [{name: row[name] for name in MODEL_FEATURES} for row in rows]
    encoded_rows = vectorizer.fit_transform(model_rows)
    classifier = DecisionTreeClassifier(
        max_depth=8,
        min_samples_leaf=3,
        random_state=42,
    )
    classifier.fit(encoded_rows, labels)
    numeric_medians = {
        feature: median(float(row[feature]) for row in model_rows)
        for feature in MODEL_NUMERIC_FEATURES
    }
    return vectorizer, classifier, numeric_medians, len(rows)


vectorizer, model, _numeric_medians, TRAINING_RECORD_COUNT = _fit_model(DATASET_PATH)


def predict_workout(
    goal: str,
    fitness_level: str,
    equipment: str,
    *,
    age: Optional[int] = None,
    sex: Optional[str] = None,
    bmi: Optional[float] = None,
    activity_level: Optional[str] = None,
    workout_minutes: Optional[int] = None,
    completed_workouts: Optional[int] = None,
    sleep_hours: Optional[float] = None,
    steps: Optional[int] = None,
) -> str:
    """Predict a synthetic workout template without using age, sex, or BMI."""
    row: dict[str, object] = {
        "fitness_goal": goal,
        "fitness_level": fitness_level,
        "equipment": equipment,
        "activity_level": activity_level or "unspecified",
    }
    provided_numeric = {
        "workout_minutes": workout_minutes,
        "completed_workouts": completed_workouts,
        "sleep_hours": sleep_hours,
        "steps": steps,
    }
    row.update(
        {
            name: float(value) if value is not None else _numeric_medians[name]
            for name, value in provided_numeric.items()
        }
    )

    encoded_row = vectorizer.transform([row])
    return str(model.predict(encoded_row)[0])
