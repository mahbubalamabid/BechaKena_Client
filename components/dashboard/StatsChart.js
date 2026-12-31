"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function StatsChart({
  title,
  subtitle,
  items = [],
  valueFormatter = (v) => v,
}) {
  const maxVal = Math.max(...items.map((item) => Number(item.value) || 0), 1);

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle>{title}</CardTitle>
        {subtitle && <CardDescription>{subtitle}</CardDescription>}
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No chart data recorded yet.
          </p>
        ) : (
          <div className="space-y-3.5">
            {items.map((item) => {
              const val = Number(item.value) || 0;
              const pct = Math.round((val / maxVal) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-foreground/85">{item.label}</span>
                    <span className="font-bold tabular-nums text-foreground">
                      {valueFormatter(val)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.colorClass || "bg-primary"
                      }`}
                      style={{ width: `${val === 0 ? 0 : Math.max(pct, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
