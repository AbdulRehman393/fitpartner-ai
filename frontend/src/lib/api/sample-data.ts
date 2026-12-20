import type {
  Article,
  Exercise,
  FitnessTestDefinition,
  FitnessTestResult,
  Meal,
  Profile,
  ProgressEntry,
  SafetyTopic,
  WorkoutPlan,
} from "./types";

/** Example person shown until someone completes the assessment. */
export const sampleProfile: Profile = {
  name: "Alex",
  age: 29,
  sex: "female",
  heightCm: 168,
  weightKg: 68,
  activityLevel: "moderate",
  goal: "improve_fitness",
  experience: "beginner",
  pregnant: false,
  assessed: false,
};

export const sampleProgress: ProgressEntry[] = [
  { id: "p1", date: "2026-10-31", weightKg: 70.4, workoutsCompleted: 2 },
  { id: "p2", date: "2026-11-07", weightKg: 70.1, workoutsCompleted: 3 },
  { id: "p3", date: "2026-11-14", weightKg: 69.6, workoutsCompleted: 3 },
  { id: "p4", date: "2026-11-21", weightKg: 69.3, workoutsCompleted: 2 },
  { id: "p5", date: "2026-11-28", weightKg: 68.9, workoutsCompleted: 4 },
  { id: "p6", date: "2026-12-05", weightKg: 68.5, workoutsCompleted: 3 },
  { id: "p7", date: "2026-12-12", weightKg: 68.2, workoutsCompleted: 4 },
  { id: "p8", date: "2026-12-19", weightKg: 68, workoutsCompleted: 4 },
];

export const sampleTestResults: FitnessTestResult[] = [
  { id: "t1", date: "2026-10-31", pushUps: 10, plankSeconds: 45, squats: 24, restingHeartRate: 74, score: 41 },
  { id: "t2", date: "2026-11-21", pushUps: 14, plankSeconds: 60, squats: 28, restingHeartRate: 71, score: 50 },
  { id: "t3", date: "2026-12-12", pushUps: 18, plankSeconds: 75, squats: 33, restingHeartRate: 68, score: 59 },
];

export const fitnessTestDefinitions: FitnessTestDefinition[] = [
  {
    id: "pushUps",
    name: "Push-up test",
    measures: "Upper-body strength endurance",
    unit: "reps",
    howTo: [
      "Start in a high plank with hands just wider than your shoulders.",
      "Lower until your chest is a fist's height from the floor, then press back up.",
      "Count every full rep you can do without stopping. Knee push-ups are fine — just test the same way each time.",
    ],
  },
  {
    id: "plankSeconds",
    name: "Plank hold",
    measures: "Core endurance",
    unit: "seconds",
    howTo: [
      "Rest on your forearms and toes with your body in one straight line.",
      "Start a timer and hold without letting your hips sag or lift.",
      "Stop the timer as soon as your form breaks.",
    ],
  },
  {
    id: "squats",
    name: "60-second squat test",
    measures: "Lower-body endurance",
    unit: "reps",
    howTo: [
      "Stand with feet shoulder-width apart and set a 60-second timer.",
      "Sit back until your thighs are about level with the floor, then stand tall.",
      "Count the full reps you finish before the timer ends.",
    ],
  },
  {
    id: "restingHeartRate",
    name: "Resting heart rate",
    measures: "Cardiovascular fitness",
    unit: "bpm",
    howTo: [
      "Sit quietly for five minutes, ideally soon after waking.",
      "Find your pulse at your wrist and count the beats for 60 seconds.",
      "Repeat on two more mornings and use the average.",
    ],
  },
];

