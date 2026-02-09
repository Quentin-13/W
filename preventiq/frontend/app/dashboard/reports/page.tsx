"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { Report } from "@/types";

export default function ReportsPage() {
  const queryClient = useQueryClient();

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ["reports"],
    queryFn: () => api.get("/reports"),
  });

  const generateMutation = useMutation({
    mutationFn: () => api.post("/reports/generate"),
    onSuccess: () => {
      toast.success("Génération du rapport lancée");
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rapports</h1>
        <Button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}>
          {generateMutation.isPending ? "Génération..." : "Générer un rapport"}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 text-center text-muted-foreground">Chargement...</div>
          ) : !reports || reports.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              Aucun rapport généré. Cliquez sur "Générer un rapport" pour commencer.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Période</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Créé le</TableHead>
                  <TableHead>Envoyé</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell>
                      {formatDate(report.week_start)} — {formatDate(report.week_end)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">{report.report_type}</Badge>
                    </TableCell>
                    <TableCell>{formatDate(report.created_at)}</TableCell>
                    <TableCell>
                      {report.sent_at ? (
                        <Badge variant="success">Envoyé</Badge>
                      ) : (
                        <Badge variant="secondary">Non envoyé</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {report.pdf_url && (
                        <a
                          href={`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reports/${report.id}/pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="outline" size="sm">Télécharger PDF</Button>
                        </a>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
