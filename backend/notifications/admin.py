from django.contrib import admin
from .models import Notification, PushSubscription, BroadcastNotification
from .tasks import broadcast_notification_task, send_global_notification_task

@admin.register(BroadcastNotification)
class BroadcastNotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'type', 'created_at')
    list_filter = ('type', 'created_at')
    search_fields = ('title', 'message')

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        # Trigger the global broadcast to all users every time it's saved
        send_global_notification_task.delay(
            title=obj.title,
            message=obj.message,
            notification_type=obj.type
        )


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'type', 'is_read', 'created_at')
    list_filter = ('is_read', 'type', 'created_at')
    search_fields = ('user__email', 'user__username', 'title', 'message')

    def save_model(self, request, obj, form, change):
        is_new = obj.pk is None
        super().save_model(request, obj, form, change)
        if is_new:
            # Trigger real-time push when created from the DB admin panel
            broadcast_notification_task.delay(obj.id)

@admin.register(PushSubscription)
class PushSubscriptionAdmin(admin.ModelAdmin):
    list_display = ('user', 'created_at')
