import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

export interface ChartPoint {
  label: string;
  value: number;
}

export function ProgressChart({
  title,
  description,
  data,
  seriesLabel,
  kind = "line",
  color = "var(--chart-1)",
  className,
}: {
  title: string;
  description?: string;
  data: ChartPoint[];
  seriesLabel: string;
  kind?: "line" | "bar";
  color?: string;
  className?: string;
}) {
  const config = { value: { label: seriesLabel, color } } satisfies ChartConfig;
  const first = data[0];
  const last = data[data.length - 1];
  const summary =
    first && last
      ? `${seriesLabel} from ${first.value} on ${first.label} to ${last.value} on ${last.label}.`
      : "No data yet.";

  return (
    <section className={cn("rounded-2xl border bg-card p-5 shadow-card md:p-6", className)}>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {data.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No entries yet.</p>
      ) : (
        <div role="img" aria-label={`${title}. ${summary}`} className="mt-4">
          <ChartContainer config={config} className="aspect-auto h-56 w-full">
            {kind === "line" ? (
              <LineChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
                <YAxis
                  width={40}
                  tickLine={false}
                  axisLine={false}
                  domain={["dataMin - 1", "dataMax + 1"]}
                  tickFormatter={(value: number) => String(Math.round(value))}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  dataKey="value"
                  type="monotone"
                  stroke="var(--color-value)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "var(--color-value)" }}
                  isAnimationActive={false}
                />
              </LineChart>
            ) : (
              <BarChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
                <YAxis width={40} tickLine={false} axisLine={false} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="var(--color-value)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
              </BarChart>
            )}
          </ChartContainer>
        </div>
      )}
    </section>
  );
}
