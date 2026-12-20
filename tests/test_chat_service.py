import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi import HTTPException


BACKEND = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND))

import chat_service


class FitnessChatTests(unittest.TestCase):
    def tearDown(self):
        chat_service._get_groq_client.cache_clear()

    @patch("chat_service.search_documents")
    def test_short_greetings_get_a_friendly_response_without_rag_or_groq(self, search):
        for greeting in ("Hi", "hello!", "Good morning"):
            with self.subTest(greeting=greeting):
                result = chat_service.generate_fitness_answer(greeting)
                self.assertIn("Hi!", result["answer"])
                self.assertEqual(result["sources"], [])

        search.assert_not_called()

    @patch("chat_service.search_documents", return_value=[])
    def test_unmatched_fitness_question_gets_knowledge_base_fallback(self, search):
        result = chat_service.generate_fitness_answer("What is the best workout on Mars?")

        self.assertIn("knowledge base", result["answer"])
        self.assertEqual(result["sources"], [])
        search.assert_called_once_with("What is the best workout on Mars?")

    @patch("chat_service.search_documents", return_value=[{"title": "Article"}])
    def test_missing_groq_key_is_reported_only_when_a_model_answer_is_needed(self, search):
        with patch.dict(os.environ, {"GROQ_API_KEY": ""}):
            with self.assertRaises(HTTPException) as raised:
                chat_service.generate_fitness_answer("Explain this fitness topic")

        self.assertEqual(raised.exception.status_code, 503)
        self.assertIn("GROQ_API_KEY", raised.exception.detail)
        search.assert_called_once()


if __name__ == "__main__":
    unittest.main()
