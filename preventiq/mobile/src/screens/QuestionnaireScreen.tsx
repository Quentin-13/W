import { useState } from "react";
import { mobileApi } from "../services/api";

interface QuestionnaireScreenProps {
  onComplete: () => void;
}

const BODY_PARTS = [
  { id: "knee_right", label: "Genou D", x: 58, y: 62 },
  { id: "knee_left", label: "Genou G", x: 42, y: 62 },
  { id: "hamstring_right", label: "Ischio D", x: 58, y: 52 },
  { id: "hamstring_left", label: "Ischio G", x: 42, y: 52 },
  { id: "ankle_right", label: "Cheville D", x: 58, y: 78 },
  { id: "ankle_left", label: "Cheville G", x: 42, y: 78 },
  { id: "groin", label: "Aine", x: 50, y: 44 },
  { id: "calf_right", label: "Mollet D", x: 58, y: 70 },
  { id: "calf_left", label: "Mollet G", x: 42, y: 70 },
  { id: "back_lower", label: "Bas du dos", x: 50, y: 35 },
];

export function QuestionnaireScreen({ onComplete }: QuestionnaireScreenProps) {
  const [step, setStep] = useState(0);
  const [fatigue, setFatigue] = useState(5);
  const [sleep, setSleep] = useState(5);
  const [mood, setMood] = useState(5);
  const [hasPain, setHasPain] = useState(false);
  const [painLocations, setPainLocations] = useState<Record<string, number>>({});
  const [readyToPlay, setReadyToPlay] = useState("yes_100");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const togglePain = (partId: string) => {
    setPainLocations((prev) => {
      const next = { ...prev };
      if (next[partId]) {
        delete next[partId];
      } else {
        next[partId] = 5;
      }
      return next;
    });
  };

  const setPainIntensity = (partId: string, value: number) => {
    setPainLocations((prev) => ({ ...prev, [partId]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const user = mobileApi.getUser();
      await mobileApi.submitQuestionnaire({
        player_id: user.id,
        date: new Date().toISOString().split("T")[0],
        fatigue_level: fatigue,
        sleep_quality: sleep,
        has_pain: hasPain,
        pain_locations: hasPain && Object.keys(painLocations).length > 0 ? painLocations : null,
        mood_level: mood,
        ready_to_play: readyToPlay,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Erreur d'envoi");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: "24px", paddingBottom: "80px",
      }}>
        <div style={{ fontSize: "64px", marginBottom: "16px" }}>✅</div>
        <h2 style={{ fontSize: "22px", fontWeight: "bold", marginBottom: "8px" }}>Questionnaire envoyé !</h2>
        <p style={{ color: "#94a3b8", textAlign: "center" }}>Merci, on analyse tes données.</p>
        <button
          onClick={onComplete}
          style={{
            marginTop: "24px", padding: "12px 32px", borderRadius: "10px",
            background: "#7c3aed", color: "white", border: "none", fontSize: "16px",
            fontWeight: 600, cursor: "pointer",
          }}
        >
          Voir l'historique
        </button>
      </div>
    );
  }

  const steps = [
    // Step 0: Fatigue
    <div key="fatigue" style={{ textAlign: "center" }}>
      <h2 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>
        Comment te sens-tu ?
      </h2>
      <p style={{ color: "#94a3b8", marginBottom: "24px" }}>Niveau de fatigue</p>
      <div style={{ fontSize: "48px", fontWeight: "bold", color: fatigue >= 7 ? "#ef4444" : "#7c3aed" }}>
        {fatigue}
      </div>
      <input
        type="range" min="1" max="10" value={fatigue}
        onChange={(e) => setFatigue(Number(e.target.value))}
        style={{ width: "100%", marginTop: "16px", accentColor: "#7c3aed" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8" }}>
        <span>Frais</span><span>Épuisé</span>
      </div>
    </div>,

    // Step 1: Sleep
    <div key="sleep" style={{ textAlign: "center" }}>
      <h2 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>
        Qualité du sommeil ?
      </h2>
      <p style={{ color: "#94a3b8", marginBottom: "24px" }}>Comment as-tu dormi ?</p>
      <div style={{ fontSize: "48px", fontWeight: "bold", color: "#7c3aed" }}>{sleep}</div>
      <input
        type="range" min="1" max="10" value={sleep}
        onChange={(e) => setSleep(Number(e.target.value))}
        style={{ width: "100%", marginTop: "16px", accentColor: "#7c3aed" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8" }}>
        <span>Très mal</span><span>Parfait</span>
      </div>
    </div>,

    // Step 2: Mood
    <div key="mood" style={{ textAlign: "center" }}>
      <h2 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>
        Ton humeur ?
      </h2>
      <p style={{ color: "#94a3b8", marginBottom: "24px" }}>Comment te sens-tu mentalement ?</p>
      <div style={{ fontSize: "48px", fontWeight: "bold", color: "#7c3aed" }}>{mood}</div>
      <input
        type="range" min="1" max="10" value={mood}
        onChange={(e) => setMood(Number(e.target.value))}
        style={{ width: "100%", marginTop: "16px", accentColor: "#7c3aed" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8" }}>
        <span>Pas top</span><span>Au top</span>
      </div>
    </div>,

    // Step 3: Pain
    <div key="pain">
      <h2 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px", textAlign: "center" }}>
        As-tu des douleurs ?
      </h2>
      <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "20px" }}>
        <button
          onClick={() => { setHasPain(false); setPainLocations({}); }}
          style={{
            padding: "12px 24px", borderRadius: "10px", border: "2px solid",
            borderColor: !hasPain ? "#7c3aed" : "#e2e8f0",
            background: !hasPain ? "#f3e8ff" : "white",
            fontWeight: 600, cursor: "pointer",
          }}
        >Non</button>
        <button
          onClick={() => setHasPain(true)}
          style={{
            padding: "12px 24px", borderRadius: "10px", border: "2px solid",
            borderColor: hasPain ? "#ef4444" : "#e2e8f0",
            background: hasPain ? "#fef2f2" : "white",
            fontWeight: 600, cursor: "pointer",
          }}
        >Oui</button>
      </div>
      {hasPain && (
        <div>
          <p style={{ fontSize: "14px", color: "#94a3b8", textAlign: "center", marginBottom: "12px" }}>
            Touche les zones douloureuses :
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
            {BODY_PARTS.map((part) => (
              <div key={part.id}>
                <button
                  onClick={() => togglePain(part.id)}
                  style={{
                    padding: "8px 14px", borderRadius: "8px", fontSize: "13px",
                    border: "1px solid",
                    borderColor: painLocations[part.id] ? "#ef4444" : "#e2e8f0",
                    background: painLocations[part.id] ? "#fef2f2" : "white",
                    cursor: "pointer",
                  }}
                >
                  {part.label}
                </button>
                {painLocations[part.id] !== undefined && (
                  <input
                    type="range" min="1" max="10" value={painLocations[part.id]}
                    onChange={(e) => setPainIntensity(part.id, Number(e.target.value))}
                    style={{ width: "100%", accentColor: "#ef4444", marginTop: "4px" }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>,

    // Step 4: Ready to play
    <div key="ready" style={{ textAlign: "center" }}>
      <h2 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>
        Prêt à jouer ?
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
        {[
          { value: "yes_100", label: "Oui, 100%", emoji: "💪", color: "#00b894" },
          { value: "yes_tired", label: "Oui, mais fatigué", emoji: "😐", color: "#fdcb6e" },
          { value: "no", label: "Non", emoji: "❌", color: "#d63031" },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setReadyToPlay(opt.value)}
            style={{
              padding: "16px", borderRadius: "12px", border: "2px solid",
              borderColor: readyToPlay === opt.value ? opt.color : "#e2e8f0",
              background: readyToPlay === opt.value ? `${opt.color}15` : "white",
              fontSize: "16px", fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", gap: "12px",
            }}
          >
            <span style={{ fontSize: "24px" }}>{opt.emoji}</span>
            {opt.label}
          </button>
        ))}
      </div>
    </div>,
  ];

  return (
    <div style={{ flex: 1, padding: "24px", paddingBottom: "100px" }}>
      {/* Progress */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "32px" }}>
        {steps.map((_, i) => (
          <div key={i} style={{
            flex: 1, height: "4px", borderRadius: "2px",
            background: i <= step ? "#7c3aed" : "#e2e8f0",
            transition: "background 0.3s",
          }} />
        ))}
      </div>

      {steps[step]}

      {error && (
        <p style={{ color: "#ef4444", textAlign: "center", marginTop: "16px", fontSize: "14px" }}>{error}</p>
      )}

      <div style={{ display: "flex", gap: "12px", marginTop: "32px" }}>
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            style={{
              flex: 1, padding: "14px", borderRadius: "10px", border: "1px solid #e2e8f0",
              background: "white", fontSize: "16px", fontWeight: 600, cursor: "pointer",
            }}
          >Retour</button>
        )}
        {step < steps.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            style={{
              flex: 1, padding: "14px", borderRadius: "10px",
              background: "#7c3aed", color: "white", border: "none",
              fontSize: "16px", fontWeight: 600, cursor: "pointer",
            }}
          >Suivant</button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1, padding: "14px", borderRadius: "10px",
              background: loading ? "#a78bfa" : "#7c3aed", color: "white",
              border: "none", fontSize: "16px", fontWeight: 600, cursor: "pointer",
            }}
          >{loading ? "Envoi..." : "Valider"}</button>
        )}
      </div>
    </div>
  );
}
