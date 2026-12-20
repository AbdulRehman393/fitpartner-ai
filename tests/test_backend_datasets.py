import csv
import json
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
DATA = BACKEND / "data"
sys.path.insert(0, str(BACKEND))


class BackendDatasetTests(unittest.TestCase):
    def test_article_dataset_covers_requested_subjects_and_has_sources(self):
        articles = json.loads((DATA / "articles_dataset.json").read_text(encoding="utf-8"))
        searchable_text = " ".join(
            f"{article['title']} {article['category']} {article['content']}".lower()
            for article in articles
        )
        required_topics = (
            "bmi",
            "waist-to-hip",
            "body-type",
            "cardiorespiratory",
            "flexibility",
            "muscular",
            "bmr",
            "tdee",
            "calories",
            "metabolism",
            "homeostasis",
            "protein",
            "amino",
            "carbohydrate",
            "fat",
            "anatom",
            "joint",
            "aerobic",
            "heart rate",
            "blood pressure",
            "pregnancy",
            "hydration",
            "recovery",
        )
        for topic in required_topics:
            with self.subTest(topic=topic):
                self.assertIn(topic, searchable_text)
        self.assertEqual(len({article["id"] for article in articles}), len(articles))
        self.assertTrue(all(article["source"] for article in articles))

    def test_exercise_dataset_has_at_least_thirty_complete_unique_records(self):
        exercises = json.loads((DATA / "exercises_dataset.json").read_text(encoding="utf-8"))
        required_fields = {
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
        }
        self.assertGreaterEqual(len(exercises), 30)
        self.assertEqual(len({exercise["id"] for exercise in exercises}), len(exercises))
        self.assertEqual(len({exercise["name"].casefold() for exercise in exercises}), len(exercises))
        for exercise in exercises:
            self.assertTrue(required_fields.issubset(exercise))
            self.assertTrue(exercise["target_muscles"])
            self.assertTrue(exercise["joint_actions"])
            self.assertTrue(exercise["instructions"])
            self.assertTrue(exercise["safety_tip"])

    def test_ml_csv_has_required_columns_and_records(self):
        expected_columns = (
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
        with (DATA / "ml_training_dataset.csv").open(newline="", encoding="utf-8-sig") as file:
            reader = csv.DictReader(file)
            self.assertEqual(tuple(reader.fieldnames or ()), expected_columns)
            rows = list(reader)
        self.assertGreaterEqual(len(rows), 100)
        self.assertTrue(all(row["recommended_workout"] for row in rows))

    def test_model_loads_csv_and_predicts_with_available_or_missing_optional_inputs(self):
        import ml_model

        self.assertEqual(ml_model.TRAINING_RECORD_COUNT, 360)
        feature_names = set(ml_model.vectorizer.feature_names_)
        self.assertNotIn("age", feature_names)
        self.assertNotIn("bmi", feature_names)
        self.assertFalse(any(name.startswith("sex=") for name in feature_names))
        self.assertIn(
            ml_model.predict_workout("maintain", "beginner", "none"),
            ml_model.model.classes_,
        )
        self.assertIn(
            ml_model.predict_workout(
                "gain",
                "intermediate",
                "gym",
                age=35,
                sex="unspecified",
                bmi=24.0,
                activity_level="moderately_active",
                workout_minutes=45,
                completed_workouts=3,
                sleep_hours=7.5,
                steps=8000,
            ),
            ml_model.model.classes_,
        )
        self.assertEqual(
            ml_model.predict_workout(
                "gain",
                "intermediate",
                "gym",
                activity_level="moderately_active",
                workout_minutes=45,
                completed_workouts=3,
                sleep_hours=7.5,
                steps=8000,
            ),
            ml_model.predict_workout(
                "gain",
                "intermediate",
                "gym",
                age=70,
                sex="male",
                bmi=40.0,
                activity_level="moderately_active",
                workout_minutes=45,
                completed_workouts=3,
                sleep_hours=7.5,
                steps=8000,
            ),
        )


if __name__ == "__main__":
    unittest.main()
