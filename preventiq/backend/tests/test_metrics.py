from datetime import date


def test_create_questionnaire(client, sample_players):
    player_id = str(sample_players[0].id)
    response = client.post("/api/v1/questionnaires", json={
        "player_id": player_id,
        "date": date.today().isoformat(),
        "fatigue_level": 7,
        "sleep_quality": 6,
        "has_pain": True,
        "pain_locations": {"knee_right": 5},
        "mood_level": 6,
        "ready_to_play": "yes_tired",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["fatigue_level"] == 7
    assert data["has_pain"] is True


def test_duplicate_questionnaire(client, sample_players):
    player_id = str(sample_players[0].id)
    payload = {
        "player_id": player_id,
        "date": date.today().isoformat(),
        "fatigue_level": 5,
        "sleep_quality": 5,
        "has_pain": False,
        "mood_level": 5,
    }
    client.post("/api/v1/questionnaires", json=payload)
    response = client.post("/api/v1/questionnaires", json=payload)
    assert response.status_code == 409


def test_questionnaire_validation(client, sample_players):
    player_id = str(sample_players[0].id)
    response = client.post("/api/v1/questionnaires", json={
        "player_id": player_id,
        "date": date.today().isoformat(),
        "fatigue_level": 11,  # Invalid: max 10
        "sleep_quality": 5,
        "mood_level": 5,
    })
    assert response.status_code == 422


def test_get_daily_risk_scores(client, auth_headers, player_with_data):
    response = client.get("/api/v1/risk-scores/daily", headers=auth_headers)
    assert response.status_code == 200


def test_get_player_risk_scores(client, auth_headers, player_with_data):
    player_id = str(player_with_data.id)
    response = client.get(f"/api/v1/risk-scores/player/{player_id}", headers=auth_headers)
    assert response.status_code == 200


def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
