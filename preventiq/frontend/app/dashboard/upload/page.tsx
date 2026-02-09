"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { api } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { UploadResult, UploadStatus } from "@/types";

export default function UploadPage() {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<UploadStatus | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      toast.error("Seuls les fichiers CSV sont acceptés");
      return;
    }

    setUploading(true);
    setStatus(null);

    try {
      const result = await api.uploadFile<UploadResult>("/uploads/csv", file);
      toast.success("Upload lancé");

      // Poll status
      const pollStatus = async () => {
        try {
          const s = await api.get<UploadStatus>(`/uploads/${result.task_id}/status`);
          setStatus(s);
          if (s.status === "processing") {
            setTimeout(pollStatus, 2000);
          } else if (s.status === "completed") {
            toast.success(`${s.players_processed} joueurs traités`);
            setUploading(false);
          } else if (s.status === "failed") {
            toast.error("Échec du traitement");
            setUploading(false);
          }
        } catch {
          setUploading(false);
        }
      };

      setTimeout(pollStatus, 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur d'upload");
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Upload données GPS</h1>

      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
              isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
            } ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <input {...getInputProps()} />
            <div className="text-4xl mb-4">📊</div>
            {isDragActive ? (
              <p className="text-primary font-medium">Déposez le fichier ici...</p>
            ) : (
              <>
                <p className="font-medium">Glissez-déposez un fichier CSV</p>
                <p className="text-sm text-muted-foreground mt-1">ou cliquez pour sélectionner</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {(uploading || status) && (
        <Card>
          <CardHeader>
            <CardTitle>Statut du traitement</CardTitle>
          </CardHeader>
          <CardContent>
            {status?.status === "processing" && (
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p>Traitement en cours...</p>
              </div>
            )}
            {status?.status === "completed" && (
              <div className="space-y-2">
                <p className="text-green-600 font-medium">Traitement terminé</p>
                <p className="text-sm">{status.players_processed} sessions joueurs traitées</p>
                {status.errors && status.errors.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-amber-600">{status.errors.length} avertissement(s) :</p>
                    <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                      {status.errors.map((err, i) => (
                        <li key={i}>• {err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            {status?.status === "failed" && (
              <p className="text-red-600">Échec du traitement</p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Format CSV attendu</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">
{`date,player_name,distance,high_speed_running,sprints,player_load
2026-02-10,Dupont Lucas,8420,1250,15,425
2026-02-10,Martin Théo,7230,980,8,380`}
          </pre>
          <div className="mt-4 text-sm text-muted-foreground space-y-1">
            <p><strong>Colonnes requises :</strong> date, player_name, distance, player_load</p>
            <p><strong>Colonnes optionnelles :</strong> high_speed_running, sprints, max_speed, accelerations, decelerations</p>
            <p><strong>Format date :</strong> YYYY-MM-DD</p>
            <p><strong>Nom joueur :</strong> Nom Prénom (matching automatique)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
