import {
  Activity,
  BookOpen,
  Bot,
  Calculator,
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  LineChart,
  ListChecks,
  ShieldPlus,
  Timer,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  to:
    | "/dashboard"
    | "/assessment"
    | "/calculator"
    | "/workouts"
    | "/exercises"
    | "/fitness-tests"
    | "/progress"
    | "/nutrition"
    | "/articles"
    | "/safety"
    | "/chat";
  icon: LucideIcon;
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { title: "Fitness assessment", to: "/assessment", icon: ClipboardList },
      { title: "BMI & calories", to: "/calculator", icon: Calculator },
    ],
  },
  {
    label: "Train",
    items: [
      { title: "Workouts", to: "/workouts", icon: ListChecks },
      { title: "Exercise library", to: "/exercises", icon: Dumbbell },
      { title: "Fitness tests", to: "/fitness-tests", icon: Timer },
      { title: "Progress", to: "/progress", icon: LineChart },
    ],
  },
  {
    label: "Learn",
    items: [
      { title: "Nutrition", to: "/nutrition", icon: Utensils },
      { title: "Articles", to: "/articles", icon: BookOpen },
      { title: "Pregnancy & safety", to: "/safety", icon: ShieldPlus },
    ],
  },
  {
    label: "Assistant",
    items: [{ title: "AI coach", to: "/chat", icon: Bot }],
  },
];

export const BrandIcon = Activity;