export const exercises: Exercise[] = [
  {
    id: "bodyweight-squat",
    name: "Bodyweight squat",
    muscleGroup: "Legs",
    equipment: "None",
    difficulty: "beginner",
    lowImpact: true,
    description: "The foundation for lower-body strength and everyday movement.",
    steps: [
      "Stand with feet shoulder-width apart, toes slightly out.",
      "Push your hips back and bend your knees, keeping your chest up.",
      "Lower until your thighs are level with the floor, then drive up through your heels.",
    ],
    prescription: "3 sets of 12–15",
  },
  {
    id: "push-up",
    name: "Push-up",
    muscleGroup: "Chest",
    equipment: "None",
    difficulty: "beginner",
    lowImpact: true,
    description: "Builds the chest, shoulders and triceps with nothing but the floor.",
    steps: [
      "Set your hands just wider than your shoulders in a high plank.",
      "Lower your chest toward the floor with elbows at about 45 degrees.",
      "Press back up without letting your hips sag.",
    ],
    prescription: "3 sets of 8–12",
  },
  {
    id: "glute-bridge",
    name: "Glute bridge",
    muscleGroup: "Glutes",
    equipment: "Mat",
    difficulty: "beginner",
    lowImpact: true,
    description: "Wakes up the glutes and takes pressure off the lower back.",
    steps: [
      "Lie on your back with knees bent and feet flat, hip-width apart.",
      "Squeeze your glutes and lift your hips until shoulders, hips and knees line up.",
      "Pause for a second at the top, then lower slowly.",
    ],
    prescription: "3 sets of 15",
  },
  {
    id: "dumbbell-row",
    name: "Single-arm dumbbell row",
    muscleGroup: "Back",
    equipment: "Dumbbell, bench",
    difficulty: "beginner",
    lowImpact: true,
    description: "Strengthens the upper back and balances all the pressing work.",
    steps: [
      "Place one knee and hand on a bench with your back flat.",
      "Pull the dumbbell toward your hip, keeping your elbow close.",
      "Lower under control and repeat before switching sides.",
    ],
    prescription: "3 sets of 10 per side",
  },
  {
    id: "plank",
    name: "Forearm plank",
    muscleGroup: "Core",
    equipment: "Mat",
    difficulty: "beginner",
    lowImpact: true,
    description: "Trains your core to hold your spine steady.",
    steps: [
      "Rest on your forearms with elbows under your shoulders.",
      "Step your feet back and form a straight line from head to heels.",
      "Brace your stomach and breathe steadily for the whole hold.",
    ],
    prescription: "3 holds of 30–45 seconds",
  },
  {
    id: "walking-lunge",
    name: "Walking lunge",
    muscleGroup: "Legs",
    equipment: "None or dumbbells",
    difficulty: "intermediate",
    lowImpact: true,
    description: "Builds single-leg strength, balance and hip mobility.",
    steps: [
      "Step forward and lower until both knees are bent to about 90 degrees.",
      "Push through the front heel and bring the back foot through into the next step.",
      "Keep your torso tall and your steps even.",
    ],
    prescription: "3 sets of 10 per leg",
  },
  {
    id: "overhead-press",
    name: "Dumbbell overhead press",
    muscleGroup: "Shoulders",
    equipment: "Dumbbells",
    difficulty: "intermediate",
    lowImpact: true,
    description: "Develops strong, stable shoulders.",
    steps: [
      "Hold the dumbbells at shoulder height with palms facing forward.",
      "Brace your core and press straight up until your arms are extended.",
      "Lower back to your shoulders with control.",
    ],
    prescription: "3 sets of 8–10",
  },
  {
    id: "romanian-deadlift",
    name: "Romanian deadlift",
    muscleGroup: "Hamstrings",
    equipment: "Barbell or dumbbells",
    difficulty: "intermediate",
    lowImpact: true,
    description: "Teaches the hip hinge and strengthens the whole back of the body.",
    steps: [
      "Hold the weight in front of your thighs with knees slightly bent.",
      "Push your hips back and slide the weight down your legs with a flat back.",
      "Stop when you feel your hamstrings stretch, then stand by driving your hips forward.",
    ],
    prescription: "3 sets of 8–10",
  },
  {
    id: "kettlebell-swing",
    name: "Kettlebell swing",
    muscleGroup: "Full body",
    equipment: "Kettlebell",
    difficulty: "intermediate",
    lowImpact: false,
    description: "A powerful hip-driven move for conditioning and strength.",
    steps: [
      "Hinge at the hips and hike the kettlebell back between your legs.",
      "Snap your hips forward so the bell floats up to chest height.",
      "Let it fall back into the hinge and repeat in a smooth rhythm.",
    ],
    prescription: "4 sets of 15",
  },
  {
    id: "pull-up",
    name: "Pull-up",
    muscleGroup: "Back",
    equipment: "Pull-up bar",
    difficulty: "advanced",
    lowImpact: true,
    description: "The classic test of upper-body pulling strength.",
    steps: [
      "Hang from the bar with hands just wider than your shoulders.",
      "Pull your chest toward the bar by driving your elbows down.",
      "Lower all the way until your arms are straight.",
    ],
    prescription: "4 sets of 5–8",
  },
  {
    id: "burpee",
    name: "Burpee",
    muscleGroup: "Full body",
    equipment: "None",
    difficulty: "advanced",
    lowImpact: false,
    description: "A demanding full-body move that raises your heart rate fast.",
    steps: [
      "Squat down and place your hands on the floor.",
      "Jump your feet back to a plank and lower your chest to the floor.",
      "Push up, jump your feet in and finish with a jump and a clap overhead.",
    ],
    prescription: "5 rounds of 10",
  },
  {
    id: "brisk-walk",
    name: "Brisk walk",
    muscleGroup: "Cardio",
    equipment: "None",
    difficulty: "beginner",
    lowImpact: true,
    description: "Gentle, joint-friendly cardio that suits almost everyone.",
    steps: [
      "Walk at a pace where you can talk but not sing.",
      "Keep your shoulders relaxed and swing your arms naturally.",
      "Build up by five minutes a week.",
    ],
    prescription: "20–40 minutes",
  },
];

