import { useState, useEffect } from "react";
import { mobileApi } from "../services/api";

interface QuestionnaireEntry {
  id: string;
  date: string;
  fatigue_level: number;
  sleep_quality: number;
  mood_level: number;
  has_pain: boolean;
  ready_to_play: string | null;
}

export function HistoryScreen() {
  const [history, setHistory] = useState<QuestionnaireEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = mobileApi.getUser();
    if (user) {
      mobileApi.getQuestionnaireHistory(user.id, 7)
        .then(setHistory)
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

  const getBarColor = (value: number) => {
    if (value >= 7) return "#ef4444";
    if (value >= 5) return "#f59e0b";
    return "#10b981";
  };

  return (
    <div style={{ padding: "24px", paddingBottom: "100px" }}>
      <h1 style={{ fontSize: "22px", fontWeight: "bold", marginBottom: "24px" }}>
        Historique (7 jours)
      </h1>

      {loading ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Chargement...</p>
      ) : history.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 0" }}>
          <p style={{ fontSize: "48px", marginBottom: "12px" }}>📋</p>
          <p style={{ color: "#94a3b8" }}>Aucun questionnaire enregistré</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {history.map((entry) => (
            <div
              key={entry.id}
              style={{
                background: "white", borderRadius: "12px", padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <span style={{ fontWeight: 600 }}>
                  {new Date(entry.date).toLocaleDateString("fr-FR", {
                    weekday: "short", day: "numeric", month: "short",
                  })}
                </span>
                <span style={{
                  fontSize: "12px", padding: "2px 8px", borderRadius: "6px",
                  background: entry.has_pain ? "#fef2f2" : "#f0fdf4",
                  color: entry.has_pain ? "#ef4444" : "#10b981",
                }}>
                  {entry.has_pain ? "Douleur" : "OK"}
                </span>
              </div>

              {[
                { label: "Fatigue", value: entry.fatigue_level },
                { label: "Sommeil", value: entry.sleep_quality },
                { label: "Humeur", value: entry.mood_level },
              ].map((metric) => (
                <div key={metric.label} style={{ marginBottom: "8px" }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: "13px", marginBottom: "4px",
                  }}>
                    <span style={{ color: "#64748b" }}>{metric.label}</span>
                    <span style={{ fontWeight: 600 }}>{metric.value}/10</span>
                  </div>
                  <div style={{ height: "6px", borderRadius: "3px", background: "#f1f5f9", overflow: "hidden" }}>
                    <div style={{
                      height: "100%", borderRadius: "3px",
                      background: getBarColor(metric.label === "Fatigue" ? metric.value : 11 - metric.value),
                      width: `${metric.value * 10}%`,
                      transition: "width 0.3s",
                    }} />
                  </div>
                </div>
              ))}

              <div style={{ marginTop: "8px", fontSize: "13px", color: "#64748b" }}>
                Prêt : <span style={{ fontWeight: 500 }}>
                  {entry.ready_to_play === "yes_100" ? "Oui 100%" :
                   entry.ready_to_play === "yes_tired" ? "Oui (fatigué)" : "Non"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
