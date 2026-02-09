export interface User {
  id: string;
  club_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface Player {
  id: string;
  club_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  position: string | null;
  jersey_number: number | null;
  date_of_birth: string | null;
  photo_url: string | null;
  is_active: boolean;
  created_at: string;
  current_risk_score: number | null;
  risk_level: string | null;
  trend: string | null;
}

export interface PlayerDetail extends Player {
  risk_scores: RiskScore[];
  recent_questionnaires: Questionnaire[];
  recent_metrics: PlayerMetric[];
}

export interface RiskScore {
  id: string;
  player_id: string;
  date: string;
  score: number;
  risk_level: string;
  acwr_score: number;
  fatigue_score: number;
  pain_score: number;
  load_spike_score: number;
  asymmetry_score: number;
  recommendations: Recommendation[] | null;
  created_at: string;
}

export interface DailyRiskScore {
  player_id: string;
  player_name: string;
  position: string | null;
  score: number;
  risk_level: string;
  trend: string | null;
  recommendations: Recommendation[] | null;
}

export interface Recommendation {
  type: string;
  priority: string;
  message: string;
}

export interface Questionnaire {
  id: string;
  player_id: string;
  date: string;
  fatigue_level: number;
  sleep_quality: number;
  has_pain: boolean;
  pain_locations: Record<string, number> | null;
  mood_level: number;
  ready_to_play: string | null;
  created_at: string;
}

export interface PlayerMetric {
  id: string;
  player_id: string;
  session_id: string;
  date: string;
  total_distance: number | null;
  high_speed_running: number | null;
  sprint_distance: number | null;
  num_sprints: number | null;
  player_load: number | null;
  max_speed: number | null;
  acute_load: number | null;
  chronic_load: number | null;
  acwr: number | null;
}

export interface Report {
  id: string;
  club_id: string;
  week_start: string;
  week_end: string;
  report_type: string;
  pdf_url: string | null;
  sent_at: string | null;
  recipients: string[] | null;
  created_at: string;
}

export interface UploadResult {
  task_id: string;
  status: string;
}

export interface UploadStatus {
  status: string;
  players_processed?: number;
  errors?: string[];
}