export const articles: Article[] = [
  {
    id: "progressive-overload",
    title: "Progressive overload, explained simply",
    category: "Training",
    readMinutes: 4,
    summary: "Why doing a little more over time is the single most important training habit.",
    body: [
      "Your body adapts to the work you ask of it. If the work never changes, neither do you. Progressive overload simply means making your training slightly harder over time so your body keeps adapting.",
      "There are several ways to do that: add a little weight, do one more rep, add a set, slow the movement down or shorten your rest. You only need to change one of them at a time.",
      "A simple rule: when you can finish every set at the top of your rep range with good form, increase the weight by the smallest step available next session.",
      "Progress is never a straight line. If a session feels heavy, repeat last week's numbers — showing up consistently matters more than any single workout.",
    ],
  },
  {
    id: "protein-basics",
    title: "How much protein do you really need?",
    category: "Nutrition",
    readMinutes: 5,
    summary: "A practical guide to protein targets for fat loss, muscle gain and general health.",
    body: [
      "Protein supplies the building blocks your muscles use to repair and grow after training. It is also the most filling of the three macronutrients, which helps when you are eating a little less.",
      "For active people, a range of roughly 1.4 to 2 grams per kilogram of body weight each day covers most goals. The higher end is useful when building muscle or losing weight.",
      "Spread it through the day rather than saving it all for dinner: a palm-sized serving of a protein food at each meal is an easy visual guide.",
      "Good sources include eggs, dairy, fish, poultry, beans, lentils, tofu and tempeh. If you have kidney disease or another medical condition, ask your doctor before raising your intake.",
    ],
  },
  {
    id: "sleep-recovery",
    title: "Sleep: the recovery tool you already own",
    category: "Recovery",
    readMinutes: 3,
    summary: "How sleep shapes your strength, appetite and motivation.",
    body: [
      "Most of the repair that makes you fitter happens while you sleep. Short nights make workouts feel harder and hunger harder to manage.",
      "Most adults do best with seven to nine hours. A regular bedtime and wake time matter more than a perfect routine.",
      "Keep the room cool and dark, stop caffeine by early afternoon and give yourself a screen-free wind-down before bed.",
    ],
  },
  {
    id: "hydration",
    title: "Hydration for everyday training",
    category: "Nutrition",
    readMinutes: 3,
    summary: "When to drink, how much, and when water alone is not enough.",
    body: [
      "Even mild dehydration can make exercise feel harder. A simple starting point is about 35 millilitres of fluid per kilogram of body weight per day, more in heat or on hard training days.",
      "Pale yellow urine is a good sign you are drinking enough. Sip through the day instead of drinking a large amount at once.",
      "For sessions longer than an hour, or very sweaty ones, a drink with electrolytes can help replace the salt you lose.",
    ],
  },
  {
    id: "starting-out",
    title: "Your first four weeks of exercise",
    category: "Getting started",
    readMinutes: 4,
    summary: "A calm plan for building the habit without burning out.",
    body: [
      "The goal of your first month is not to get as fit as possible. It is to become someone who exercises. Choose a schedule you could keep on your busiest week.",
      "Three sessions of 30 minutes is plenty. Mix simple strength moves — squats, push-ups, rows — with walking or other easy cardio.",
      "Finish each session feeling like you could have done a little more. Soreness is normal at first; sharp or lasting pain is not, and is a reason to stop and get checked.",
      "If you have a health condition, are pregnant or have not exercised for a long time, check with a doctor before starting.",
    ],
  },
  {
    id: "warm-up",
    title: "A five-minute warm-up that works",
    category: "Training",
    readMinutes: 2,
    summary: "Prepare your joints and muscles without wasting half your session.",
    body: [
      "A good warm-up raises your temperature and rehearses the movements you are about to do.",
      "Start with two minutes of easy movement such as brisk walking or cycling. Follow with leg swings, arm circles and hip openers.",
      "Finish with one or two light sets of your first exercise before adding weight.",
    ],
  },
];

