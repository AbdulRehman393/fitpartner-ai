import sys
import unittest
from pathlib import Path


BACKEND = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND))

from profile_utils import profile_response, profile_to_database


class ProfileApiTests(unittest.TestCase):
    def test_serializes_and_returns_every_assessment_field(self):
        payload = profile_to_database(
            {
                "full_name": "Jordan",
                "age": 32,
                "sex": "female",
                "unit_system": "metric",
                "height_cm": 170,
                "weight_kg": 72,
                "fitness_goal": "improve_fitness",
                "activity_level": "very_active",
                "experience": "intermediate",
                "pregnant": True,
            },
            "user-1",
        )

        self.assertEqual(payload["id"], "user-1")
        self.assertEqual(payload["fitness_goal"], "maintain")
        self.assertEqual(payload["activity_level"], "extremely_active")
        self.assertEqual(
            payload["assessment_data"],
            {
                "fitness_goal": "improve_fitness",
                "activity_level": "very_active",
                "experience": "intermediate",
                "pregnant": True,
            },
        )
        result = profile_response(payload)
        self.assertEqual(result["fitness_goal"], "improve_fitness")
        self.assertEqual(result["activity_level"], "very_active")
        self.assertEqual(result["experience"], "intermediate")
        self.assertTrue(result["pregnant"])

    def test_reads_profiles_saved_with_legacy_backend_values(self):
        result = profile_response(
            {
                "id": "user-1",
                "fitness_goal": "gain",
                "activity_level": "moderately_active",
            }
        )

        self.assertEqual(result["fitness_goal"], "build_muscle")
        self.assertEqual(result["activity_level"], "moderate")
        self.assertEqual(result["experience"], "beginner")
        self.assertFalse(result["pregnant"])


if __name__ == "__main__":
    unittest.main()
