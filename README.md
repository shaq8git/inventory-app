# StoreIQ — Store Inventory Requisition App

A full-stack inventory requisition system with role-based access control.

**Stack:** React 18 + Vite · FastAPI · PostgreSQL · Docker Compose

---

## Quick Start

### 1. Clone & Run (Docker — recommended)

```bash
git clone <repo>
cd inventory-app
docker-compose up --build
```

| Service   | URL                        |
|-----------|----------------------------|
| Frontend  | http://localhost:3000      |
| API       | http://localhost:8000      |
| API Docs  | http://localhost:8000/api/docs |

### 2. Local Development (without Docker)

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set env vars (or create .env):
export DATABASE_URL=postgresql://inventoryuser:inventorypw@localhost:5432/inventorydb
export SECRET_KEY=your-secret-key

uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev   # → http://localhost:5173
```

---

## Demo Login Credentials

All passwords: `password123`

| Role      | Email                |
|-----------|----------------------|
| Admin     | admin@store.com      |
| Manager   | manager@store.com    |
| Requester | alice@store.com      |
| Requester | bob@store.com        |

---

## Role Permissions

| Feature                  | Admin | Manager | Requester |
|--------------------------|:-----:|:-------:|:---------:|
| Dashboard                | ✓     | ✓       | ✓         |
| View Items               | ✓     | ✓       | ✓         |
| Create / Edit Items      | ✓     | ✓       | —         |
| Delete Items             | ✓     | —       | —         |
| Categories               | ✓     | —       | —         |
| Suppliers                | ✓     | —       | —         |
| View All Requisitions    | ✓     | ✓       | own only  |
| Create Requisition       | ✓     | ✓       | ✓         |
| Approve / Reject Req.    | ✓     | ✓       | —         |
| User Management          | ✓     | —       | —         |

---

## Project Structure

```
inventory-app/
├── docker-compose.yml
├── database/
│   └── init.sql                  # Schema + seed data
│
├── backend/                      # FastAPI
│   ├── main.py                   # App entry, CORS, routers
│   ├── core/
│   │   ├── config.py             # Pydantic settings
│   │   ├── database.py           # Async SQLAlchemy engine
│   │   └── security.py           # JWT, password hash, role guards
│   ├── models/
│   │   ├── user.py               # User, UserRole enum
│   │   ├── item.py               # Item, Category, Supplier
│   │   └── requisition.py        # Requisition, ReqItem, ReqStatus
│   ├── schemas/
│   │   └── __init__.py           # All Pydantic request/response models
│   └── routers/
│       ├── auth.py               # POST /api/auth/token, GET /api/auth/me
│       ├── users.py              # CRUD /api/users
│       ├── inventory.py          # CRUD /api/items, /categories, /suppliers
│       └── requisitions.py       # CRUD /api/requisitions
│
└── frontend/                     # React + Vite
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx               # Router + providers
        ├── api.js                # Axios instance with interceptors
        ├── index.css             # CSS variables + global reset
        ├── contexts/
        │   ├── AuthContext.jsx   # user, login(), logout(), can()
        │   └── NavigationContext.jsx  # activePage, expandedSections, goTo()
        └── components/
            ├── auth/
            │   ├── LoginPage.jsx
            │   └── ProtectedRoute.jsx
            ├── layout/
            │   ├── AppShell.jsx  # Sidebar + TopBar + main content
            │   ├── Sidebar.jsx   # Nav with collapsible sections
            │   ├── TopBar.jsx    # User avatar, role badge, logout
            │   └── UI.jsx        # Card, Table, Modal, Button, Badge…
            └── pages/
                ├── DashboardPage.jsx
                ├── ItemsPage.jsx
                ├── SetupPages.jsx     # CategoriesPage, SuppliersPage
                ├── RequisitionsPage.jsx
                └── UsersPage.jsx
```

---

## API Endpoints

### Auth
| Method | Path               | Description              |
|--------|--------------------|--------------------------|
| POST   | /api/auth/token    | Login (form-urlencoded)  |
| GET    | /api/auth/me       | Current user info        |

### Users (Admin only)
| Method | Path              | Description     |
|--------|-------------------|-----------------|
| GET    | /api/users        | List all users  |
| POST   | /api/users        | Create user     |
| PATCH  | /api/users/{id}   | Update user     |
| DELETE | /api/users/{id}   | Delete user     |

### Inventory
| Method | Path                    | Description         |
|--------|-------------------------|---------------------|
| GET    | /api/items              | List items          |
| POST   | /api/items              | Create item         |
| PATCH  | /api/items/{id}         | Update item         |
| DELETE | /api/items/{id}         | Delete item         |
| GET    | /api/categories         | List categories     |
| POST   | /api/categories         | Create category     |
| DELETE | /api/categories/{id}    | Delete category     |
| GET    | /api/suppliers          | List suppliers      |
| POST   | /api/suppliers          | Create supplier     |
| DELETE | /api/suppliers/{id}     | Delete supplier     |

### Requisitions
| Method | Path                              | Description           |
|--------|-----------------------------------|-----------------------|
| GET    | /api/requisitions                 | List requisitions     |
| POST   | /api/requisitions                 | Create requisition    |
| GET    | /api/requisitions/{id}            | Get single            |
| PATCH  | /api/requisitions/{id}/status     | Approve / reject      |

### Dashboard
| Method | Path                   | Description    |
|--------|------------------------|----------------|
| GET    | /api/dashboard/stats   | Summary counts |

---

## Extending the App

- **Add photo upload:** Add a `POST /api/users/{id}/photo` endpoint (FastAPI `UploadFile`) and update `TopBar` avatar rendering.
- **Email notifications:** Hook into `requisitions` router status change to send emails via SMTP or SendGrid.
- **Fulfillment flow:** Add `qty_issued` update endpoint and deduct from `items.stock_qty` on fulfillment.
- **Reports:** Add `/api/reports/stock-movement` endpoint returning monthly aggregates.
- **Alembic migrations:** Run `alembic init alembic` in `/backend` and replace `init.sql` with versioned migrations.