export const workoutPlans: WorkoutPlan[] = [
  {
    id: "foundation",
    name: "Full-body foundation",
    goal: "improve_fitness",
    level: "beginner",
    daysPerWeek: 3,
    minutesPerSession: 35,
    lowImpact: true,
    summary: "Three simple full-body sessions that build strength, stamina and the habit.",
    sessions: [
      {
        day: "Day 1",
        focus: "Strength basics",
        exercises: [
          { name: "Bodyweight squat", sets: "3 × 12" },
          { name: "Push-up", sets: "3 × 8" },
          { name: "Single-arm dumbbell row", sets: "3 × 10 per side" },
          { name: "Forearm plank", sets: "3 × 30 s" },
        ],
      },
      {
        day: "Day 2",
        focus: "Cardio and core",
        exercises: [
          { name: "Brisk walk", sets: "25 min" },
          { name: "Glute bridge", sets: "3 × 15" },
          { name: "Forearm plank", sets: "3 × 30 s" },
        ],
      },
      {
        day: "Day 3",
        focus: "Strength and balance",
        exercises: [
          { name: "Walking lunge", sets: "3 × 8 per leg" },
          { name: "Dumbbell overhead press", sets: "3 × 10" },
          { name: "Glute bridge", sets: "3 × 15" },
          { name: "Brisk walk", sets: "10 min" },
        ],
      },
    ],
  },
  {
    id: "lean-burn",
    name: "Lean and steady",
    goal: "lose_weight",
    level: "beginner",
    daysPerWeek: 4,
    minutesPerSession: 40,
    lowImpact: true,
    summary: "Strength work to keep muscle, plus steady cardio to raise your daily energy use.",
    sessions: [
      {
        day: "Day 1",
        focus: "Full-body strength",
        exercises: [
          { name: "Bodyweight squat", sets: "3 × 15" },
          { name: "Push-up", sets: "3 × 10" },
          { name: "Single-arm dumbbell row", sets: "3 × 12 per side" },
        ],
      },
      { day: "Day 2", focus: "Steady cardio", exercises: [{ name: "Brisk walk", sets: "40 min" }] },
      {
        day: "Day 3",
        focus: "Legs and core",
        exercises: [
          { name: "Walking lunge", sets: "3 × 10 per leg" },
          { name: "Glute bridge", sets: "3 × 15" },
          { name: "Forearm plank", sets: "3 × 40 s" },
        ],
      },
      {
        day: "Day 4",
        focus: "Intervals",
        exercises: [
          { name: "Brisk walk", sets: "5 min warm-up" },
          { name: "Fast walk or jog", sets: "8 × 1 min, 1 min easy between" },
          { name: "Brisk walk", sets: "5 min cool-down" },
        ],
      },
    ],
  },
  {
    id: "muscle-builder",
    name: "Upper / lower muscle builder",
    goal: "build_muscle",
    level: "intermediate",
    daysPerWeek: 4,
    minutesPerSession: 55,
    lowImpact: true,
    summary: "A classic four-day split with enough volume to grow and enough rest to recover.",
    sessions: [
      {
        day: "Day 1",
        focus: "Upper body",
        exercises: [
          { name: "Dumbbell overhead press", sets: "4 × 8" },
          { name: "Single-arm dumbbell row", sets: "4 × 10 per side" },
          { name: "Push-up", sets: "3 × max" },
          { name: "Pull-up", sets: "3 × 5–8" },
        ],
      },
      {
        day: "Day 2",
        focus: "Lower body",
        exercises: [
          { name: "Romanian deadlift", sets: "4 × 8" },
          { name: "Walking lunge", sets: "3 × 10 per leg" },
          { name: "Glute bridge", sets: "3 × 15" },
        ],
      },
      {
        day: "Day 3",
        focus: "Upper body",
        exercises: [
          { name: "Pull-up", sets: "4 × 5–8" },
          { name: "Dumbbell overhead press", sets: "3 × 10" },
          { name: "Push-up", sets: "3 × 12" },
        ],
      },
      {
        day: "Day 4",
        focus: "Lower body and core",
        exercises: [
          { name: "Bodyweight squat", sets: "4 × 15" },
          { name: "Romanian deadlift", sets: "3 × 10" },
          { name: "Forearm plank", sets: "3 × 60 s" },
        ],
      },
    ],
  },
  {
    id: "maintain",
    name: "Stay strong",
    goal: "maintain",
    level: "beginner",
    daysPerWeek: 3,
    minutesPerSession: 30,
    lowImpact: true,
    summary: "The minimum effective routine for keeping the strength and fitness you have.",
    sessions: [
      {
        day: "Day 1",
        focus: "Full body",
        exercises: [
          { name: "Bodyweight squat", sets: "3 × 12" },
          { name: "Push-up", sets: "3 × 10" },
          { name: "Forearm plank", sets: "3 × 40 s" },
        ],
      },
      { day: "Day 2", focus: "Cardio", exercises: [{ name: "Brisk walk", sets: "30 min" }] },
      {
        day: "Day 3",
        focus: "Full body",
        exercises: [
          { name: "Walking lunge", sets: "3 × 10 per leg" },
          { name: "Single-arm dumbbell row", sets: "3 × 10 per side" },
          { name: "Glute bridge", sets: "3 × 15" },
        ],
      },
    ],
  },
  {
    id: "conditioning",
    name: "Conditioning circuit",
    goal: "improve_fitness",
    level: "advanced",
    daysPerWeek: 5,
    minutesPerSession: 45,
    lowImpact: false,
    summary: "High-effort circuits for people with a solid training base.",
    sessions: [
      {
        day: "Day 1",
        focus: "Power circuit",
        exercises: [
          { name: "Kettlebell swing", sets: "5 × 15" },
          { name: "Burpee", sets: "5 × 10" },
          { name: "Pull-up", sets: "5 × 6" },
        ],
      },
      {
        day: "Day 2",
        focus: "Strength",
        exercises: [
          { name: "Romanian deadlift", sets: "4 × 8" },
          { name: "Dumbbell overhead press", sets: "4 × 8" },
        ],
      },
      { day: "Day 3", focus: "Easy cardio", exercises: [{ name: "Brisk walk", sets: "40 min" }] },
    ],
  },
  {
    id: "gentle-prenatal",
    name: "Gentle movement",
    goal: "maintain",
    level: "beginner",
    daysPerWeek: 4,
    minutesPerSession: 30,
    lowImpact: true,
    summary:
      "Low-impact, moderate-effort sessions. Only start once your midwife or doctor has confirmed exercise is right for you.",
    sessions: [
      { day: "Day 1", focus: "Walking", exercises: [{ name: "Brisk walk", sets: "30 min, able to talk throughout" }] },
      {
        day: "Day 2",
        focus: "Light strength",
        exercises: [
          { name: "Bodyweight squat to a chair", sets: "2 × 12" },
          { name: "Wall push-up", sets: "2 × 12" },
          { name: "Seated band row", sets: "2 × 12" },
        ],
      },
      { day: "Day 3", focus: "Walking or swimming", exercises: [{ name: "Easy steady effort", sets: "30 min" }] },
      {
        day: "Day 4",
        focus: "Mobility",
        exercises: [
          { name: "Cat-cow", sets: "2 × 10" },
          { name: "Side-lying leg raise", sets: "2 × 12 per side" },
          { name: "Pelvic floor exercises", sets: "As advised by your midwife" },
        ],
      },
    ],
  },
];

