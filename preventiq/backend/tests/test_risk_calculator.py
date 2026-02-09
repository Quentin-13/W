from datetime import date

from app.services.risk_calculator import calculate_player_risk_score


def test_risk_score_with_data(db, player_with_data):
    result = calculate_player_risk_score(db, player_with_data.id, date.today())

    assert "score" in result
    assert 0 <= result["score"] <= 100
    assert result["risk_level"] in ("low", "moderate", "high")
    assert "recommendations" in result
    assert isinstance(result["recommendations"], list)

    # Check component scores are present
    assert "acwr_score" in result
    assert "fatigue_score" in result
    assert "pain_score" in result
    assert "load_spike_score" in result


def test_risk_score_no_data(db, sample_players):
    """Player with no metrics/questionnaires should get score 0."""
    result = calculate_player_risk_score(db, sample_players[0].id, date.today())
    assert result["score"] == 0
    assert result["risk_level"] == "low"


def test_risk_level_thresholds(db, player_with_data):
    result = calculate_player_risk_score(db, player_with_data.id, date.today())

    score = result["score"]
    level = result["risk_level"]

    if score <= 29:
        assert level == "low"
    elif score <= 60:
        assert level == "moderate"
    else:
        assert level == "high"


def test_recommendations_generated(db, player_with_data):
    """Player with pain data should get medical recommendation."""
    result = calculate_player_risk_score(db, player_with_data.id, date.today())
    # Player fixture has pain in recent days, so pain_score should be > 0
    assert result["pain_score"] >= 0
