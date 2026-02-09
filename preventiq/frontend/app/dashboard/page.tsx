"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { StatsCards } from "@/components/players/stats-cards";
import { AlertsList } from "@/components/players/alerts-list";
import { PlayersTable } from "@/components/players/players-table";
import type { DailyRiskScore } from "@/types";

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery<DailyRiskScore[]>({
    queryKey: ["daily-risk-scores"],
    queryFn: () => api.get("/risk-scores/daily"),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 font-medium">Erreur de chargement</p>
        <p className="text-sm text-muted-foreground mt-1">{(error as Error).message}</p>
      </div>
    );
  }

  const scores = data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      <StatsCards data={scores} />
      <AlertsList data={scores} />

      <div>
        <h2 className="text-lg font-semibold mb-4">Tous les joueurs</h2>
        <PlayersTable data={scores} />
      </div>
    </div>
  );
}