export const meals: Meal[] = [
  { id: "m1", slot: "Breakfast", name: "Greek yoghurt, oats, berries and walnuts", calories: 420, proteinGrams: 28, goals: ["lose_weight", "maintain", "improve_fitness", "build_muscle"] },
  { id: "m2", slot: "Breakfast", name: "Three-egg omelette with spinach and wholegrain toast", calories: 480, proteinGrams: 32, goals: ["build_muscle", "maintain"] },
  { id: "m3", slot: "Lunch", name: "Grilled chicken, quinoa and roasted vegetable bowl", calories: 560, proteinGrams: 42, goals: ["lose_weight", "improve_fitness", "maintain"] },
  { id: "m4", slot: "Lunch", name: "Beef and bean burrito bowl with rice and avocado", calories: 720, proteinGrams: 45, goals: ["build_muscle"] },
  { id: "m5", slot: "Dinner", name: "Baked salmon, sweet potato and green beans", calories: 610, proteinGrams: 40, goals: ["lose_weight", "maintain", "improve_fitness", "build_muscle"] },
  { id: "m6", slot: "Dinner", name: "Lentil and vegetable curry with brown rice", calories: 580, proteinGrams: 26, goals: ["maintain", "improve_fitness", "lose_weight"] },
  { id: "m7", slot: "Snack", name: "Apple with peanut butter", calories: 220, proteinGrams: 6, goals: ["lose_weight", "maintain", "improve_fitness"] },
  { id: "m8", slot: "Snack", name: "Cottage cheese with pineapple and almonds", calories: 280, proteinGrams: 24, goals: ["build_muscle", "improve_fitness"] },
];

