from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'mobile_no', 'password')
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            mobile_no=validated_data['mobile_no'],
            password=validated_data['password']
        )
        
        # Trigger a welcome notification for the new user asynchronously
        from notifications.tasks import send_notification_task
        # Add a 2-second delay to ensure the frontend WebSocket has time to connect
        send_notification_task.apply_async(
            kwargs={
                'user_id': user.id,
                'title': "Welcome!",
                'message': f"Hello {user.username}, thank you for joining our platform!",
                'notification_type': "success"
            },
            countdown=2
        )
        
        return user

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['email'] = user.email
        token['username'] = user.username
        return token
