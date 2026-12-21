# Sole Studio Backend (FastAPI + MySQL + RBAC)

## Quick start

```bash
cd backend
cp .env.example .env
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Create the database first if not using the root `docker-compose.yml`:

```sql
CREATE DATABASE sole_studio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

API base: `http://127.0.0.1:8000/api/v1` (Vite proxies `/api` to this).

## RBAC

Roles: `admin`, `staff`, `customer`.

| Endpoint | Public | Customer | Staff | Admin |
|---|---:|---:|---:|---:|
| `POST /auth/register`, `/auth/login` | ✅ | ✅ | ✅ | ✅ |
| `GET /products`, `GET /products/{id}` | ✅ | ✅ | ✅ | ✅ |
| `POST/PUT /products` | ❌ | ❌ | ✅ | ✅ |
| `DELETE /products/{id}` | ❌ | ❌ | ❌ | ✅ |
| `POST /orders` (checkout) | ✅ | ✅ | ✅ | ✅ |
| `GET /orders` (own vs all) | ❌ | own | all | all |
| `PATCH /orders/{id}/status` | ❌ | ❌ | ✅ | ✅ |
| `GET /analytics/dashboard` | ❌ | ❌ | ✅ | ✅ |

Seeded demo users (created on startup):
- `admin@solestudio.com` / `admin123` (admin)
- `staff@solestudio.com` / `staff123` (staff)

## Notes
- Tables are auto-created on startup and products are seeded if empty.
- JWT secret and CORS origins are configured through `.env`.
- For production: change `JWT_SECRET`, restrict CORS, use migrations (Alembic), and disable auto-seed as needed.
