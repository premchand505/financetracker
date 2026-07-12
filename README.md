# Personal Finance Tracker

A full-stack production-ready Personal Finance Tracker built using **Django REST Framework (DRF)** and **React (Vite)** with **Tailwind CSS v4** and **Recharts**.

---

## Architecture

The project has a decoupled client-server architecture:

```
finance_tracker/
├── backend/                  # Django REST Framework backend
│   ├── finance_tracker/      # Project settings and URL routing
│   ├── finance_api/          # App endpoints, views, serializers, models
│   ├── requirements.txt      # Python dependencies
│   └── db.sqlite3            # Default development database
└── frontend/                 # Vite React client
    ├── src/                  # Components, contexts, pages, API clients
    ├── package.json          # Node dependencies
    └── vite.config.js        # Vite & Tailwind compilation plugin
```

### Key Technical Patterns
- **JWT Authentication:** Stateful token lifetimes (15m Access, 7d Refresh) configured with `djangorestframework-simplejwt`.
- **Token Refresh Interceptor:** The React Axios client interceptor automatically catches `401 Unauthorized` responses and refreshes the Access Token transparently without forcing session loss.
- **Reports Generation:** Implemented standard tabular PDF rendering with `reportlab` and CSV stream exports.
- **Relational Databases:** Cascaded cascade delete constraints on user profiles, and protective foreign keys (`models.PROTECT`) on default database categories.

---

## Features

1. **Authentication & Identity:** User registration, JWT login, tokens refresh, and profile viewing.
2. **Interactive Dashboard:** Balance indicators, monthly expense/income cards, recent logs table, area history charts, and category breakdown pie distributions.
3. **Inflow & Outflow logs:** Add, edit, query, filter, search, and delete CRUD logs for incomes and expenses.
4. **Data Seed migrations:** Pre-populates default budget categories (Food, Travel, Bills, salary, etc.).
5. **Spreadsheet Exports:** Generate CSV tables or printable PDF reports.

---

## Installation & Setup

Ensure you have **Python 3.12+** and **Node.js 18+** installed.

### 1. Backend Setup

Open a terminal at the `backend/` directory:

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\activate

# Install requirements
pip install -r requirements.txt

# Run migrations (seeds category tables automatically)
python manage.py migrate

# Run check validations
python manage.py check

# Run tests
python manage.py test

# Start API server
python manage.py runserver
```

The API will now be running on `http://127.0.0.1:8000/`.

### 2. Frontend Setup

Open a second terminal at the `frontend/` directory:

```bash
cd frontend

# Install Node dependencies
npm install

# Run Vite dev server
npm run dev
```

The application client will open on `http://localhost:5173/`.

---

## Environment Variables

### Backend (`backend/.env`)
Create a `.env` file inside the `backend/` directory if you wish to override default variables:
```env
DEBUG=True
SECRET_KEY=your-production-secret-key
ALLOWED_HOSTS=127.0.0.1,localhost
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register a new account.
- `POST /api/auth/login/` - Authenticate credentials and receive JWT Access/Refresh tokens.
- `POST /api/auth/refresh/` - Refresh the Access Token.

### User Profile
- `GET /api/profile/` - Retrieve user profile details.
- `PATCH /api/profile/` - Modify user profile fields.

### Income Logs (CRUD)
- `GET /api/income/` - Retrieve income list (supports `start_date`, `end_date`, `category` and `search` filters).
- `POST /api/income/` - Create a new income log.
- `PUT /api/income/{id}/` - Modify a specific income log.
- `DELETE /api/income/{id}/` - Delete an income log.

### Expense Logs (CRUD)
- `GET /api/expenses/` - Retrieve expense list (supports `start_date`, `end_date`, `category` and `search` filters).
- `POST /api/expenses/` - Create a new expense log.
- `PUT /api/expenses/{id}/` - Modify a specific expense log.
- `DELETE /api/expenses/{id}/` - Delete an expense log.

### Dashboard & Exports
- `GET /api/dashboard/` - Returns balance totals, recent transactions, monthly trends, and categories breakdowns.
- `GET /api/reports/` - Downloads CSV or PDF sheets. Set `export=csv` or `export=pdf`.

---

## Screenshots Placeholder
*(Add actual screenshots of the responsive charts, login cards, and report download buttons when deploying to hosting servers).*

---

## Future Enhancements
- **Multi-currency support:** Conversions using exchange rate APIs.
- **Budget Alerts:** Notifications when a specific category spending exceeds monthly goals.
- **Recurring Transactions:** Automation rules for monthly bills and salaries.
