# PreventIQ

Plateforme SaaS de prévention des blessures sportives pour clubs de football.

## Architecture

```
preventiq/
├── backend/          # Python FastAPI + Celery
├── frontend/         # Next.js 14 (App Router)
├── mobile/           # PWA React (questionnaire joueurs)
└── docker-compose.yml
```

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Backend API | Python 3.11, FastAPI, SQLAlchemy, Pydantic |
| Base de données | PostgreSQL 15 |
| Tâches async | Celery + Redis |
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Data fetching | React Query, Zustand |
| Graphiques | Recharts |
| Mobile | PWA React + Service Worker |
| PDF | WeasyPrint (HTML → PDF) |
| Email | Resend |
| Infrastructure | Railway (backend), Vercel (frontend), Supabase (DB + Storage) |

## Fonctionnalités

- **Monitoring quotidien** : Questionnaires joueurs (fatigue, sommeil, douleurs, humeur)
- **Upload GPS** : Import CSV de données d'entraînement (distance, sprints, player load)
- **Algorithme de risque** : Score 0-100 basé sur ACWR, fatigue, douleur, spike charge
- **Dashboard staff** : Vue équipe, détail joueur, filtres, graphiques
- **Alertes automatiques** : Email si score > 60
- **Rapports PDF** : Hebdomadaires avec métriques et recommandations
- **Multi-tenant** : Isolation complète des données par club

## Démarrage rapide (développement local)

### Prérequis
- Docker & Docker Compose
- Node.js 18+
- Python 3.11+

### 1. Lancer les services

```bash
# Cloner et aller dans le projet
cd preventiq

# Lancer PostgreSQL + Redis
docker-compose up -d postgres redis

# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env .env.local  # Éditer si nécessaire

# Lancer les migrations
alembic upgrade head

# Seed data (1 club, 5 users, 25 joueurs, 30 jours de data)
python seed.py

# Lancer le serveur
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### 3. Mobile PWA

```bash
cd mobile
npm install
npm run dev
# → http://localhost:5173
```

### 4. Celery Workers (optionnel)

```bash
cd backend
celery -A app.workers.celery_app worker --loglevel=info
celery -A app.workers.celery_app beat --loglevel=info
```

## Comptes de test

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| admin@preventiq.com | password123 | Admin |
| coach@toulouse.fr | password123 | Coach |
| medical@toulouse.fr | password123 | Médical |
| viewer@toulouse.fr | password123 | Viewer |

## API Documentation

Swagger UI auto-généré : `http://localhost:8000/docs`

### Endpoints principaux

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/v1/auth/login` | Connexion (JWT) |
| GET | `/api/v1/players` | Liste joueurs du club |
| GET | `/api/v1/players/{id}` | Détail joueur |
| POST | `/api/v1/questionnaires` | Soumettre questionnaire |
| POST | `/api/v1/uploads/csv` | Upload données GPS |
| GET | `/api/v1/risk-scores/daily` | Scores du jour |
| GET | `/api/v1/reports` | Liste rapports |
| GET | `/health` | Health check |

## Algorithme de risque

Score composite 0-100 basé sur :

| Facteur | Poids max | Source |
|---------|-----------|--------|
| ACWR (ratio charge) | 30 pts | Données GPS |
| Fatigue | 25 pts | Questionnaires |
| Douleur | 30 pts | Questionnaires |
| Spike charge | 15 pts | Données GPS |

Niveaux : **Low** (0-29), **Moderate** (30-60), **High** (61-100)

## Déploiement production

### Railway (Backend)
1. Connecter le repo GitHub
2. Configurer les variables d'environnement (voir `.env.example`)
3. Déployer le service backend + 2 services Celery (worker + beat)

### Vercel (Frontend)
1. Connecter le repo GitHub, root directory: `frontend/`
2. Configurer `NEXT_PUBLIC_API_URL`
3. Auto-deploy on push

### Supabase (Database)
1. Créer un projet
2. Exécuter la migration initiale
3. Configurer les buckets Storage : `reports`, `photos`

## Tests

```bash
cd backend
pytest tests/ -v --cov=app
```

## Licence

Propriétaire — PreventIQ 2026
