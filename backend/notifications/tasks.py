import json
from celery import shared_task
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from pywebpush import webpush, WebPushException
from django.conf import settings
from .models import Notification, PushSubscription
from .serializers import NotificationSerializer

VAPID_PRIVATE_KEY = getattr(settings, 'VAPID_PRIVATE_KEY', '')
VAPID_ADMIN_EMAIL = getattr(settings, 'VAPID_ADMIN_EMAIL', 'mailto:admin@example.com')

@shared_task
def broadcast_notification_task(notification_id):
    try:
        notification = Notification.objects.get(id=notification_id)
    except Notification.DoesNotExist:
        return

    serializer = NotificationSerializer(notification)
    data = serializer.data

    # 2. Send via WebSockets
    channel_layer = get_channel_layer()
    room_group_name = f'notify_{notification.user_id}'
    
    async_to_sync(channel_layer.group_send)(
        room_group_name,
        {
            'type': 'send_notification',
            'notification': data
        }
    )

    # 3. Send via Browser Push
    subscriptions = PushSubscription.objects.filter(user_id=notification.user_id)
    push_data = json.dumps({
        'title': notification.title,
        'body': notification.message,
        'icon': '/icon.png',
        'url': '/'
    })

    if VAPID_PRIVATE_KEY:
        for sub in subscriptions:
            try:
                webpush(
                    subscription_info={
                        "endpoint": sub.endpoint,
                        "keys": {
                            "p256dh": sub.p256dh,
                            "auth": sub.auth
                        }
                    },
                    data=push_data,
                    vapid_private_key=VAPID_PRIVATE_KEY,
                    vapid_claims={"sub": VAPID_ADMIN_EMAIL}
                )
            except WebPushException as ex:
                if ex.response and ex.response.status_code in [404, 410]:
                    # Subscription is no longer valid
                    sub.delete()
                else:
                    print(f"Web Push failed: {ex}")

@shared_task
def send_notification_task(user_id, title, message, notification_type='info'):
    # 1. Save to DB
    notification = Notification.objects.create(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type
    )
    
    # 2. Trigger the broadcast task
    broadcast_notification_task.delay(notification.id)

@shared_task
def send_global_notification_task(title, message, notification_type='info'):
    from django.contrib.auth import get_user_model
    User = get_user_model()
    user_ids = User.objects.values_list('id', flat=True)
    
    for uid in user_ids:
        send_notification_task.delay(
            user_id=uid,
            title=title,
            message=message,
            notification_type=notification_type
        )


