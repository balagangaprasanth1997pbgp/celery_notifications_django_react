import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from notifications.tasks import send_notification_task
from django.contrib.auth import get_user_model
User = get_user_model()

user = User.objects.first()
if user:
    send_notification_task.delay(user_id=user.id, title="Celery Test", message="This task was processed by Celery!")
    print(f"Triggered task for user {user.email} (ID: {user.id})")
else:
    print("No users in database yet! Please register an account in the frontend first.")
