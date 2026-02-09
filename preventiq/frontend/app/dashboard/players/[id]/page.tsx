"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { RiskScoreChart } from "@/components/charts/risk-score-chart";
import { getRiskBadgeVariant, formatDate } from "@/lib/utils";
import type { PlayerDetail } from "@/types";

export default function PlayerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const playerId = params.id as string;

  const { data: player, isLoading } = useQuery<PlayerDetail>({
    queryKey: ["player", playerId],
    queryFn: () => api.get(`/players/${playerId}`),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 rounded-xl bg-muted animate-pulse" />
        <div className="h-80 rounded-xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (!player) {
    return <div className="text-center py-12 text-muted-foreground">Joueur introuvable</div>;
  }

  const latestScore = player.risk_scores?.[0];

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()} className="mb-2">
        ← Retour
      </Button>

      {/* Player Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
              {player.jersey_number || "?"}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{player.first_name} {player.last_name}</h1>
              <div className="flex items-center gap-3 mt-1">
                <Badge variant="secondary">{player.position || "N/A"}</Badge>
                {player.date_of_birth && (
                  <span className="text-sm text-muted-foreground">
                    Né le {formatDate(player.date_of_birth)}
                  </span>
                )}
              </div>
            </div>
            {latestScore && (
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Score actuel</p>
                <Badge variant={getRiskBadgeVariant(latestScore.risk_level)} className="text-2xl px-4 py-2 mt-1">
                  {latestScore.score}
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Risk Score Chart */}
      {player.risk_scores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Évolution du score de risque (30 jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <RiskScoreChart data={player.risk_scores} />
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recommendations */}
        {latestScore?.recommendations && latestScore.recommendations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recommandations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {latestScore.recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <span className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${rec.priority === "high" ? "bg-red-500" : "bg-amber-500"}`} />
                  <div>
                    <p className="text-sm">{rec.message}</p>
                    <p className="text-xs text-muted-foreground mt-1 capitalize">{rec.type}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Score Breakdown */}
        {latestScore && (
          <Card>
            <CardHeader>
              <CardTitle>Décomposition du score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: "ACWR", value: latestScore.acwr_score, max: 30, color: "bg-purple-500" },
                  { label: "Fatigue", value: latestScore.fatigue_score, max: 25, color: "bg-blue-500" },
                  { label: "Douleur", value: latestScore.pain_score, max: 30, color: "bg-red-500" },
                  { label: "Spike charge", value: latestScore.load_spike_score, max: 15, color: "bg-amber-500" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{item.label}</span>
                      <span className="font-medium">{item.value}/{item.max}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${(item.value / item.max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Questionnaires */}
      {player.recent_questionnaires.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Questionnaires récents</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Fatigue</TableHead>
                  <TableHead>Sommeil</TableHead>
                  <TableHead>Humeur</TableHead>
                  <TableHead>Douleur</TableHead>
                  <TableHead>Prêt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {player.recent_questionnaires.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell>{formatDate(q.date)}</TableCell>
                    <TableCell>
                      <span className={q.fatigue_level >= 7 ? "text-red-600 font-bold" : ""}>
                        {q.fatigue_level}/10
                      </span>
                    </TableCell>
                    <TableCell>{q.sleep_quality}/10</TableCell>
                    <TableCell>{q.mood_level}/10</TableCell>
                    <TableCell>
                      {q.has_pain ? (
                        <Badge variant="destructive">Oui</Badge>
                      ) : (
                        <Badge variant="success">Non</Badge>
                      )}
                    </TableCell>
                    <TableCell className="capitalize">{q.ready_to_play?.replace("_", " ") || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Recent Metrics */}
      {player.recent_metrics.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Métriques GPS récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Distance (m)</TableHead>
                  <TableHead>Player Load</TableHead>
                  <TableHead>Sprints</TableHead>
                  <TableHead>ACWR</TableHead>
                  <TableHead>Vitesse max (m/s)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {player.recent_metrics.slice(0, 10).map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>{formatDate(m.date)}</TableCell>
                    <TableCell>{m.total_distance?.toFixed(0) || "—"}</TableCell>
                    <TableCell>{m.player_load?.toFixed(0) || "—"}</TableCell>
                    <TableCell>{m.num_sprints ?? "—"}</TableCell>
                    <TableCell>
                      <span className={m.acwr && m.acwr > 1.3 ? "text-red-600 font-bold" : ""}>
                        {m.acwr?.toFixed(2) || "—"}
                      </span>
                    </TableCell>
                    <TableCell>{m.max_speed?.toFixed(1) || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
