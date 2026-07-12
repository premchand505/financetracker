from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView,
    UserProfileView,
    CategoryListView,
    IncomeViewSet,
    ExpenseViewSet,
    DashboardSummaryView,
    ReportExportView
)

router = DefaultRouter()
router.register(r'income', IncomeViewSet, basename='income')
router.register(r'expenses', ExpenseViewSet, basename='expense')

urlpatterns = [
    # Auth Endpoints
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # User Profile
    path('profile/', UserProfileView.as_view(), name='user_profile'),
    
    # Categories
    path('categories/', CategoryListView.as_view(), name='categories_list'),
    
    # Dashboard and Reports
    path('dashboard/', DashboardSummaryView.as_view(), name='dashboard_summary'),
    path('reports/', ReportExportView.as_view(), name='reports_export'),
    
    # Router endpoints (income, expenses)
    path('', include(router.urls)),
]
