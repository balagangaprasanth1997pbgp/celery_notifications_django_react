from rest_framework import generics, permissions
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, CustomTokenObtainPairSerializer

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = UserSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            # Token obtained successfully, meaning user logged in.
            user_ident = request.data.get(User.USERNAME_FIELD)
            if user_ident:
                try:
                    user = User.objects.get(**{User.USERNAME_FIELD: user_ident})
                    from notifications.tasks import send_notification_task
                    # Add a 2-second delay to ensure the frontend WebSocket has time to connect
                    send_notification_task.apply_async(
                        kwargs={
                            'user_id': user.id,
                            'title': "Login Alert",
                            'message': f"Welcome back, {user.username}! You have successfully logged in.",
                            'notification_type': "info"
                        },
                        countdown=2
                    )
                except User.DoesNotExist:
                    pass
        return response

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user
