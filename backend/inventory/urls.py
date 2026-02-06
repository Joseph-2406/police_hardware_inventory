from django.urls import path, include
from rest_framework import routers
from .views import HardwareViewSet, HardwareRequestViewSet, signup, get_user_profile

router = routers.DefaultRouter()
router.register(r'hardware', HardwareViewSet)
router.register(r'requests', HardwareRequestViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/signup/', signup, name='signup'),
    path('auth/me/', get_user_profile, name='user_profile'),
]
