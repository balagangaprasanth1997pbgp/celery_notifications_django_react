# How to Run and Test the Real-Time Notification Platform

This guide covers exactly how to boot up the entire stack locally and test the real-time WebSocket notifications end-to-end.

---

## 1. Prerequisites

Before starting the application, you must have two database services running: **PostgreSQL** and **Redis**.

### Start PostgreSQL
Ensure your PostgreSQL server is running. (If you used your local `systemctl`, it might already be running automatically). The database `notifications_celery_db` must exist.

### Start Redis
Redis is absolutely required for both Django Channels (WebSockets) and Celery (Background Tasks). Run it via Docker:
```bash
sudo docker run -d -p 6379:6379 --name redis redis:alpine
```
*(If you already ran this, you can start the stopped container with `sudo docker start redis`)*

---

## 2. Booting up the Application

You will need **three separate terminal windows** to run the services simultaneously.

### Terminal 1: Run the Django Backend
This starts the ASGI server (`daphne`) which handles standard HTTP requests (Auth, API) and WebSocket connections.
```bash
cd backend
source ../venv/bin/activate
daphne -p 8000 backend.asgi:application
```

### Terminal 2: Run the Celery Worker
This starts the background worker that listens to Redis for notification tasks so the Django main thread is never blocked.
```bash
cd backend
source ../venv/bin/activate
celery -A backend worker -l info
```

### Terminal 3: Run the React Frontend
This starts the Vite development server for the user interface.
```bash
cd frontend
npm run dev
```

---

## 3. How to Test the Project

Once all three terminal windows are running without errors, follow these steps to test the real-time flow:

### Step A: Register & Login (Browser)
1. Open your browser and go to: [http://localhost:5173/register](http://localhost:5173/register)
2. Create a new account with a test email and password.
3. Upon successful registration, you will be automatically logged in and redirected to your Dashboard.
4. On the Dashboard, verify that the **WebSocket Status** says a green **"Connected"**. This means your browser has successfully established a real-time connection with Django Channels.

### Step B: Trigger a Notification (Terminal)
Open a **fourth terminal window** to trigger a test notification using a Python script. We will use the Django shell to simulate a background event firing.

```bash
cd backend
source ../venv/bin/activate
python manage.py shell
```

Once inside the interactive `>>>` python shell, run the following commands:
```python
from notifications.tasks import send_notification_task
from django.contrib.auth import get_user_model

# Get the first user you just registered in the browser
user = get_user_model().objects.first()

# Trigger a celery task to send a notification
send_notification_task.delay(user_id=user.id, title="Test Success!", message="This notification flew over WebSockets via Celery and Redis.")
```

### Step C: Watch the Magic Happen!
Go back to your browser window. **Without refreshing the page**, you will see:
1. The notification bell in the Navbar will instantly pop up with a red counter `(1)`.
2. The notification will instantly appear in the "Recent Notifications" list on your Dashboard.
3. You can click "Mark all as read" in the Navbar dropdown to clear the unread counter.

Congratulations! You have successfully built and tested a production-grade asynchronous, real-time platform!