export const nutritionTips: string[] = [
  "Fill half your plate with vegetables or salad at lunch and dinner.",
  "Include a palm-sized serving of protein with every meal.",
  "Choose wholegrain carbohydrates most of the time for steadier energy.",
  "Keep a water bottle within reach and sip through the day.",
  "Plan tomorrow's meals tonight — decisions are harder when you are hungry.",
];

export const safetyTopics: SafetyTopic[] = [
  {
    id: "pregnancy-basics",
    kind: "pregnancy",
    title: "Exercising during pregnancy",
    intro:
      "For most healthy pregnancies, regular moderate activity is considered safe and beneficial. Always confirm with your midwife or doctor first — some conditions mean exercise should be limited or avoided.",
    points: [
      "A common guideline is about 150 minutes of moderate activity spread across the week, such as brisk walking, swimming or stationary cycling.",
      "Use the talk test: you should be able to hold a conversation while you exercise.",
      "If you were active before pregnancy, you can usually continue with adjustments. If you are new to exercise, start gently and build up slowly.",
      "Drink water before, during and after exercise, and avoid overheating — skip hot yoga, saunas and training in very hot, humid conditions.",
      "Warm up, cool down, and stop when you feel tired rather than pushing through.",
    ],
  },
  {
    id: "pregnancy-avoid",
    kind: "pregnancy",
    title: "Activities usually best avoided in pregnancy",
    intro: "These carry a higher risk of falls, impact to the abdomen or other complications.",
    points: [
      "Contact sports and activities with a risk of being hit, such as boxing, football or hockey.",
      "Activities with a high risk of falling, such as horse riding, downhill skiing, gymnastics or off-road cycling.",
      "Lying flat on your back for long periods after the first trimester.",
      "Scuba diving, and exercising at high altitude if you are not already used to it.",
      "Heavy straining, holding your breath while lifting, and exercises that cause your abdomen to bulge or dome.",
    ],
  },
  {
    id: "pregnancy-stop",
    kind: "warning",
    title: "Stop exercising and contact your maternity team if you notice",
    intro: "These warning signs need prompt medical advice. In an emergency, call your local emergency number.",
    points: [
      "Bleeding or fluid leaking from the vagina.",
      "Regular, painful contractions.",
      "Dizziness, feeling faint, or a headache that does not go away.",
      "Chest pain, a racing heartbeat, or shortness of breath before you start exercising.",
      "Calf pain or swelling, or muscle weakness that affects your balance.",
      "Your baby moving less than usual.",
    ],
  },
  {
    id: "calorie-pregnancy",
    kind: "pregnancy",
    title: "Nutrition and weight in pregnancy",
    intro:
      "Pregnancy is not a time for weight-loss diets. FitPartner AI never applies a calorie deficit when you tell it you are pregnant.",
    points: [
      "BMI and calorie estimates in this app are built for non-pregnant adults; your maternity team can give you a personal range.",
      "Energy needs rise modestly in the later months — follow your clinician's advice rather than an app target.",
      "Ask your midwife or doctor about folic acid, vitamin D and foods to avoid.",
    ],
  },
  {
    id: "general-safety",
    kind: "general",
    title: "General exercise safety",
    intro: "These basics apply to everyone using the workouts and tests in this app.",
    points: [
      "See a doctor before starting if you have a heart condition, high blood pressure, diabetes, joint problems, or have been inactive for a long time.",
      "Warm up for five minutes and increase weight, distance or intensity gradually.",
      "Stop immediately if you feel chest pain, severe breathlessness, dizziness or sharp pain.",
      "Good technique comes before heavier weights. Reduce the load if your form breaks down.",
      "Rest at least one day a week and aim for seven to nine hours of sleep.",
    ],
  },
];
