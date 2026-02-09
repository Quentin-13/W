import uuid
from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, StaticPool
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.core.security import get_password_hash, create_access_token
from app.main import app
from app.models.club import Club
from app.models.user import User
from app.models.player import Player
from app.models.metric import Questionnaire, TrainingSession, PlayerMetric, RiskScore

TEST_DATABASE_URL = "sqlite://"

engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def club(db):
    c = Club(name="Test FC", subscription_tier="pro", subscription_status="active")
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@pytest.fixture
def admin_user(db, club):
    u = User(
        club_id=club.id,
        email="admin@test.com",
        hashed_password=get_password_hash("password123"),
        first_name="Admin",
        last_name="Test",
        role="admin",
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return u


@pytest.fixture
def coach_user(db, club):
    u = User(
        club_id=club.id,
        email="coach@test.com",
        hashed_password=get_password_hash("password123"),
        first_name="Coach",
        last_name="Test",
        role="coach",
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return u


@pytest.fixture
def viewer_user(db, club):
    u = User(
        club_id=club.id,
        email="viewer@test.com",
        hashed_password=get_password_hash("password123"),
        first_name="Viewer",
        last_name="Test",
        role="viewer",
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return u


@pytest.fixture
def admin_token(admin_user):
    return create_access_token(subject=str(admin_user.id))


@pytest.fixture
def coach_token(coach_user):
    return create_access_token(subject=str(coach_user.id))


@pytest.fixture
def viewer_token(viewer_user):
    return create_access_token(subject=str(viewer_user.id))


@pytest.fixture
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture
def sample_players(db, club):
    players = []
    names = [("Lucas", "Dupont", "ATT"), ("Théo", "Martin", "MID"), ("Hugo", "Bernard", "DEF")]
    for first, last, pos in names:
        p = Player(
            club_id=club.id,
            first_name=first,
            last_name=last,
            position=pos,
            jersey_number=len(players) + 1,
            email=f"{first.lower()}@test.com",
        )
        db.add(p)
        players.append(p)
    db.commit()
    for p in players:
        db.refresh(p)
    return players


@pytest.fixture
def player_with_data(db, club, sample_players):
    """First sample player with 14 days of metrics and questionnaires."""
    player = sample_players[0]
    today = date.today()

    for i in range(14):
        d = today - timedelta(days=i)

        # Training session
        session = TrainingSession(club_id=club.id, session_date=d, session_type="training")
        db.add(session)
        db.flush()

        # Metric
        load = 350.0 + (i * 10)
        metric = PlayerMetric(
            player_id=player.id,
            session_id=session.id,
            date=d,
            total_distance=7500.0,
            player_load=load,
            num_sprints=12,
            acute_load=load,
            chronic_load=380.0,
            acwr=load / 380.0,
        )
        db.add(metric)

        # Questionnaire
        q = Questionnaire(
            player_id=player.id,
            date=d,
            fatigue_level=min(5 + i % 4, 10),
            sleep_quality=7,
            has_pain=i < 4,
            pain_locations={"knee_right": 5} if i < 4 else None,
            mood_level=6,
            ready_to_play="yes_tired" if i < 4 else "yes_100",
        )
        db.add(q)

    db.commit()
    return player
