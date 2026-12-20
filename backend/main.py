from typing import Literal, Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from supabase_client import supabase
from rag_service import search_documents
from chat_service import generate_fitness_answer
from auth import get_current_user, login_with_email, register_with_email
from ml_model import predict_workout
from profile_utils import profile_response, profile_to_database








app = FastAPI(
    title="FitPartner AI API",
    description="Backend API for the FitPartner AI fitness platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



class BMIRequest(BaseModel):
    unit_system: Literal["metric", "imperial"]

    weight_kg: Optional[float] = Field(default=None, gt=0)
    height_cm: Optional[float] = Field(default=None, gt=0)

    weight_lb: Optional[float] = Field(default=None, gt=0)
    height_ft: Optional[int] = Field(default=None, ge=0)
    height_in: Optional[float] = Field(default=None, ge=0)


class BMIResponse(BaseModel):
    bmi: float
    category: str
    message: str


class CalorieRequest(BMIRequest):
    age: int = Field(gt=0, le=120)
    sex: Literal["male", "female"]
    activity_level: Literal[
        "sedentary",
        "lightly_active",
        "moderately_active",
        "very_active",
        "extremely_active",
    ]


class CalorieResponse(BaseModel):
    bmr: int
    maintenance_calories: int
    weight_loss_calories: int
    weight_gain_calories: int
    activity_level: str
    message: str


class NutritionRequest(BaseModel):
    unit_system: Literal["metric", "imperial"]
    weight_kg: Optional[float] = Field(default=None, gt=0)
    weight_lb: Optional[float] = Field(default=None, gt=0)
    goal: Literal["maintain", "lose", "gain"]
    user_type: Literal["normal", "athlete"] = "normal"


class NutritionResponse(BaseModel):
    protein_grams: float
    carbohydrate_grams: float
    fat_calories_min: int
    fat_calories_max: int
    estimated_water_litres: float
    message: str


class WHRRequest(BaseModel):
    unit_system: Literal["metric", "imperial"]
    waist: float = Field(gt=0)
    hip: float = Field(gt=0)
    sex: Literal["male", "female"]

class WHRResponse(BaseModel):
    waist_to_hip_ratio: float
    risk_level: str
    body_shape: str
    message: str

class BodyTypeRequest(BaseModel):
    unit_system: Literal["metric", "imperial"]
    height: float = Field(gt=0)
    wrist: float = Field(gt=0)
    sex: Literal["male", "female"]


class BodyTypeResponse(BaseModel):
    body_type: str
    wrist_measurement: float
    unit: str
    message: str

class StepTestRequest(BaseModel):
    sex: Literal["male", "female"]
    age: int = Field(ge=20, le=29)
    recovery_heart_rate: int = Field(gt=0)


class StepTestResponse(BaseModel):
    test_name: str
    recovery_heart_rate: int
    category: str
    message: str


class CooperTestRequest(BaseModel):
    sex: Literal["male", "female"]
    age: int = Field(ge=20, le=29)
    distance_meters: float = Field(gt=0)


class CooperTestResponse(BaseModel):
    test_name: str
    distance_meters: float
    category: str
    message: str

class SitReachRequest(BaseModel):
    unit_system: Literal["metric", "imperial"]
    distance: float = Field(ge=0)


class SitReachResponse(BaseModel):
    test_name: str
    distance: float
    unit: str
    category: str
    message: str


class ShoulderFlexibilityRequest(BaseModel):
    can_touch_fingers: bool


class ShoulderFlexibilityResponse(BaseModel):
    test_name: str
    result: str
    message: str

class MuscularTestRequest(BaseModel):
    sex: Literal["male", "female"]
    age: int = Field(ge=20, le=29)
    repetitions: int = Field(ge=0)


class PlankTestRequest(BaseModel):
    seconds: int = Field(ge=0)


class MuscularTestResponse(BaseModel):
    test_name: str
    performance: int
    unit: str
    category: str
    message: str

class HeartRateRequest(BaseModel):
    age: int = Field(gt=0, le=120)
    intensity_percent: float = Field(gt=0, le=100)


class HeartRateResponse(BaseModel):
    maximum_heart_rate: int
    target_heart_rate: int
    intensity_percent: float
    message: str


class PulseRequest(BaseModel):
    pulses_in_30_seconds: int = Field(gt=0)


class PulseResponse(BaseModel):
    heart_rate_bpm: int
    message: str


class RecoveryHeartRateRequest(BaseModel):
    ending_heart_rate: int = Field(gt=0)
    one_minute_heart_rate: int = Field(gt=0)


class RecoveryHeartRateResponse(BaseModel):
    recovery_difference: int
    message: str


class BloodPressureRequest(BaseModel):
    systolic: int = Field(gt=0)
    diastolic: int = Field(gt=0)


class BloodPressureResponse(BaseModel):
    category: str
    message: str

class ExerciseResponse(BaseModel):
    id: int
    name: str
    target_muscles: list[str]
    agonist: str
    antagonist: str
    joint_actions: list[str]
    body_position: str
    difficulty: str
    equipment: str
    instructions: list[str]
    safety_tip: str

class AerobicPlanRequest(BaseModel):
    fitness_level: Literal["beginner", "intermediate", "advanced"]
    activity_type: Literal[
        "walking",
        "jogging",
        "cycling",
        "swimming",
        "step_aerobics",
    ]
    goal: Literal["general_fitness", "weight_loss", "endurance"]


class AerobicPlanResponse(BaseModel):
    activity_type: str
    days_per_week: int
    minutes_per_session: int
    weekly_minutes: int
    intensity: str
    benefits: list[str]
    safety_message: str

class PregnancySafetyRequest(BaseModel):
    trimester: Literal["first", "second", "third"]
    has_medical_clearance: bool
    exercise_type: Literal[
        "walking",
        "cycling",
        "swimming",
        "strength_training",
        "stretching",
        "yoga",
    ]
    experiencing_warning_symptoms: bool


class PregnancySafetyResponse(BaseModel):
    exercise_allowed: bool
    trimester: str
    recommendations: list[str]
    warning: str

class FitnessReportRequest(BaseModel):
    bmi: Optional[float] = Field(default=None, gt=0)
    waist_to_hip_ratio: Optional[float] = Field(default=None, gt=0)
    cardio_category: Optional[
        Literal["Excellent", "Good", "Average", "Poor"]
    ] = None
    flexibility_category: Optional[
        Literal["Excellent", "Good", "Average", "Poor"]
    ] = None
    strength_category: Optional[
        Literal["Excellent", "Good", "Average", "Poor"]
    ] = None


class FitnessReportResponse(BaseModel):
    overall_score: int
    fitness_level: str
    strengths: list[str]
    improvements: list[str]
    message: str

class ArticleResponse(BaseModel):
    id: int
    title: str
    category: str
    content: str
    source: str
class SearchRequest(BaseModel):
    question: str = Field(min_length=3)


class SearchResponse(BaseModel):
    question: str
    results: list[dict]


class ChatRequest(BaseModel):
    question: str = Field(min_length=1)


class ChatResponse(BaseModel):
    answer: str
    sources: list[dict]


class AuthRequest(BaseModel):
    email: str = Field(
        min_length=3,
        max_length=254,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
    )
    password: str = Field(min_length=8, max_length=128)


class RegisterRequest(AuthRequest):
    name: str = Field(min_length=1, max_length=60)


class AuthResponse(BaseModel):
    access_token: Optional[str] = None
    token_type: Literal["bearer"] = "bearer"
    requires_email_confirmation: bool = False


class ProfileRequest(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = Field(default=None, gt=0, le=120)
    sex: Optional[Literal["male", "female"]] = None
    unit_system: Literal["metric", "imperial"] = "metric"
    height_cm: Optional[float] = Field(default=None, gt=0)
    weight_kg: Optional[float] = Field(default=None, gt=0)
    fitness_goal: Optional[
        Literal[
            "maintain",
            "lose",
            "gain",
            "lose_weight",
            "build_muscle",
            "improve_fitness",
        ]
    ] = None
    activity_level: Optional[
        Literal[
            "sedentary",
            "light",
            "moderate",
            "active",
            "very_active",
            "lightly_active",
            "moderately_active",
            "extremely_active",
        ]
    ] = None
    experience: Optional[Literal["beginner", "intermediate", "advanced"]] = None
    pregnant: Optional[bool] = None


class ProfileResponse(ProfileRequest):
    id: str


class ProgressRequest(BaseModel):
    weight_kg: Optional[float] = Field(default=None, gt=0)
    body_fat_percentage: Optional[float] = Field(
        default=None,
        ge=0,
        le=100,
    )
    workout_minutes: Optional[int] = Field(default=None, ge=0)
    calories_consumed: Optional[int] = Field(default=None, ge=0)
    steps: Optional[int] = Field(default=None, ge=0)
    sleep_hours: Optional[float] = Field(
        default=None,
        ge=0,
        le=24,
    )
    notes: Optional[str] = None


class ProgressResponse(ProgressRequest):
    id: int
    user_id: str
    recorded_at: str

class RecommendationRequest(BaseModel):
    goal: Literal["maintain", "lose", "gain"]
    fitness_level: Literal["beginner", "intermediate", "advanced"]
    equipment: Literal["none", "home", "gym"] = "none"
    age: Optional[int] = Field(default=None, gt=0, le=120)
    sex: Optional[Literal["male", "female", "unspecified"]] = None
    bmi: Optional[float] = Field(default=None, gt=0, le=100)
    activity_level: Optional[
        Literal[
            "sedentary",
            "lightly_active",
            "moderately_active",
            "very_active",
            "extremely_active",
        ]
    ] = None
    workout_minutes: Optional[int] = Field(default=None, ge=0, le=600)
    completed_workouts: Optional[int] = Field(default=None, ge=0, le=14)
    sleep_hours: Optional[float] = Field(default=None, ge=0, le=24)
    steps: Optional[int] = Field(default=None, ge=0, le=100000)


class RecommendationResponse(BaseModel):
    workout_type: str
    exercises: list[str]
    weekly_days: int
    recommendation_reason: str






ACTIVITY_FACTORS = {
    "sedentary": 1.2,
    "lightly_active": 1.375,
    "moderately_active": 1.55,
    "very_active": 1.725,
    "extremely_active": 1.9,
}

EXERCISES = [
    {
        "id": 1,
        "name": "Push-up",
        "target_muscles": ["Chest", "Triceps", "Shoulders"],
        "agonist": "Pectoralis major",
        "antagonist": "Latissimus dorsi",
        "joint_actions": ["Elbow extension", "Shoulder horizontal adduction"],
        "body_position": "Prone",
        "difficulty": "Beginner",
        "equipment": "None",
        "instructions": [
            "Place your hands slightly wider than your shoulders.",
            "Keep your body straight.",
            "Lower your chest with control.",
            "Push back to the starting position.",
        ],
        "safety_tip": "Stop if you feel sharp shoulder, wrist, or chest pain.",
    },
    {
        "id": 2,
        "name": "Bodyweight Squat",
        "target_muscles": ["Quadriceps", "Glutes", "Hamstrings"],
        "agonist": "Quadriceps",
        "antagonist": "Hamstrings",
        "joint_actions": ["Knee flexion", "Knee extension", "Hip flexion"],
        "body_position": "Standing",
        "difficulty": "Beginner",
        "equipment": "None",
        "instructions": [
            "Stand with your feet about shoulder-width apart.",
            "Bend your knees and move your hips backward.",
            "Keep your chest lifted.",
            "Push through your feet to stand.",
        ],
        "safety_tip": "Keep your knees aligned with your feet.",
    },
    {
        "id": 3,
        "name": "Biceps Curl",
        "target_muscles": ["Biceps"],
        "agonist": "Biceps",
        "antagonist": "Triceps",
        "joint_actions": ["Elbow flexion"],
        "body_position": "Standing",
        "difficulty": "Beginner",
        "equipment": "Dumbbells",
        "instructions": [
            "Hold the dumbbells beside your body.",
            "Keep your elbows close to your torso.",
            "Curl the weights upward.",
            "Lower them slowly.",
        ],
        "safety_tip": "Do not swing the weights or lock your elbows forcefully.",
    },
]

ARTICLES = [
    {
        "id": 1,
        "title": "What is BMI?",
        "category": "Body Composition",
        "content": (
            "BMI is a general screening measurement based on height "
            "and weight. It should not be treated as a medical diagnosis."
        ),
        "source": "FitPartner educational content",
    },
    {
        "id": 2,
        "title": "Understanding Protein",
        "category": "Nutrition",
        "content": (
            "Protein supports muscle repair and many important body "
            "functions. Good sources include eggs, milk, chicken, fish, "
            "beans, lentils, chickpeas, and yogurt."
        ),
        "source": "FitPartner educational content",
    },
    {
        "id": 3,
        "title": "Benefits of Aerobic Exercise",
        "category": "Cardio",
        "content": (
            "Aerobic exercise can support cardiovascular fitness, "
            "stamina, mood, and healthy weight management."
        ),
        "source": "FitPartner educational content",
    },
]



def convert_weight_and_height(data):
    if data.unit_system == "metric":
        if data.weight_kg is None or data.height_cm is None:
            raise HTTPException(
                status_code=400,
                detail="Metric units require weight_kg and height_cm.",
            )

        return data.weight_kg, data.height_cm

    if (
        data.weight_lb is None
        or data.height_ft is None
        or data.height_in is None
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Imperial units require weight_lb, "
                "height_ft, and height_in."
            ),
        )

    weight_kg = data.weight_lb * 0.45359237
    total_inches = data.height_ft * 12 + data.height_in
    height_cm = total_inches * 2.54

    return weight_kg, height_cm


def get_bmi_category(bmi: float):
    if bmi < 18.5:
        return "Underweight"
    if bmi < 25:
        return "Normal"
    if bmi < 30:
        return "Overweight"
    if bmi < 35:
        return "Obese"

    return "Extremely obese"


@app.get("/")
def home():
    return {
        "message": "Welcome to FitPartner AI",
        "status": "Backend is running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "FitPartner AI backend",
    }


@app.post("/assessment/bmi", response_model=BMIResponse)
def calculate_bmi(data: BMIRequest):
    weight_kg, height_cm = convert_weight_and_height(data)

    height_m = height_cm / 100
    bmi = round(weight_kg / (height_m ** 2), 2)
    category = get_bmi_category(bmi)

    return {
        "bmi": bmi,
        "category": category,
        "message": f"Your estimated BMI category is {category}.",
    }
@app.post("/nutrition/calories", response_model=CalorieResponse)
def calculate_calories(data: CalorieRequest):
    weight_kg, height_cm = convert_weight_and_height(data)

    if data.sex == "male":
        bmr = (
            13.75 * weight_kg
            + 5 * height_cm
            - 6.76 * data.age
            + 66
        )
    else:
        bmr = (
            9.56 * weight_kg
            + 1.85 * height_cm
            - 4.68 * data.age
            + 655
        )

    maintenance = bmr * ACTIVITY_FACTORS[data.activity_level]

    return {
        "bmr": round(bmr),
        "maintenance_calories": round(maintenance),
        "weight_loss_calories": round(maintenance - 500),
        "weight_gain_calories": round(maintenance + 300),
        "activity_level": data.activity_level,
        "message": "These are estimated calories.",
    }


@app.post(
    "/nutrition/recommendations",
    response_model=NutritionResponse,
)
def nutrition_recommendations(data: NutritionRequest):
    if data.unit_system == "metric":
        if data.weight_kg is None:
            raise HTTPException(
                status_code=400,
                detail="Metric units require weight_kg.",
            )

        weight_kg = data.weight_kg

    else:
        if data.weight_lb is None:
            raise HTTPException(
                status_code=400,
                detail="Imperial units require weight_lb.",
            )

        weight_kg = data.weight_lb * 0.45359237

    values = {
        "normal": {
            "maintain": (0.73, 5),
            "lose": (1.0, 4),
            "gain": (1.5, 6),
        },
        "athlete": {
            "maintain": (2.0, 3),
            "lose": (2.2, 3.2),
            "gain": (3.5, 4.5),
        },
    }

    protein_rate, carbohydrate_rate = (
        values[data.user_type][data.goal]
    )

    protein = round(weight_kg * protein_rate, 1)
    carbohydrates = round(weight_kg * carbohydrate_rate, 1)

    estimated_calories = (
        protein * 4
        + carbohydrates * 4
        + weight_kg * 25
    )

    water_litres = round(weight_kg * 0.035, 2)

    return {
        "protein_grams": protein,
        "carbohydrate_grams": carbohydrates,
        "fat_calories_min": round(estimated_calories * 0.20),
        "fat_calories_max": round(estimated_calories * 0.35),
        "estimated_water_litres": water_litres,
        "message": (
            "These are general educational estimates, "
            "not medical prescriptions."
        ),
    }
@app.post("/assessment/whr", response_model=WHRResponse)
def calculate_whr(data: WHRRequest):
    ratio = round(data.waist / data.hip, 2)

    if data.sex == "female":
        if ratio <= 0.80:
            risk_level = "Low"
            body_shape = "Pear"
        elif ratio <= 0.85:
            risk_level = "Moderate"
            body_shape = "Avocado"
        else:
            risk_level = "High"
            body_shape = "Apple"
    else:
        if ratio <= 0.95:
            risk_level = "Low"
            body_shape = "Pear"
        elif ratio <= 1.0:
            risk_level = "Moderate"
            body_shape = "Avocado"
        else:
            risk_level = "High"
            body_shape = "Apple"

    return {
        "waist_to_hip_ratio": ratio,
        "risk_level": risk_level,
        "body_shape": body_shape,
        "message": (
            "This is a general estimate and is not a medical diagnosis."
        ),
    }
@app.post(
    "/assessment/body-type",
    response_model=BodyTypeResponse,
)
def estimate_body_type(data: BodyTypeRequest):
    if data.unit_system == "metric":
        unit = "cm"
        wrist_cm = data.wrist
    else:
        unit = "inches"
        wrist_cm = data.wrist * 2.54

    if data.sex == "male":
        if wrist_cm < 17:
            body_type = "Ectomorph"
        elif wrist_cm <= 20:
            body_type = "Mesomorph"
        else:
            body_type = "Endomorph"
    else:
        if wrist_cm < 15:
            body_type = "Ectomorph"
        elif wrist_cm <= 17:
            body_type = "Mesomorph"
        else:
            body_type = "Endomorph"

    return {
        "body_type": body_type,
        "wrist_measurement": data.wrist,
        "unit": unit,
        "message": (
            "Body type is a general educational estimate. "
            "It should not determine a person's diet or exercise plan."
        ),
    }

@app.post(
    "/assessment/step-test",
    response_model=StepTestResponse,
)
def step_test(data: StepTestRequest):
    if data.sex == "male":
        if data.recovery_heart_rate < 90:
            category = "Excellent"
        elif data.recovery_heart_rate <= 99:
            category = "Good"
        elif data.recovery_heart_rate <= 109:
            category = "Average"
        else:
            category = "Poor"
    else:
        if data.recovery_heart_rate < 96:
            category = "Excellent"
        elif data.recovery_heart_rate <= 105:
            category = "Good"
        elif data.recovery_heart_rate <= 115:
            category = "Average"
        else:
            category = "Poor"

    return {
        "test_name": "Three-minute step test",
        "recovery_heart_rate": data.recovery_heart_rate,
        "category": category,
        "message": "This is a general fitness estimate.",
    }


@app.post(
    "/assessment/cooper-test",
    response_model=CooperTestResponse,
)
def cooper_test(data: CooperTestRequest):
    if data.sex == "male":
        if data.distance_meters > 2800:
            category = "Excellent"
        elif data.distance_meters >= 2400:
            category = "Good"
        elif data.distance_meters >= 2200:
            category = "Average"
        else:
            category = "Poor"
    else:
        if data.distance_meters > 2700:
            category = "Excellent"
        elif data.distance_meters >= 2200:
            category = "Good"
        elif data.distance_meters >= 1800:
            category = "Average"
        else:
            category = "Poor"

    return {
        "test_name": "Cooper twelve-minute run test",
        "distance_meters": data.distance_meters,
        "category": category,
        "message": "This is a general fitness estimate.",
    }
@app.post(
    "/assessment/sit-and-reach",
    response_model=SitReachResponse,
)
def sit_and_reach_test(data: SitReachRequest):
    if data.unit_system == "metric":
        distance_cm = data.distance
        unit = "cm"
    else:
        distance_cm = data.distance * 2.54
        unit = "inches"

    if distance_cm > 40.6:
        category = "Excellent"
    elif distance_cm >= 35.6:
        category = "Good"
    elif distance_cm >= 30.5:
        category = "Average"
    else:
        category = "Poor"

    return {
        "test_name": "Sit-and-reach test",
        "distance": data.distance,
        "unit": unit,
        "category": category,
        "message": "This is a general flexibility estimate.",
    }


@app.post(
    "/assessment/shoulder-flexibility",
    response_model=ShoulderFlexibilityResponse,
)
def shoulder_flexibility_test(
    data: ShoulderFlexibilityRequest,
):
    if data.can_touch_fingers:
        result = "Good shoulder flexibility"
    else:
        result = "Needs improvement"

    return {
        "test_name": "Shoulder flexibility test",
        "result": result,
        "message": (
            "Perform this test gently. Do not force the shoulders "
            "or continue if you feel pain."
        ),
    }

@app.post(
    "/assessment/push-ups",
    response_model=MuscularTestResponse,
)
def push_up_test(data: MuscularTestRequest):
    if data.sex == "male":
        if data.repetitions >= 45:
            category = "Excellent"
        elif data.repetitions >= 35:
            category = "Good"
        elif data.repetitions >= 20:
            category = "Average"
        else:
            category = "Poor"
    else:
        if data.repetitions >= 30:
            category = "Excellent"
        elif data.repetitions >= 20:
            category = "Good"
        elif data.repetitions >= 10:
            category = "Average"
        else:
            category = "Poor"

    return {
        "test_name": "Push-up test",
        "performance": data.repetitions,
        "unit": "repetitions",
        "category": category,
        "message": "This is a general muscular-endurance estimate.",
    }


@app.post(
    "/assessment/sit-ups",
    response_model=MuscularTestResponse,
)
def sit_up_test(data: MuscularTestRequest):
    if data.sex == "male":
        if data.repetitions >= 50:
            category = "Excellent"
        elif data.repetitions >= 40:
            category = "Good"
        elif data.repetitions >= 30:
            category = "Average"
        else:
            category = "Poor"
    else:
        if data.repetitions >= 45:
            category = "Excellent"
        elif data.repetitions >= 35:
            category = "Good"
        elif data.repetitions >= 20:
            category = "Average"
        else:
            category = "Poor"

    return {
        "test_name": "One-minute sit-up test",
        "performance": data.repetitions,
        "unit": "repetitions",
        "category": category,
        "message": "This is a general muscular-endurance estimate.",
    }


@app.post(
    "/assessment/plank",
    response_model=MuscularTestResponse,
)
def plank_test(data: PlankTestRequest):
    if data.seconds > 120:
        category = "Excellent"
    elif data.seconds >= 90:
        category = "Good"
    elif data.seconds >= 60:
        category = "Average"
    else:
        category = "Poor"

    return {
        "test_name": "Plank hold test",
        "performance": data.seconds,
        "unit": "seconds",
        "category": category,
        "message": "This is a general core-endurance estimate.",
    }


@app.post(
    "/assessment/pull-ups",
    response_model=MuscularTestResponse,
)
def pull_up_test(data: MuscularTestRequest):
    if data.sex == "male":
        if data.repetitions >= 12:
            category = "Excellent"
        elif data.repetitions >= 8:
            category = "Good"
        elif data.repetitions >= 4:
            category = "Average"
        else:
            category = "Poor"
    else:
        if data.repetitions >= 8:
            category = "Excellent"
        elif data.repetitions >= 5:
            category = "Good"
        elif data.repetitions >= 2:
            category = "Average"
        else:
            category = "Poor"

    return {
        "test_name": "Pull-up test",
        "performance": data.repetitions,
        "unit": "repetitions",
        "category": category,
        "message": (
            "Female pull-up values use the assisted-pull-up standards "
            "from the lecture."
        ),
    }


@app.post(
    "/assessment/squats",
    response_model=MuscularTestResponse,
)
def squat_test(data: MuscularTestRequest):
    if data.sex == "male":
        if data.repetitions >= 50:
            category = "Excellent"
        elif data.repetitions >= 35:
            category = "Good"
        elif data.repetitions >= 20:
            category = "Average"
        else:
            category = "Poor"
    else:
        if data.repetitions >= 45:
            category = "Excellent"
        elif data.repetitions >= 30:
            category = "Good"
        elif data.repetitions >= 15:
            category = "Average"
        else:
            category = "Poor"

    return {
        "test_name": "Squat test",
        "performance": data.repetitions,
        "unit": "repetitions",
        "category": category,
        "message": "This is a general muscular-endurance estimate.",
    }

@app.post(
    "/assessment/heart-rate",
    response_model=HeartRateResponse,
)
def calculate_heart_rate(data: HeartRateRequest):
    maximum_rate = 220 - data.age
    target_rate = round(maximum_rate * data.intensity_percent / 100)

    return {
        "maximum_heart_rate": maximum_rate,
        "target_heart_rate": target_rate,
        "intensity_percent": data.intensity_percent,
        "message": "This is a general heart-rate estimate.",
    }


@app.post(
    "/assessment/pulse",
    response_model=PulseResponse,
)
def calculate_pulse(data: PulseRequest):
    heart_rate = data.pulses_in_30_seconds * 2

    return {
        "heart_rate_bpm": heart_rate,
        "message": (
            "Count your wrist pulse for 30 seconds and multiply by two."
        ),
    }


@app.post(
    "/assessment/recovery-heart-rate",
    response_model=RecoveryHeartRateResponse,
)
def calculate_recovery_heart_rate(
    data: RecoveryHeartRateRequest,
):
    difference = data.ending_heart_rate - data.one_minute_heart_rate

    return {
        "recovery_difference": difference,
        "message": (
            "This is the difference between your ending heart rate "
            "and your heart rate one minute later."
        ),
    }


@app.post(
    "/assessment/blood-pressure",
    response_model=BloodPressureResponse,
)
def classify_blood_pressure(data: BloodPressureRequest):
    systolic = data.systolic
    diastolic = data.diastolic

    if systolic < 120 and diastolic < 80:
        category = "Normal"
    elif 120 <= systolic <= 129 and diastolic < 80:
        category = "Elevated"
    elif 130 <= systolic <= 139 or 80 <= diastolic <= 89:
        category = "Stage 1 hypertension"
    else:
        category = "Stage 2 hypertension"

    return {
        "category": category,
        "message": (
            "This is an educational classification, not a diagnosis. "
            "Repeated unusual readings should be discussed with a "
            "healthcare professional."
        ),
    }
@app.get("/exercises", response_model=list[ExerciseResponse])
def get_exercises():
    result = (
        supabase
        .table("exercises")
        .select("*")
        .order("id")
        .execute()
    )

    return result.data


@app.get("/exercises/{exercise_id}", response_model=ExerciseResponse)
def get_exercise(exercise_id: int):
    result = (
        supabase
        .table("exercises")
        .select("*")
        .eq("id", exercise_id)
        .single()
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Exercise not found.",
        )

    return result.data

@app.post(
    "/training/aerobic-plan",
    response_model=AerobicPlanResponse,
)
def create_aerobic_plan(data: AerobicPlanRequest):
    if data.fitness_level == "beginner":
        days = 3
        minutes = 20
        intensity = "Light to moderate"
    elif data.fitness_level == "intermediate":
        days = 4
        minutes = 35
        intensity = "Moderate"
    else:
        days = 5
        minutes = 45
        intensity = "Moderate to vigorous"

    if data.goal == "weight_loss":
        days = min(days + 1, 5)
        minutes += 10

    if data.goal == "endurance":
        minutes += 10

    weekly_minutes = days * minutes

    return {
        "activity_type": data.activity_type,
        "days_per_week": days,
        "minutes_per_session": minutes,
        "weekly_minutes": weekly_minutes,
        "intensity": intensity,
        "benefits": [
            "Supports cardiovascular fitness",
            "Can improve stamina",
            "May support healthy weight management",
            "Can improve mood and reduce stress",
        ],
        "safety_message": (
            "Start gradually, warm up, cool down, and stop if you feel "
            "chest pain, severe shortness of breath, dizziness, or unusual pain."
        ),
    }
@app.post(
    "/safety/pregnancy",
    response_model=PregnancySafetyResponse,
)
def pregnancy_safety(data: PregnancySafetyRequest):
    if data.experiencing_warning_symptoms:
        return {
            "exercise_allowed": False,
            "trimester": data.trimester,
            "recommendations": [
                "Stop exercising.",
                "Contact a qualified healthcare professional.",
            ],
            "warning": (
                "Exercise should not continue when warning symptoms "
                "are present."
            ),
        }

    if not data.has_medical_clearance:
        return {
            "exercise_allowed": False,
            "trimester": data.trimester,
            "recommendations": [
                "Ask a healthcare professional before starting or changing exercise.",
                "Begin only after receiving appropriate guidance.",
            ],
            "warning": (
                "This application cannot determine whether exercise "
                "is medically safe for you."
            ),
        }

    return {
        "exercise_allowed": True,
        "trimester": data.trimester,
        "recommendations": [
            "Use comfortable intensity and avoid exhaustion.",
            "Stay hydrated.",
            "Avoid holding your breath during exercise.",
            "Avoid painful or extreme movements.",
            "Stop if you feel unwell or develop unusual symptoms.",
        ],
        "warning": (
            "This is general educational information. Follow the advice "
            "of your healthcare professional."
        ),
    }

@app.post(
    "/assessment/fitness-report",
    response_model=FitnessReportResponse,
)
def create_fitness_report(data: FitnessReportRequest):
    score = 0
    strengths = []
    improvements = []

    if data.bmi is not None:
        if 18.5 <= data.bmi < 25:
            score += 25
            strengths.append("BMI is within the general normal range.")
        else:
            improvements.append("Review your body-composition goals.")

    category_scores = {
        "Excellent": 25,
        "Good": 20,
        "Average": 15,
        "Poor": 8,
    }

    categories = [
        ("cardio", data.cardio_category),
        ("flexibility", data.flexibility_category),
        ("strength", data.strength_category),
    ]

    for name, category in categories:
        if category is not None:
            score += category_scores[category]

            if category in ["Excellent", "Good"]:
                strengths.append(f"{name.title()} performance is positive.")
            else:
                improvements.append(
                    f"Improve your {name} gradually and safely."
                )

    score = min(score, 100)

    if score >= 80:
        fitness_level = "Excellent"
    elif score >= 60:
        fitness_level = "Good"
    elif score >= 40:
        fitness_level = "Average"
    else:
        fitness_level = "Needs improvement"

    return {
        "overall_score": score,
        "fitness_level": fitness_level,
        "strengths": strengths,
        "improvements": improvements,
        "message": (
            "This is a general educational fitness summary. "
            "It is not a medical diagnosis."
        ),
    }

@app.get("/articles", response_model=list[ArticleResponse])
def get_articles():
    result = (
        supabase
        .table("articles")
        .select("*")
        .order("id")
        .execute()
    )

    return result.data


@app.get("/articles/{article_id}", response_model=ArticleResponse)
def get_article(article_id: int):
    result = (
        supabase
        .table("articles")
        .select("*")
        .eq("id", article_id)
        .single()
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Article not found.",
        )

    return result.data
@app.post("/rag/search", response_model=SearchResponse)
def rag_search(data: SearchRequest):
    results = search_documents(data.question)

    return {
        "question": data.question,
        "results": results,
    }

@app.post("/rag/chat", response_model=ChatResponse)
def rag_chat(data: ChatRequest):
    return generate_fitness_answer(data.question)


@app.get("/auth/me")
def get_my_account(current_user=Depends(get_current_user)):
    return {
        "user_id": current_user.id,
        "email": current_user.email,
        "message": "Authentication is working.",
    }


@app.post("/auth/register", response_model=AuthResponse, status_code=201)
def register_account(data: RegisterRequest):
    return register_with_email(data.email, data.password, data.name)


@app.post("/auth/login", response_model=AuthResponse)
def login_account(data: AuthRequest):
    return login_with_email(data.email, data.password)


@app.get(
    "/profile",
    response_model=ProfileResponse,
)
def get_profile(current_user=Depends(get_current_user)):
    result = (
        supabase
        .table("profiles")
        .select("*")
        .eq("id", current_user.id)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Profile not found.",
        )

    return profile_response(result.data[0])


@app.put(
    "/profile",
    response_model=ProfileResponse,
)
def save_profile(
    data: ProfileRequest,
    current_user=Depends(get_current_user),
):
    profile_data = profile_to_database(
        data.model_dump(exclude_none=True),
        current_user.id,
    )

    result = (
        supabase
        .table("profiles")
        .upsert(profile_data)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=500,
            detail="Profile could not be saved.",
        )

    return profile_response(result.data[0])

@app.post(
    "/progress",
    response_model=ProgressResponse,
)
def add_progress(
    data: ProgressRequest,
    current_user=Depends(get_current_user),
):
    progress_data = data.model_dump(exclude_none=True)
    progress_data["user_id"] = current_user.id

    result = (
        supabase
        .table("progress_records")
        .insert(progress_data)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=500,
            detail="Progress could not be saved.",
        )

    return result.data[0]


@app.get(
    "/progress",
    response_model=list[ProgressResponse],
)
def get_progress(current_user=Depends(get_current_user)):
    result = (
        supabase
        .table("progress_records")
        .select("*")
        .eq("user_id", current_user.id)
        .order("recorded_at", desc=True)
        .execute()
    )

    return result.data

@app.post(
    "/recommendations/workout",
    response_model=RecommendationResponse,
)
def recommend_workout(data: RecommendationRequest):
    if data.goal == "lose":
        workout_type = "Cardio and full-body training"
        exercises = [
            "Walking or jogging",
            "Bodyweight squats",
            "Push-ups",
            "Plank",
        ]
        weekly_days = 4
        reason = "This plan combines aerobic activity with full-body exercises."

    elif data.goal == "gain":
        workout_type = "Strength and muscle-building training"
        exercises = [
            "Bodyweight squats",
            "Push-ups",
            "Biceps curls",
            "Progressive resistance training",
        ]
        weekly_days = 3
        reason = "This plan focuses on resistance training and recovery."

    else:
        workout_type = "Balanced fitness training"
        exercises = [
            "Walking",
            "Bodyweight squats",
            "Push-ups",
            "Plank",
        ]
        weekly_days = 3
        reason = "This plan supports general fitness and consistency."

    if data.fitness_level == "beginner":
        weekly_days = min(weekly_days, 3)

    return {
        "workout_type": workout_type,
        "exercises": exercises,
        "weekly_days": weekly_days,
        "recommendation_reason": reason,
    }

@app.post(
    "/recommendations/ml-workout",
    response_model=RecommendationResponse,
)
def ml_workout_recommendation(data: RecommendationRequest):
    workout_type = predict_workout(
        data.goal,
        data.fitness_level,
        data.equipment,
        age=data.age,
        sex=data.sex,
        bmi=data.bmi,
        activity_level=data.activity_level,
        workout_minutes=data.workout_minutes,
        completed_workouts=data.completed_workouts,
        sleep_hours=data.sleep_hours,
        steps=data.steps,
    )

    return {
        "workout_type": workout_type,
        "exercises": [
            "Bodyweight squats",
            "Push-ups",
            "Walking or jogging",
            "Plank",
        ],
        "weekly_days": 3,
        "recommendation_reason": (
            "This is an illustrative template from a model trained on "
            "synthetic examples, not a medical or individualized prescription."
        ),
    }





