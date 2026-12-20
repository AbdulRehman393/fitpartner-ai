import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException
from supabase_auth.errors import AuthApiError


BACKEND = Path(__file__).resolve().parents[1] / "backend"
sys.path.insert(0, str(BACKEND))

import auth


class SupabaseAuthTests(unittest.TestCase):
    def setUp(self):
        self.client_patcher = patch("auth.create_client")
        self.create_client = self.client_patcher.start()
        self.addCleanup(self.client_patcher.stop)
        self.client = self.create_client.return_value

    def test_registration_returns_email_confirmation_state_without_a_session(self):
        self.client.auth.sign_up.return_value = SimpleNamespace(session=None)

        result = auth.register_with_email(
            "  Person@Example.com ",
            "correct-horse-battery",
            "  Person Example ",
        )

        self.client.auth.sign_up.assert_called_once_with(
            {
                "email": "person@example.com",
                "password": "correct-horse-battery",
                "options": {"data": {"full_name": "Person Example"}},
            }
        )
        self.assertEqual(result["access_token"], None)
        self.assertTrue(result["requires_email_confirmation"])

    def test_login_returns_access_token_for_a_valid_session(self):
        self.client.auth.sign_in_with_password.return_value = SimpleNamespace(
            session=SimpleNamespace(access_token="test-access-token")
        )

        result = auth.login_with_email("Person@Example.com", "correct-horse-battery")

        self.client.auth.sign_in_with_password.assert_called_once_with(
            {
                "email": "person@example.com",
                "password": "correct-horse-battery",
            }
        )
        self.assertEqual(result["access_token"], "test-access-token")
        self.assertFalse(result["requires_email_confirmation"])

    def test_login_maps_invalid_credentials_to_a_generic_unauthorized_error(self):
        self.client.auth.sign_in_with_password.side_effect = AuthApiError(
            "Invalid login credentials",
            400,
            "invalid_credentials",
        )

        with self.assertRaises(HTTPException) as raised:
            auth.login_with_email("person@example.com", "wrong-password")

        self.assertEqual(raised.exception.status_code, 401)
        self.assertNotIn("Invalid login credentials", raised.exception.detail)


if __name__ == "__main__":
    unittest.main()
