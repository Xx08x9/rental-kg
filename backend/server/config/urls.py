
from django.contrib import admin
from django.urls import path

from rest_framework_simplejwt.views import TokenRefreshView

from users.views import (
    RequestEmailCodeView,
    VerifyEmailCodeView,
    CurrentUserView,
)


urlpatterns = [
    path("admin/", admin.site.urls),

    # Авторизация по email
    path(
        "api/auth/request-code/",
        RequestEmailCodeView.as_view(),
        name="request_email_code",
    ),
    path(
        "api/auth/verify-code/",
        VerifyEmailCodeView.as_view(),
        name="verify_email_code",
    ),

    # JWT
    path(
        "api/auth/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),

    # Личный кабинет
    path(
        "api/auth/me/",
        CurrentUserView.as_view(),
        name="current_user",
    ),
]


