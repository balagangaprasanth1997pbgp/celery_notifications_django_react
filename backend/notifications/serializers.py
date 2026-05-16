from rest_framework import serializers
from .models import Notification, PushSubscription

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'type', 'is_read', 'created_at']

class PushSubscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PushSubscription
        fields = ['endpoint', 'p256dh', 'auth']

    def create(self, validated_data):
        user = self.context['request'].user
        subscription, created = PushSubscription.objects.update_or_create(
            user=user,
            endpoint=validated_data.get('endpoint'),
            defaults={
                'p256dh': validated_data.get('p256dh'),
                'auth': validated_data.get('auth')
            }
        )
        return subscription
