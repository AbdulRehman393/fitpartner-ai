import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { FormCard, TextField } from "@/components/forms/Field";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { authService } from "@/lib/api/services";
import { pageHead } from "@/lib/seo";
import { fieldErrors, registerSchema } from "@/lib/validation";

export const Route = createFileRoute("/register")({
  head: () => pageHead("Create your account", "Create a FitPartner AI account to sign in."),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [confirmationMessage, setConfirmationMessage] = useState("");

  const register = useMutation({
    mutationFn: authService.register,
    onSuccess: (response) => {
      if (response.access_token) {
        void navigate({ to: "/assessment" });
        return;
      }
      setConfirmationMessage("Check your email for a confirmation link, then log in to continue.");
    },
    onError: (error) =>
      setFormError(
        error instanceof ApiError
          ? error.message
          : "We could not create your account. Please try again.",
      ),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    setConfirmationMessage("");
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    register.mutate(parsed.data);
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Create an account to sign in to FitPartner AI."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <FormCard title="Sign up" onSubmit={onSubmit}>
        <TextField
          id="register-name"
          label="First name"
          autoComplete="given-name"
          maxLength={60}
          value={values.name}
          error={errors["name"]}
          onChange={(event) => setValues((v) => ({ ...v, name: event.target.value }))}
        />
        <TextField
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors["email"]}
          onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
        />
        <TextField
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          value={values.password}
          error={errors["password"]}
          onChange={(event) => setValues((v) => ({ ...v, password: event.target.value }))}
        />
        {confirmationMessage && (
          <p role="status" className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
            {confirmationMessage}
          </p>
        )}
        {formError && (
          <p
            role="alert"
            className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm text-foreground"
          >
            {formError}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          className="w-full rounded-full"
          disabled={register.isPending}
        >
          {register.isPending ? "Creating account…" : "Create account"}
        </Button>
      </FormCard>
    </AuthLayout>
  );
}
