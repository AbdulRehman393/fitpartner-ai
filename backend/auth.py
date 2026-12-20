from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from supabase import create_client
from supabase_auth.errors import AuthApiError, AuthRetryableError

from supabase_client import supabase, supabase_key, supabase_url


security = HTTPBearer()


def _new_auth_client():
    return create_client(supabase_url, supabase_key)


def _auth_error(error: AuthApiError, operation: str) -> HTTPException:
    if error.status == 429 or error.code in {
        "over_request_rate_limit",
        "over_email_send_rate_limit",
    }:
        return HTTPException(
            status_code=429,
            detail="Too many authentication attempts. Please wait and try again.",
        )

    if operation == "login" and error.code in {
        "invalid_credentials",
        "email_not_confirmed",
        "user_not_found",
    }:
        return HTTPException(
            status_code=401,
            detail="Invalid email or password, or the email address has not been confirmed.",
        )

    if operation == "register" and error.code in {
        "user_already_exists",
        "email_exists",
    }:
        return HTTPException(
            status_code=409,
            detail="An account with this email address already exists.",
        )

    if operation == "register" and error.code == "signup_disabled":
        return HTTPException(
            status_code=403,
            detail="New account registration is disabled in Supabase Auth.",
        )

    if operation == "register" and error.code in {
        "weak_password",
        "validation_failed",
        "email_address_invalid",
    }:
        return HTTPException(
            status_code=400,
            detail="Check the email address and password, then try again.",
        )

    if error.code == "email_provider_disabled":
        return HTTPException(
            status_code=503,
            detail="Email and password sign-in is not enabled in Supabase Auth.",
        )

    return HTTPException(
        status_code=502,
        detail="The authentication provider could not complete the request.",
    )


def _session_payload(response, *, requires_email_confirmation: bool = False) -> dict:
    session = response.session
    if session is None:
        return {
            "access_token": None,
            "token_type": "bearer",
            "requires_email_confirmation": requires_email_confirmation,
        }
    if not session.access_token:
        raise HTTPException(
            status_code=502,
            detail="The authentication provider returned an invalid session.",
        )
    return {
        "access_token": session.access_token,
        "token_type": "bearer",
        "requires_email_confirmation": False,
    }


def register_with_email(email: str, password: str, name: str) -> dict:
    normalized_name = name.strip()
    if not normalized_name:
        raise HTTPException(status_code=422, detail="A name is required.")

    client = _new_auth_client()
    try:
        response = client.auth.sign_up(
            {
                "email": email.strip().lower(),
                "password": password,
                "options": {"data": {"full_name": normalized_name}},
            }
        )
    except AuthApiError as error:
        raise _auth_error(error, "register") from error
    except AuthRetryableError as error:
        raise HTTPException(
            status_code=503,
            detail="The authentication provider is temporarily unavailable.",
        ) from error

    return _session_payload(
        response,
        requires_email_confirmation=response.session is None,
    )


def login_with_email(email: str, password: str) -> dict:
    client = _new_auth_client()
    try:
        response = client.auth.sign_in_with_password(
            {"email": email.strip().lower(), "password": password}
        )
    except AuthApiError as error:
        raise _auth_error(error, "login") from error
    except AuthRetryableError as error:
        raise HTTPException(
            status_code=503,
            detail="The authentication provider is temporarily unavailable.",
        ) from error

    if response.session is None:
        raise HTTPException(
            status_code=401,
            detail="No active session was returned. Confirm your email and try again.",
        )
    return _session_payload(response)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    try:
        response = supabase.auth.get_user(
            credentials.credentials
        )

        if response.user is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired access token.",
            )

        return response.user

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Authentication failed.",
        )
