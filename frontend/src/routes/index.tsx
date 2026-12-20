import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Calculator,
  ClipboardList,
  Dumbbell,
  LineChart,
  ShieldPlus,
  Utensils,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Your personal fitness partner",
      "FitPartner AI turns a short assessment into calorie and protein targets, a workout plan and clear progress tracking.",
    ),
  component: LandingPage,
});

const FEATURES = [
  { icon: ClipboardList, title: "Fitness assessment", text: "A few questions set your goal, level and daily targets." },
  { icon: Calculator, title: "BMI and calories", text: "Clear estimates for energy, protein and water." },
  { icon: Dumbbell, title: "Workouts and exercises", text: "A weekly plan with step-by-step instructions." },
  { icon: Utensils, title: "Nutrition guidance", text: "Macro targets and meal ideas matched to your goal." },
  { icon: LineChart, title: "Progress tracking", text: "Weight, workouts and fitness score trends in charts." },
  { icon: Bot, title: "AI coach", text: "Ask questions about training, food and recovery." },
];

const STEPS = [
  { title: "Take the assessment", text: "Two minutes about your body, activity and goal." },
  { title: "Get your plan", text: "Targets and a workout plan sized for your level." },
  { title: "Track and adjust", text: "Check in weekly and watch the trend." },
];

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-5 md:px-8">
        <Link to="/" aria-label="FitPartner AI home">
          <Logo />
        </Link>
        <nav aria-label="Account" className="flex shrink-0 items-center gap-2">
          <Button asChild variant="ghost" className="rounded-full">
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link to="/register">Create account</Link>
          </Button>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-16 pt-6 md:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:pb-24 lg:pt-12">
          <div>
            <p className="inline-flex items-center rounded-full border border-primary/30 bg-accent/50 px-3 py-1 text-sm font-medium text-primary">
              Assessment · Plan · Progress
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
              The fitness partner that <span className="text-gradient-primary">knows your numbers</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              FitPartner AI turns a short assessment into daily calorie, protein and water targets,
              a workout plan for your level, and a dashboard that shows whether it is working.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base shadow-glow">
                <Link to="/assessment">
                  Start my assessment
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7 text-base">
                <Link to="/dashboard">Explore the dashboard</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">No account needed to try it.</p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <img
              src="/hero.jpg"
              alt="Woman doing a kettlebell swing in a dark gym lit with green light"
              width={1152}
              height={1440}
              fetchPriority="high"
              className="aspect-[4/5] w-full rounded-3xl border object-cover shadow-glow"
            />
            <div className="absolute -bottom-5 left-4 right-4 grid grid-cols-3 gap-2 rounded-2xl border bg-card/90 p-4 backdrop-blur-md sm:left-6 sm:right-6">
              {[
                { label: "BMI", value: "24.1" },
                { label: "Calories", value: "2,207" },
                { label: "Score", value: "59" },
              ].map((item) => (
                <div key={item.label} className="min-w-0 text-center">
                  <p className="truncate text-xs text-muted-foreground">{item.label}</p>
                  <p className="font-display text-xl font-semibold text-primary">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="features-heading" className="border-t bg-card/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-8">
            <h2 id="features-heading" className="max-w-2xl text-3xl font-semibold md:text-4xl">
              Everything you need to train with a plan
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="rounded-2xl border bg-card p-6 shadow-card">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                    <feature.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="steps-heading" className="mx-auto w-full max-w-6xl px-4 py-16 md:px-8">
          <h2 id="steps-heading" className="text-3xl font-semibold md:text-4xl">
            How it works
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-2xl border bg-gradient-surface p-6">
                <span className="font-display text-4xl font-semibold text-primary">{index + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-primary/25 bg-card p-6 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <ShieldPlus className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold">Safety first, including in pregnancy</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Clear guidance on when to adapt, when to stop and when to ask a professional.
              </p>
            </div>
            <Button asChild variant="secondary" className="shrink-0 rounded-full">
              <Link to="/safety">Read safety information</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
          <Logo />
          <p>General fitness information only — not medical advice.</p>
        </div>
      </footer>
    </div>
  );
}
