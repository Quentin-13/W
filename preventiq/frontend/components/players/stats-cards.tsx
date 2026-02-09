"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { DailyRiskScore } from "@/types";

interface StatsCardsProps {
  data: DailyRiskScore[];
}

export function StatsCards({ data }: StatsCardsProps) {
  const high = data.filter((d) => d.risk_level === "high").length;
  const moderate = data.filter((d) => d.risk_level === "moderate").length;
  const low = data.filter((d) => d.risk_level === "low").length;

  const stats = [
    { label: "Total joueurs", value: data.length, color: "text-primary", bg: "bg-primary/10" },
    { label: "Risque élevé", value: high, color: "text-red-600", bg: "bg-red-50" },
    { label: "Risque modéré", value: moderate, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Risque faible", value: low, color: "text-green-600", bg: "bg-green-50" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
