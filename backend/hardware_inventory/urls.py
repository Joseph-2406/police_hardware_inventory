from django.contrib import admin
from django.urls import path, include, re_path
from django.shortcuts import redirect
from django.views.static import serve
from rest_framework_simplejwt.views import TokenRefreshView
from inventory.views import CustomTokenObtainPairView
from django.conf import settings
from django.conf.urls.static import static

# Customize Django Admin
admin.site.site_header = "Inventory Management System"
admin.site.site_title = "Inventory Management System"
admin.site.index_title = "Welcome to Inventory Management System"

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('inventory.urls')),
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    re_path(r'^.*$', serve, {'document_root': settings.STATICFILES_DIRS[0], 'path': 'index.html'}),
] + static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
