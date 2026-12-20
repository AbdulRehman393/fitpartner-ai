import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface FieldBase {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
}

function FieldShell({
  id,
  label,
  hint,
  error,
  children,
}: FieldBase & { children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy({ id, hint, error }: FieldBase): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function TextField({
  id,
  label,
  hint,
  error,
  className,
  ...input
}: FieldBase & Omit<ComponentProps<typeof Input>, "id">) {
  const base = { id, label, hint, error } as FieldBase;
  return (
    <FieldShell {...base}>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(base)}
        className={cn("h-11 rounded-xl bg-background/60 text-base", className)}
        {...input}
      />
    </FieldShell>
  );
}

export function SelectField<T extends string>({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  options,
}: FieldBase & {
  value: T;
  onChange: (value: T) => void;
  options: Record<T, string>;
}) {
  const base = { id, label, hint, error } as FieldBase;
  const entries = Object.entries(options) as [T, string][];
  return (
    <FieldShell {...base}>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(base)}
          className="h-11 w-full rounded-xl bg-background/60 text-base"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-xl">
          {entries.map(([key, text]) => (
            <SelectItem key={key} value={key} className="rounded-lg">
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}

export function FormCard({
  title,
  description,
  children,
  className,
  ...form
}: ComponentProps<"form"> & { title: string; description?: string }) {
  return (
    <form
      noValidate
      className={cn("rounded-2xl border bg-card p-5 shadow-card md:p-6", className)}
      {...form}
    >
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </form>
  );
}
