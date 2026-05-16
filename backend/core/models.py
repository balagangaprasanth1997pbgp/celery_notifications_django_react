from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    username = models.CharField(max_length=150, unique=True)

    email = models.EmailField(unique=True)

    mobile_no = models.CharField(max_length=15, unique=True)

    USERNAME_FIELD = 'email'

    REQUIRED_FIELDS = ['username', 'mobile_no']

    def __str__(self):
        return self.email