import { useState } from "react";
import { mobileApi } from "../services/api";

interface LoginScreenProps {
  onLogin: () => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await mobileApi.login(email, password);
      onLogin();
    } catch {
      setError("Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", padding: "24px",
      background: "linear-gradient(135deg, #f3e8ff, #e0e7ff)",
    }}>
      <div style={{
        background: "white", borderRadius: "16px", padding: "32px",
        width: "100%", maxWidth: "400px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "14px",
            background: "#7c3aed", color: "white", display: "flex",
            alignItems: "center", justifyContent: "center", margin: "0 auto 12px",
            fontSize: "24px", fontWeight: "bold",
          }}>P</div>
          <h1 style={{ fontSize: "24px", fontWeight: "bold" }}>PreventIQ</h1>
          <p style={{ color: "#94a3b8", fontSize: "14px", marginTop: "4px" }}>
            Connecte-toi pour remplir ton questionnaire
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "14px", fontWeight: 500, display: "block", marginBottom: "6px" }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton@email.com"
              required
              style={{
                width: "100%", padding: "12px", borderRadius: "8px",
                border: "1px solid #e2e8f0", fontSize: "16px", outline: "none",
              }}
            />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <label style={{ fontSize: "14px", fontWeight: 500, display: "block", marginBottom: "6px" }}>
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: "100%", padding: "12px", borderRadius: "8px",
                border: "1px solid #e2e8f0", fontSize: "16px", outline: "none",
              }}
            />
          </div>

          {error && (
            <p style={{ color: "#ef4444", fontSize: "14px", textAlign: "center", marginBottom: "16px" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "14px", borderRadius: "10px",
              background: loading ? "#a78bfa" : "#7c3aed", color: "white",
              border: "none", fontSize: "16px", fontWeight: 600, cursor: "pointer",
            }}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
