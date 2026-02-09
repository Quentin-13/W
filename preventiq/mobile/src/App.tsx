import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { LoginScreen } from "./screens/LoginScreen";
import { QuestionnaireScreen } from "./screens/QuestionnaireScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { mobileApi } from "./services/api";

type Screen = "login" | "questionnaire" | "history" | "profile";

function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (mobileApi.isLoggedIn()) {
      setIsLoggedIn(true);
      setScreen("questionnaire");
    }
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/service-worker.js").catch(() => {});
    }
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setScreen("questionnaire");
  };

  const handleLogout = () => {
    mobileApi.logout();
    setIsLoggedIn(false);
    setScreen("login");
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {screen === "login" && <LoginScreen onLogin={handleLogin} />}
      {screen === "questionnaire" && <QuestionnaireScreen onComplete={() => setScreen("history")} />}
      {screen === "history" && <HistoryScreen />}

      {isLoggedIn && (
        <nav style={{
          position: "fixed", bottom: 0, left: 0, right: 0,
          display: "flex", background: "white", borderTop: "1px solid #e2e8f0",
          padding: "8px 0", paddingBottom: "max(8px, env(safe-area-inset-bottom))",
        }}>
          {([
            { key: "questionnaire" as const, label: "Questionnaire", icon: "📋" },
            { key: "history" as const, label: "Historique", icon: "📊" },
            { key: "profile" as const, label: "Profil", icon: "👤" },
          ]).map((item) => (
            <button
              key={item.key}
              onClick={() => item.key === "profile" ? handleLogout() : setScreen(item.key)}
              style={{
                flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
                background: "none", border: "none", cursor: "pointer", padding: "8px",
                color: screen === item.key ? "#7c3aed" : "#94a3b8",
                fontWeight: screen === item.key ? 600 : 400,
                fontSize: "11px",
              }}
            >
              <span style={{ fontSize: "20px" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
