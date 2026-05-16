# Real-Time Notification Platform

A production-style real-time notification platform built with Django, Django REST Framework, React, Django Channels, Celery, Redis, and PostgreSQL.

## Architecture Overview

This platform uses a robust, highly-scalable architecture designed for handling concurrent asynchronous events.

* **Backend**: Django & DRF. Provides RESTful endpoints for Authentication and Notification management.
* **Database**: PostgreSQL handles persistent data (User profiles, notification logs, push subscriptions).
* **Caching & Broker**: Redis is utilized by both Django Channels (for WebSocket layers) and Celery (as a message broker).
* **Real-time WebSockets**: Django Channels routes async WebSockets. An authenticated room (`notify_<user_id>`) is created per active session.
* **Background Tasks**: Celery handles sending notifications asynchronously so the main thread is never blocked.
* **Browser Push**: Service workers and `pywebpush` push offline notifications via the VAPID spec.
* **Frontend**: React (Vite) + TailwindCSS. Uses Context API for global state and `react-use-websocket` for robust reconnecting WebSocket channels.

## Folder Structure

```text
.
├── backend
│   ├── core            # Users app & core settings
│   ├── notifications   # Models, views, and Celery tasks for notifications
│   ├── websocket       # ASGI consumers, routing, and token middleware
│   └── manage.py
└── frontend
    ├── src
    │   ├── components  # React UI components (Navbar, Login, Dashboard)
    │   ├── context     # React Context for Auth and Notifications
    │   └── services    # Axios interceptors for API calls
    └── public
        └── service-worker.js # Browser Push Service Worker
```

## Tech Stack

* **Backend**: Python 3, Django 6+, Django REST Framework, Django Channels, Celery, SimpleJWT, psycopg2
* **Frontend**: Node.js, React 18, Vite, TailwindCSS v4, Axios, lucide-react
* **Infrastructure**: PostgreSQL, Redis

## Installation & Setup

### Prerequisites

Ensure you have the following installed on your machine:
* Python 3.10+
* Node.js v20+ & npm
* PostgreSQL
* Redis Server

### 1. PostgreSQL Setup

Log into `psql` and run:

```sql
CREATE DATABASE notifications_celery_db;
CREATE USER notification_user WITH PASSWORD 'admin123';
ALTER ROLE notification_user SET client_encoding TO 'utf8';
ALTER ROLE notification_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE notification_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE notifications_celery_db TO notification_user;
```

### 2. Redis Setup

Ensure your local redis server is running on the default port:
```bash
redis-server
```

### 3. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
```

### 4. Running Backend Services

You will need multiple terminal windows (or a multiplexer like `tmux`) to run the backend components:

**Terminal 1 (Django Server via Daphne):**
```bash
cd backend
source venv/bin/activate
daphne -p 8000 backend.asgi:application
```

**Terminal 2 (Celery Worker):**
```bash
cd backend
source venv/bin/activate
celery -A backend worker -l info
```

**Terminal 3 (Celery Beat - Optional for scheduled tasks):**
```bash
cd backend
source venv/bin/activate
celery -A backend beat -l info
```

### 5. Frontend Setup & Running

```bash
cd frontend
npm install
npm run dev
```

The React app will be available at `http://localhost:5173`.

## Flows

### WebSocket Flow
1. User logs in, acquiring a JWT.
2. Frontend connects to `ws://localhost:8000/ws/notifications/?token=<jwt>`.
3. Backend `TokenAuthMiddleware` verifies JWT and identifies the user.
4. User joins the `notify_<user_id>` group.
5. Server sends payload to group -> User receives it instantly.

### Push Notification Flow
1. React registers `service-worker.js`.
2. Frontend requests notification permissions and subscribes via `PushManager`.
3. Subscription payload (`endpoint`, `p256dh`, `auth`) is sent to the backend.
4. When a Celery task fires, it loops over a user's `PushSubscriptions` and uses `pywebpush` to send a VAPID-authenticated payload to the browser's push server.

## Deployment Notes

* Set `DEBUG = False` and configure `ALLOWED_HOSTS`.
* Replace SQLite/Local Postgres with a managed database (RDS, Cloud SQL).
* Use a managed Redis cluster (ElastiCache, Redis Labs).
* Host Daphne behind an NGINX reverse proxy for production WebSocket SSL termination.
* Use a process manager like Supervisor or Systemd to keep Daphne and Celery workers running.
* VAPID keys must be securely generated and stored in `.env` variables for Push Notifications to function on remote clients.
