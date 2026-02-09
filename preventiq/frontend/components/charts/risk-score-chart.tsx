"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { RiskScore } from "@/types";

interface RiskScoreChartProps {
  data: RiskScore[];
}

export function RiskScoreChart({ data }: RiskScoreChartProps) {
  const chartData = data.map((d) => ({
    date: new Date(d.date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
    score: d.score,
    acwr: d.acwr_score,
    fatigue: d.fatigue_score,
    pain: d.pain_score,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" fontSize={12} tickLine={false} />
        <YAxis domain={[0, 100]} fontSize={12} tickLine={false} />
        <Tooltip
          contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
          labelStyle={{ fontWeight: 600 }}
        />
        <ReferenceLine y={60} stroke="#f59e0b" strokeDasharray="5 5" label="Seuil" />
        <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 3 }} name="Score" />
        <Line type="monotone" dataKey="fatigue" stroke="#3b82f6" strokeWidth={1.5} dot={false} name="Fatigue" opacity={0.6} />
        <Line type="monotone" dataKey="pain" stroke="#ef4444" strokeWidth={1.5} dot={false} name="Douleur" opacity={0.6} />
      </LineChart>
    </ResponsiveContainer>
  );
}
