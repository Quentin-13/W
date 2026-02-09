"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { DailyRiskScore } from "@/types";

interface AlertsListProps {
  data: DailyRiskScore[];
}

export function AlertsList({ data }: AlertsListProps) {
  const highRisk = data.filter((d) => d.risk_level === "high");

  if (highRisk.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          Aucune alerte — tous les joueurs sont dans la zone verte.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-red-600 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          Alertes ({highRisk.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {highRisk.map((player) => (
          <Link
            key={player.player_id}
            href={`/dashboard/players/${player.player_id}`}
            className="flex items-center justify-between p-3 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"
          >
            <div>
              <p className="font-medium">{player.player_name}</p>
              <p className="text-sm text-muted-foreground">{player.position}</p>
              {player.recommendations?.[0] && (
                <p className="text-xs text-red-600 mt-1">{player.recommendations[0].message}</p>
              )}
            </div>
            <Badge variant="destructive" className="text-lg px-3 py-1">
              {player.score}
            </Badge>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
