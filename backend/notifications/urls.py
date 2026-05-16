from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NotificationViewSet, PushSubscriptionViewSet

router = DefaultRouter()
router.register(r'', NotificationViewSet, basename='notification')

urlpatterns = [
    path('push/subscribe/', PushSubscriptionViewSet.as_view({'post': 'create'}), name='push-subscribe'),
    path('', include(router.urls)),
]
