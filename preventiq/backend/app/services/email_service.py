from loguru import logger

from app.core.config import get_settings


def send_email(to: str | list[str], subject: str, html: str, attachments: list | None = None) -> bool:
    """Send email via Resend API."""
    settings = get_settings()

    if not settings.RESEND_API_KEY or settings.RESEND_API_KEY == "re_xxx":
        logger.warning(f"Email not configured. Would send to {to}: {subject}")
        return False

    try:
        import resend
        resend.api_key = settings.RESEND_API_KEY

        params: dict = {
            "from": f"PreventIQ <noreply@{settings.FRONTEND_URL.replace('https://', '').replace('http://', '')}>",
            "to": to if isinstance(to, list) else [to],
            "subject": subject,
            "html": html,
        }
        if attachments:
            params["attachments"] = attachments

        resend.Emails.send(params)
        logger.info(f"Email sent to {to}: {subject}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
        return False


def send_risk_alert(staff_emails: list[str], player_name: str, score: int, recommendations: list[dict]) -> bool:
    """Send high-risk alert email to staff."""
    recs_html = "".join(f"<li>{r.get('message', '')}</li>" for r in recommendations)

    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #6c5ce7; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">⚠️ Alerte Risque Élevé</h1>
            <p style="margin: 5px 0 0;">PreventIQ — Monitoring Blessures</p>
        </div>
        <div style="background: #fff; padding: 20px; border: 1px solid #dfe6e9; border-radius: 0 0 8px 8px;">
            <h2 style="color: #d63031;">{player_name} — Score: {score}/100</h2>
            <p>Ce joueur présente un risque élevé de blessure. Voici les recommandations :</p>
            <ul>{recs_html}</ul>
            <p style="margin-top: 20px;">
                <a href="{get_settings().FRONTEND_URL}/dashboard"
                   style="background: #6c5ce7; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                    Voir le Dashboard
                </a>
            </p>
        </div>
    </div>
    """
    return send_email(staff_emails, f"⚠️ Alerte: {player_name} — Score {score}/100", html)


def send_questionnaire_reminder(player_email: str, player_name: str) -> bool:
    """Send questionnaire reminder to player."""
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #6c5ce7; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">📋 Questionnaire du jour</h1>
        </div>
        <div style="background: #fff; padding: 20px; border: 1px solid #dfe6e9; border-radius: 0 0 8px 8px;">
            <p>Salut {player_name} !</p>
            <p>N'oublie pas de remplir ton questionnaire quotidien. Ça ne prend que 30 secondes !</p>
            <p style="margin-top: 20px;">
                <a href="{get_settings().FRONTEND_URL}/questionnaire"
                   style="background: #6c5ce7; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                    Remplir maintenant
                </a>
            </p>
        </div>
    </div>
    """
    return send_email(player_email, "📋 PreventIQ — Questionnaire du jour", html)
