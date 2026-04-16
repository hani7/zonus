from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from techpro import views as techpro_views
from django.conf import settings
from django.conf.urls.static import static

router = DefaultRouter()
router.register(r'tickets', techpro_views.RepairTicketViewSet, basename='ticket')
router.register(r'customers', techpro_views.CustomerViewSet, basename='customer')

urlpatterns = [
    path('admin/', admin.site.urls),
    # JWT auth
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # API routes
    path('api/', include(router.urls)),
    path('api/track/<str:ticket_number>/', techpro_views.public_track, name='public_track'),
    path('api/stats/', techpro_views.stats_view, name='stats'),
    path('api/technicians/', techpro_views.technicians_list, name='technicians'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
