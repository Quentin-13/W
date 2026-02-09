const API_URL = "http://localhost:8000";

class MobileApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getToken(): string | null {
    return localStorage.getItem("mobile_token");
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    const token = this.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }

  async login(email: string, password: string) {
    const res = await fetch(`${this.baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("Échec de connexion");
    const data = await res.json();
    localStorage.setItem("mobile_token", data.access_token);
    localStorage.setItem("mobile_user", JSON.stringify(data.user));
    return data;
  }

  async submitQuestionnaire(data: Record<string, unknown>) {
    const res = await fetch(`${this.baseUrl}/api/v1/questionnaires`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Erreur" }));
      throw new Error(err.detail);
    }
    return res.json();
  }

  async getQuestionnaireHistory(playerId: string, days = 7) {
    const res = await fetch(
      `${this.baseUrl}/api/v1/questionnaires/player/${playerId}?days=${days}`,
      { headers: this.getHeaders() }
    );
    if (!res.ok) throw new Error("Erreur chargement");
    return res.json();
  }

  logout() {
    localStorage.removeItem("mobile_token");
    localStorage.removeItem("mobile_user");
  }

  isLoggedIn() {
    return !!this.getToken();
  }

  getUser() {
    const raw = localStorage.getItem("mobile_user");
    return raw ? JSON.parse(raw) : null;
  }
}

export const mobileApi = new MobileApi(API_URL);
