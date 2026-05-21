import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()
from notifications.tasks import send_global_notification_task
send_global_notification_task("Testing Manual", "Manual test", "info")
print("Task queued!")
