def test_get_players(client, auth_headers, sample_players):
    response = client.get("/api/v1/players/", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 3


def test_get_players_filter_position(client, auth_headers, sample_players):
    response = client.get("/api/v1/players/?position=ATT", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["position"] == "ATT"


def test_get_player_detail(client, auth_headers, sample_players):
    player_id = str(sample_players[0].id)
    response = client.get(f"/api/v1/players/{player_id}", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["first_name"] == "Lucas"
    assert "risk_scores" in data
    assert "recent_questionnaires" in data


def test_create_player(client, auth_headers):
    response = client.post("/api/v1/players/", headers=auth_headers, json={
        "first_name": "Kylian",
        "last_name": "Mbappé",
        "position": "ATT",
        "jersey_number": 7,
    })
    assert response.status_code == 201
    assert response.json()["first_name"] == "Kylian"


def test_create_player_viewer_forbidden(client, viewer_token):
    response = client.post(
        "/api/v1/players/",
        headers={"Authorization": f"Bearer {viewer_token}"},
        json={"first_name": "Test", "last_name": "Player"},
    )
    assert response.status_code == 403


def test_update_player(client, auth_headers, sample_players):
    player_id = str(sample_players[0].id)
    response = client.put(f"/api/v1/players/{player_id}", headers=auth_headers, json={
        "jersey_number": 99,
    })
    assert response.status_code == 200
    assert response.json()["jersey_number"] == 99


def test_delete_player_soft(client, auth_headers, sample_players):
    player_id = str(sample_players[0].id)
    response = client.delete(f"/api/v1/players/{player_id}", headers=auth_headers)
    assert response.status_code == 204

    # Should not appear in active players list
    response = client.get("/api/v1/players/", headers=auth_headers)
    ids = [p["id"] for p in response.json()]
    assert player_id not in ids


def test_get_nonexistent_player(client, auth_headers):
    response = client.get("/api/v1/players/00000000-0000-0000-0000-000000000000", headers=auth_headers)
    assert response.status_code == 404
