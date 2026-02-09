"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getRiskBadgeVariant, getTrendIcon } from "@/lib/utils";
import type { DailyRiskScore } from "@/types";

interface PlayersTableProps {
  data: DailyRiskScore[];
}

const POSITIONS = ["Tous", "GK", "DEF", "MID", "ATT"];

export function PlayersTable({ data }: PlayersTableProps) {
  const [search, setSearch] = useState("");
  const [filterPosition, setFilterPosition] = useState("Tous");
  const [sortField, setSortField] = useState<"score" | "name">("score");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    let result = [...data];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.player_name.toLowerCase().includes(q));
    }
    if (filterPosition !== "Tous") {
      result = result.filter((p) => p.position === filterPosition);
    }

    result.sort((a, b) => {
      if (sortField === "score") {
        return sortDir === "desc" ? b.score - a.score : a.score - b.score;
      }
      const cmp = a.player_name.localeCompare(b.player_name);
      return sortDir === "desc" ? -cmp : cmp;
    });

    return result;
  }, [data, search, filterPosition, sortField, sortDir]);

  const toggleSort = (field: "score" | "name") => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Rechercher un joueur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex gap-1">
          {POSITIONS.map((pos) => (
            <Button
              key={pos}
              variant={filterPosition === pos ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterPosition(pos)}
            >
              {pos}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer" onClick={() => toggleSort("name")}>
                Joueur {sortField === "name" ? (sortDir === "asc" ? "↑" : "↓") : ""}
              </TableHead>
              <TableHead>Position</TableHead>
              <TableHead className="cursor-pointer" onClick={() => toggleSort("score")}>
                Score {sortField === "score" ? (sortDir === "asc" ? "↑" : "↓") : ""}
              </TableHead>
              <TableHead>Tendance</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((player) => (
              <TableRow key={player.player_id}>
                <TableCell className="font-medium">{player.player_name}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{player.position || "—"}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getRiskBadgeVariant(player.risk_level)}>
                    {player.score}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-lg">{getTrendIcon(player.trend)}</span>
                </TableCell>
                <TableCell>
                  <Link href={`/dashboard/players/${player.player_id}`}>
                    <Button variant="ghost" size="sm">Détails</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  Aucun joueur trouvé
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
