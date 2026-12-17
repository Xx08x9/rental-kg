
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password, check_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import transaction
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailOTP


User = get_user_model()


class RequestEmailCodeView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()

        try:
            validate_email(email)
        except ValidationError:
            return Response(
                {"error": "Введите корректный email"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        now = timezone.now()

        # Не разрешаем запрашивать код чаще одного раза в минуту.
        recent_code = EmailOTP.objects.filter(
            email=email,
            created_at__gte=now - timedelta(seconds=60),
        ).exists()

        if recent_code:
            return Response(
                {"error": "Повторный запрос доступен через 60 секунд"},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        code = f"{secrets.randbelow(1_000_000):06d}"

        with transaction.atomic():
            # Предыдущие коды этого email больше не действуют.
            EmailOTP.objects.filter(
                email=email,
                used_at__isnull=True,
            ).update(used_at=now)

            EmailOTP.objects.create(
                email=email,
                code_hash=make_password(code),
                expires_at=now + timedelta(minutes=5),
            )

        # Только для локальной разработки.
        # В production код будет отправляться через почту.
        if settings.DEBUG:
            print(f"\n[DEV EMAIL OTP] {email}: {code}\n")

        return Response(
            {"message": "Если адрес корректен, код отправлен на email"},
            status=status.HTTP_200_OK,
        )


class VerifyEmailCodeView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        code = str(request.data.get("code", "")).strip()

        try:
            validate_email(email)
        except ValidationError:
            return Response(
                {"error": "Некорректный email или код"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(code) != 6 or not code.isdigit():
            return Response(
                {"error": "Некорректный email или код"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        now = timezone.now()

        with transaction.atomic():
            otp = (
                EmailOTP.objects.select_for_update()
                .filter(
                    email=email,
                    used_at__isnull=True,
                )
                .order_by("-created_at")
                .first()
            )

            if not otp:
                return Response(
                    {"error": "Код недействителен или истёк"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if otp.expires_at <= now:
                otp.used_at = now
                otp.save(update_fields=["used_at"])

                return Response(
                    {"error": "Код недействителен или истёк"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if otp.attempts >= 5:
                otp.used_at = now
                otp.save(update_fields=["used_at"])

                return Response(
                    {"error": "Превышено количество попыток"},
                    status=status.HTTP_429_TOO_MANY_REQUESTS,
                )

            if not check_password(code, otp.code_hash):
                otp.attempts += 1

                if otp.attempts >= 5:
                    otp.used_at = now

                otp.save(update_fields=["attempts", "used_at"])

                return Response(
                    {"error": "Неверный код"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Код использован — повторно войти по нему нельзя.
            otp.used_at = now
            otp.save(update_fields=["used_at"])

            user = User.objects.filter(email=email).first()

            if user is None:
                user = User.objects.create_user(
                    email=email,
                    role=User.Role.CUSTOMER,
                )

            if not user.is_active:
                return Response(
                    {"error": "Аккаунт заблокирован"},
                    status=status.HTTP_403_FORBIDDEN,
                )

            refresh = RefreshToken.for_user(user)

            return Response(
                {
                    "message": "Авторизация успешна",
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                    "user": {
                        "id": user.id,
                        "email": user.email,
                        "role": user.role,
                    },
                },
                status=status.HTTP_200_OK,
            )


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "id": request.user.id,
                "email": request.user.email,
                "first_name": request.user.first_name,
                "last_name": request.user.last_name,
                "role": request.user.role,
            }
        )

