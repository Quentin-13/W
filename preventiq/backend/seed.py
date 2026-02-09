"""Seed database with test data: 1 club, 5 users, 25 players, sample metrics."""
import uuid
import random
from datetime import date, timedelta

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models.club import Club
from app.models.user import User
from app.models.player import Player
from app.models.metric import Questionnaire, TrainingSession, PlayerMetric, RiskScore

POSITIONS = ["GK", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "MID", "ATT", "ATT", "ATT"]

PLAYER_NAMES = [
    ("Lucas", "Dupont"), ("Théo", "Martin"), ("Hugo", "Bernard"), ("Nathan", "Thomas"),
    ("Enzo", "Petit"), ("Raphaël", "Robert"), ("Arthur", "Richard"), ("Louis", "Durand"),
    ("Jules", "Dubois"), ("Adam", "Moreau"), ("Léo", "Laurent"), ("Gabriel", "Simon"),
    ("Mathis", "Michel"), ("Ethan", "Lefebvre"), ("Noah", "Leroy"), ("Maxime", "Roux"),
    ("Paul", "David"), ("Sacha", "Bertrand"), ("Tom", "Morel"), ("Liam", "Fournier"),
    ("Timéo", "Girard"), ("Nolan", "Bonnet"), ("Samuel", "Dupuis"), ("Clément", "Lambert"),
    ("Axel", "Fontaine"),
]


def seed():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(Club).first():
            print("Database already seeded. Skipping.")
            return

        # Create club
        club = Club(name="FC Toulouse Academy", subscription_tier="pro", subscription_status="active")
        db.add(club)
        db.flush()

        # Create users
        users_data = [
            ("admin@preventiq.com", "Admin", "PreventIQ", "admin"),
            ("coach@toulouse.fr", "Jean", "Dupont", "coach"),
            ("medical@toulouse.fr", "Marie", "Duval", "medical"),
            ("prep@toulouse.fr", "Pierre", "Martin", "coach"),
            ("viewer@toulouse.fr", "Sophie", "Bernard", "viewer"),
        ]
        for email, first, last, role in users_data:
            user = User(
                club_id=club.id,
                email=email,
                hashed_password=get_password_hash("password123"),
                first_name=first,
                last_name=last,
                role=role,
            )
            db.add(user)
        db.flush()

        uploader = db.query(User).filter(User.email == "admin@preventiq.com").first()

        # Create 25 players
        players = []
        for i, (first, last) in enumerate(PLAYER_NAMES):
            pos = POSITIONS[i % len(POSITIONS)]
            player = Player(
                club_id=club.id,
                first_name=first,
                last_name=last,
                email=f"{first.lower()}.{last.lower()}@toulouse.fr",
                position=pos,
                jersey_number=i + 1,
                date_of_birth=date(2000 + random.randint(0, 5), random.randint(1, 12), random.randint(1, 28)),
            )
            db.add(player)
            players.append(player)
        db.flush()

        # Generate 30 days of data for each player
        today = date.today()
        for day_offset in range(30, 0, -1):
            d = today - timedelta(days=day_offset)

            # Training session
            session = TrainingSession(
                club_id=club.id,
                session_date=d,
                session_type=random.choice(["training", "training", "training", "match", "recovery"]),
                uploaded_by=uploader.id,
            )
            db.add(session)
            db.flush()

            for player in players:
                # Questionnaire (80% chance of filling)
                if random.random() < 0.8:
                    fatigue = random.randint(3, 9)
                    has_pain = random.random() < 0.25
                    pain_locs = None
                    if has_pain:
                        body_parts = ["knee_right", "knee_left", "hamstring_right", "hamstring_left",
                                      "ankle_right", "ankle_left", "groin", "calf_right"]
                        selected = random.sample(body_parts, random.randint(1, 2))
                        pain_locs = {p: random.randint(3, 8) for p in selected}

                    q = Questionnaire(
                        player_id=player.id,
                        date=d,
                        fatigue_level=fatigue,
                        sleep_quality=random.randint(4, 9),
                        has_pain=has_pain,
                        pain_locations=pain_locs,
                        mood_level=random.randint(4, 9),
                        ready_to_play=random.choice(["yes_100", "yes_100", "yes_tired", "no"]),
                    )
                    db.add(q)

                # Player metrics
                base_distance = random.uniform(5000, 10000)
                base_load = random.uniform(250, 550)
                metric = PlayerMetric(
                    player_id=player.id,
                    session_id=session.id,
                    date=d,
                    total_distance=base_distance,
                    high_speed_running=base_distance * random.uniform(0.1, 0.2),
                    sprint_distance=base_distance * random.uniform(0.03, 0.08),
                    num_sprints=random.randint(5, 25),
                    num_accelerations=random.randint(20, 80),
                    num_decelerations=random.randint(20, 80),
                    player_load=base_load,
                    max_speed=random.uniform(7.0, 10.5),
                    acute_load=base_load * random.uniform(0.9, 1.1),
                    chronic_load=base_load * random.uniform(0.85, 1.05),
                    acwr=random.uniform(0.7, 1.6),
                )
                db.add(metric)

                # Risk score
                score = random.randint(10, 85)
                if score <= 29:
                    level = "low"
                elif score <= 60:
                    level = "moderate"
                else:
                    level = "high"

                rs = RiskScore(
                    player_id=player.id,
                    date=d,
                    score=score,
                    risk_level=level,
                    acwr_score=random.randint(0, 30),
                    fatigue_score=random.randint(0, 25),
                    pain_score=random.randint(0, 30),
                    load_spike_score=random.randint(0, 15),
                    asymmetry_score=0,
                    recommendations=[
                        {"type": "monitoring", "priority": "medium", "message": "Monitoring standard"}
                    ] if level == "low" else [
                        {"type": "reduce_load", "priority": "high", "message": "Réduire charge de 20-30%"}
                    ],
                )
                db.add(rs)

        db.commit()
        print(f"Seeded: 1 club, 5 users, 25 players, 30 days of data")
        print(f"Login: admin@preventiq.com / password123")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
