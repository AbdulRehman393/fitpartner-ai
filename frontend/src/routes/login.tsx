import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { FormCard, TextField } from "@/components/forms/Field";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { authService } from "@/lib/api/services";
import { pageHead } from "@/lib/seo";
import { fieldErrors, loginSchema } from "@/lib/validation";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Log in", "Sign in to your FitPartner AI account."),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const login = useMutation({
    mutationFn: authService.login,
    onSuccess: () => navigate({ to: "/dashboard" }),
    onError: (error) =>
      setFormError(
        error instanceof ApiError
          ? error.message
          : "We could not sign you in. Check your email and password and try again.",
      ),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    login.mutate(parsed.data);
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your FitPartner AI account."
      footer={
        <>
          New here?{" "}
          <Link
            to="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <FormCard title="Log in" onSubmit={onSubmit}>
        <TextField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors["email"]}
          onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
        />
        <TextField
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          error={errors["password"]}
          onChange={(event) => setValues((v) => ({ ...v, password: event.target.value }))}
        />
        {formError && (
          <p
            role="alert"
            className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm text-foreground"
          >
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full rounded-full" disabled={login.isPending}>
          {login.isPending ? "Logging in…" : "Log in"}
        </Button>
      </FormCard>
    </AuthLayout>
  );
}
