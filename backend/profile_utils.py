from typing import Any


PROFILE_GOAL_TO_DATABASE = {
    "lose_weight": "lose",
    "build_muscle": "gain",
    "improve_fitness": "maintain",
}
PROFILE_ACTIVITY_TO_DATABASE = {
    "light": "lightly_active",
    "moderate": "moderately_active",
    "active": "very_active",
    "very_active": "extremely_active",
}
PROFILE_GOAL_FROM_DATABASE = {"lose": "lose_weight", "gain": "build_muscle"}
PROFILE_ACTIVITY_FROM_DATABASE = {
    "lightly_active": "light",
    "moderately_active": "moderate",
    "very_active": "active",
    "extremely_active": "very_active",
}


def profile_to_database(profile: dict[str, Any], user_id: str) -> dict[str, Any]:
    result = dict(profile)
    experience = result.pop("experience", None)
    pregnant = result.pop("pregnant", None)
    if result.get("fitness_goal") is not None:
        result["fitness_goal"] = PROFILE_GOAL_TO_DATABASE.get(
            result["fitness_goal"], result["fitness_goal"]
        )
    if result.get("activity_level") is not None:
        result["activity_level"] = PROFILE_ACTIVITY_TO_DATABASE.get(
            result["activity_level"], result["activity_level"]
        )
    result["assessment_data"] = {
        "fitness_goal": profile.get("fitness_goal"),
        "activity_level": profile.get("activity_level"),
        "experience": experience,
        "pregnant": pregnant,
    }
    result["id"] = user_id
    return result


def profile_response(row: dict[str, Any]) -> dict[str, Any]:
    response = dict(row)
    assessment_data = response.pop("assessment_data", None)
    if not isinstance(assessment_data, dict):
        assessment_data = {}

    response["fitness_goal"] = assessment_data.get(
        "fitness_goal",
        PROFILE_GOAL_FROM_DATABASE.get(
            response.get("fitness_goal"), response.get("fitness_goal")
        ),
    )
    response["activity_level"] = assessment_data.get(
        "activity_level",
        PROFILE_ACTIVITY_FROM_DATABASE.get(
            response.get("activity_level"), response.get("activity_level")
        ),
    )
    response["experience"] = assessment_data.get("experience", "beginner")
    response["pregnant"] = assessment_data.get("pregnant", False)
    return response
