import uuid
from datetime import date, timedelta, datetime, timezone

from sqlalchemy.orm import Session
from sqlalchemy import func
from loguru import logger

from app.models.club import Club
from app.models.player import Player
from app.models.metric import RiskScore, PlayerMetric, Questionnaire
from app.models.report import Report


REPORT_HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 40px; color: #1a1a2e; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #6c5ce7; padding-bottom: 20px; margin-bottom: 30px; }
  .header h1 { color: #6c5ce7; font-size: 28px; margin: 0; }
  .header .club-name { font-size: 18px; color: #636e72; }
  .header .week { font-size: 14px; color: #636e72; }
  .section { margin-bottom: 30px; }
  .section h2 { color: #2d3436; font-size: 20px; border-bottom: 2px solid #dfe6e9; padding-bottom: 8px; }
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
  .stat-card { background: #f8f9fa; border-radius: 8px; padding: 15px; text-align: center; }
  .stat-card .value { font-size: 32px; font-weight: bold; color: #6c5ce7; }
  .stat-card .label { font-size: 12px; color: #636e72; margin-top: 5px; }
  .risk-high { color: #d63031; }
  .risk-moderate { color: #fdcb6e; }
  .risk-low { color: #00b894; }
  table { width: 100%; border-collapse: collapse; margin-top: 15px; }
  th { background: #6c5ce7; color: white; padding: 10px; text-align: left; font-size: 13px; }
  td { padding: 10px; border-bottom: 1px solid #dfe6e9; font-size: 13px; }
  tr:nth-child(even) { background: #f8f9fa; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: bold; color: white; }
  .badge-high { background: #d63031; }
  .badge-moderate { background: #fdcb6e; color: #2d3436; }
  .badge-low { background: #00b894; }
  .recommendations { background: #f8f9fa; border-left: 4px solid #6c5ce7; padding: 15px; margin-top: 15px; }
  .recommendations li { margin-bottom: 8px; }
  .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #b2bec3; border-top: 1px solid #dfe6e9; padding-top: 15px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1>PreventIQ</h1>
      <div class="club-name">{{ club_name }}</div>
    </div>
    <div style="text-align: right;">
      <div style="font-size: 18px; font-weight: bold;">RAPPORT HEBDOMADAIRE</div>
      <div class="week">Semaine du {{ week_start }} au {{ week_end }}</div>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <div class="value">{{ total_players }}</div>
      <div class="label">Joueurs analysés</div>
    </div>
    <div class="stat-card">
      <div class="value risk-high">{{ high_risk_count }}</div>
      <div class="label">Risque élevé</div>
    </div>
    <div class="stat-card">
      <div class="value risk-moderate">{{ moderate_risk_count }}</div>
      <div class="label">Risque modéré</div>
    </div>
    <div class="stat-card">
      <div class="value risk-low">{{ low_risk_count }}</div>
      <div class="label">Risque faible</div>
    </div>
  </div>

  <div class="section">
    <h2>Joueurs à surveiller</h2>
    <table>
      <thead>
        <tr>
          <th>Joueur</th>
          <th>Position</th>
          <th>Score</th>
          <th>Niveau</th>
          <th>Recommandation</th>
        </tr>
      </thead>
      <tbody>
        {% for player in top_risk_players %}
        <tr>
          <td><strong>{{ player.name }}</strong></td>
          <td>{{ player.position }}</td>
          <td>{{ player.score }}</td>
          <td><span class="badge badge-{{ player.risk_level }}">{{ player.risk_level | upper }}</span></td>
          <td>{{ player.top_recommendation }}</td>
        </tr>
        {% endfor %}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>Charge d'entraînement de l'équipe</h2>
    <table>
      <thead>
        <tr>
          <th>Métrique</th>
          <th>Moyenne</th>
          <th>Min</th>
          <th>Max</th>
          <th>Tendance</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Distance totale (m)</td>
          <td>{{ avg_distance }}</td>
          <td>{{ min_distance }}</td>
          <td>{{ max_distance }}</td>
          <td>{{ distance_trend }}</td>
        </tr>
        <tr>
          <td>Player Load (UA)</td>
          <td>{{ avg_load }}</td>
          <td>{{ min_load }}</td>
          <td>{{ max_load }}</td>
          <td>{{ load_trend }}</td>
        </tr>
        <tr>
          <td>Sprints</td>
          <td>{{ avg_sprints }}</td>
          <td>{{ min_sprints }}</td>
          <td>{{ max_sprints }}</td>
          <td>-</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>Recommandations globales</h2>
    <div class="recommendations">
      <ul>
        {% for rec in global_recommendations %}
        <li>{{ rec }}</li>
        {% endfor %}
      </ul>
    </div>
  </div>

  <div class="footer">
    Généré par PreventIQ — {{ generated_at }} — Confidentiel
  </div>
</body>
</html>
"""


def generate_pdf_report(db: Session, club_id: uuid.UUID, week_start: date, week_end: date) -> str | None:
    """
    Generate weekly PDF report for a club.
    Returns PDF URL on Supabase Storage (or local path in dev).
    """
    club = db.query(Club).filter(Club.id == club_id).first()
    if not club:
        logger.error(f"Club {club_id} not found")
        return None

    players = db.query(Player).filter(
        Player.club_id == club_id, Player.is_active.is_(True)
    ).all()

    # Gather risk scores for the week
    player_data = []
    high_count = 0
    moderate_count = 0
    low_count = 0

    for player in players:
        latest_score = (
            db.query(RiskScore)
            .filter(
                RiskScore.player_id == player.id,
                RiskScore.date >= week_start,
                RiskScore.date <= week_end,
            )
            .order_by(RiskScore.date.desc())
            .first()
        )
        if latest_score:
            if latest_score.risk_level == "high":
                high_count += 1
            elif latest_score.risk_level == "moderate":
                moderate_count += 1
            else:
                low_count += 1

            top_rec = ""
            if latest_score.recommendations:
                top_rec = latest_score.recommendations[0].get("message", "") if latest_score.recommendations else ""

            player_data.append({
                "name": f"{player.last_name} {player.first_name}",
                "position": player.position or "-",
                "score": latest_score.score,
                "risk_level": latest_score.risk_level,
                "top_recommendation": top_rec,
            })

    # Sort by score desc
    player_data.sort(key=lambda x: x["score"], reverse=True)

    # Gather metrics stats
    metrics = (
        db.query(PlayerMetric)
        .filter(
            PlayerMetric.player_id.in_([p.id for p in players]),
            PlayerMetric.date >= week_start,
            PlayerMetric.date <= week_end,
        )
        .all()
    )

    distances = [m.total_distance for m in metrics if m.total_distance]
    loads = [m.player_load for m in metrics if m.player_load]
    sprints = [m.num_sprints for m in metrics if m.num_sprints]

    # Global recommendations
    global_recs = []
    if high_count > 0:
        global_recs.append(f"{high_count} joueur(s) en risque élevé — planifier des séances de récupération")
    if any(p["score"] > 70 for p in player_data):
        global_recs.append("Séances de renforcement symétrique recommandées")
    global_recs.append("Continuer le monitoring quotidien via questionnaires")

    # Render HTML
    from jinja2 import Template
    template = Template(REPORT_HTML_TEMPLATE)
    html = template.render(
        club_name=club.name,
        week_start=week_start.strftime("%d/%m/%Y"),
        week_end=week_end.strftime("%d/%m/%Y"),
        total_players=len(players),
        high_risk_count=high_count,
        moderate_risk_count=moderate_count,
        low_risk_count=low_count,
        top_risk_players=player_data[:10],
        avg_distance=f"{sum(distances) / len(distances):.0f}" if distances else "N/A",
        min_distance=f"{min(distances):.0f}" if distances else "N/A",
        max_distance=f"{max(distances):.0f}" if distances else "N/A",
        distance_trend="—",
        avg_load=f"{sum(loads) / len(loads):.0f}" if loads else "N/A",
        min_load=f"{min(loads):.0f}" if loads else "N/A",
        max_load=f"{max(loads):.0f}" if loads else "N/A",
        load_trend="—",
        avg_sprints=f"{sum(sprints) / len(sprints):.0f}" if sprints else "N/A",
        min_sprints=f"{min(sprints)}" if sprints else "N/A",
        max_sprints=f"{max(sprints)}" if sprints else "N/A",
        global_recommendations=global_recs,
        generated_at=datetime.now(timezone.utc).strftime("%d/%m/%Y %H:%M UTC"),
    )

    # Generate PDF
    try:
        from weasyprint import HTML
        pdf_bytes = HTML(string=html).write_pdf()
    except Exception as e:
        logger.error(f"WeasyPrint failed: {e}. Saving HTML fallback.")
        pdf_bytes = html.encode("utf-8")

    # Upload to Supabase Storage (or save locally in dev)
    pdf_url = _upload_to_storage(pdf_bytes, club_id, week_start)

    # Save report record
    report = Report(
        club_id=club_id,
        week_start=week_start,
        week_end=week_end,
        report_type="weekly",
        pdf_url=pdf_url,
    )
    db.add(report)
    db.commit()

    logger.info(f"Report generated for club {club.name}: {pdf_url}")
    return pdf_url


def _upload_to_storage(pdf_bytes: bytes, club_id: uuid.UUID, week_start: date) -> str:
    """Upload PDF to Supabase Storage. Falls back to local path."""
    filename = f"reports/{club_id}/{week_start.isoformat()}_weekly.pdf"

    try:
        from app.core.config import get_settings
        settings = get_settings()
        if settings.SUPABASE_URL and settings.SUPABASE_SERVICE_KEY and settings.SUPABASE_URL != "https://xxx.supabase.co":
            from supabase import create_client
            supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
            supabase.storage.from_("reports").upload(filename, pdf_bytes)
            return f"{settings.SUPABASE_URL}/storage/v1/object/public/reports/{filename}"
    except Exception as e:
        logger.warning(f"Supabase upload failed: {e}")

    # Fallback: return a placeholder URL
    return f"/static/reports/{filename}"
