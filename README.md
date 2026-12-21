# Sole Studio — Shoe Store (React + FastAPI + MySQL)

A working shoe e-commerce storefront and admin dashboard:

- **Frontend**: Vite + React + TypeScript + Tailwind/shadcn + Framer Motion
- **Backend**: FastAPI + SQLAlchemy + MySQL
- **Auth/RBAC**: JWT access tokens with `admin`, `staff`, and `customer` roles

## Run with Docker (any machine)

The only requirement is Docker (with Compose v2). From the project folder:

```bash
docker compose up -d --build
```

Then open **http://localhost:8080**. The first start takes a few minutes while the images build and MySQL initializes.

| Service    | What it is                                     | URL                              |
|------------|------------------------------------------------|----------------------------------|
| `frontend` | Built React app on nginx, proxies `/api`       | http://localhost:8080            |
| `backend`  | FastAPI; creates tables and seeds demo data    | http://localhost:8000/docs       |
| `mysql`    | MySQL 8, data kept in the `mysql-data` volume  | `127.0.0.1:3306` (root/password) |

To change ports, the database password, or the JWT secret, copy the lines you need from `.env.docker.example` into a `.env` file next to `docker-compose.yml`. For example, set `APP_PORT=3000` if port 8080 is taken. **Set a real `JWT_SECRET` before letting other people use the site.**

Useful commands:

```bash
docker compose logs -f backend   # follow API logs
docker compose down              # stop (data is kept)
docker compose down -v           # stop and delete the database
docker compose up -d --build     # rebuild after code changes
```

## Run locally (development)

### 1. Database

Use the included Docker Compose file to start MySQL:

```bash
docker compose up -d mysql
```

This creates the `sole_studio` database using password `password`.

### 2. Backend

```bash
cd backend
cp .env.example .env
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

On startup the backend creates tables and seeds:

- `admin@solestudio.com` / `admin123` (`admin`)
- `staff@solestudio.com` / `staff123` (`staff`)
- `customer@solestudio.com` / `customer123` (`customer`)
- 8 demo shoe products

### 3. Frontend

```bash
npm install
npm run dev
```

Frontend: http://localhost:8080

Vite proxies `/api` to `http://127.0.0.1:8000`, so the frontend calls the real backend at `/api/v1/*`.

## Demo flows

- **Storefront**: `/` → `/shop` → product detail → cart → checkout. Checkout creates a real order in MySQL.
- **Order tracking**: `/track` with order number + checkout email (guests), or `/my-orders` when signed in.
- **Admin**: `/signin` with the admin account → `/app` dashboard (real sales by product), products, orders. Customers cannot access `/app`.
- **Products**: add and edit products (admin/staff); deactivate or reactivate them (deactivate is admin-only). Hidden products disappear from the storefront.
- **Orders board**: drag an order card between stages to PATCH its status through the API (admin/staff only). Moving an order to Cancelled/Returned puts its items back in stock.

Prices, stock, and totals are always computed on the server; the cart prices shown in the browser are only an estimate.

See [backend/README.md](./backend/README.md) for the RBAC matrix and API notes.
