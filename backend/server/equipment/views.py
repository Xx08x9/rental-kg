from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .models import Equipment, RentalBooking
from .serializers import EquipmentSerializer, RentalBookingSerializer
from .permissions import IsEmployeeOrAdmin


class EquipmentViewSet(ModelViewSet):
    serializer_class = EquipmentSerializer
    permission_classes = [IsEmployeeOrAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        user = self.request.user

        if not user.is_authenticated:
            return Equipment.objects.filter(status=Equipment.Status.PUBLISHED)

        if user.role == "admin":
            return Equipment.objects.all()

        if user.role == "employee":
            return Equipment.objects.filter(owner=user)

        return Equipment.objects.filter(status=Equipment.Status.PUBLISHED)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class RentalBookingViewSet(ModelViewSet):
    serializer_class = RentalBookingSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        user = self.request.user

        if user.role == "admin":
            return RentalBooking.objects.select_related(
                "equipment", "customer", "equipment__owner"
            )

        if user.role == "employee":
            return RentalBooking.objects.filter(
                equipment__owner=user
            ).select_related("equipment", "customer", "equipment__owner")

        return RentalBooking.objects.filter(
            customer=user
        ).select_related("equipment", "customer", "equipment__owner")

    def perform_create(self, serializer):
        if self.request.user.role != "customer":
            raise PermissionDenied("Создавать заявки могут только клиенты.")

        serializer.save(customer=self.request.user)

    def update(self, request, *args, **kwargs):
        raise PermissionDenied("Изменение заявки этим способом запрещено.")

    def partial_update(self, request, *args, **kwargs):
        booking = self.get_object()

        if request.user.role not in ["employee", "admin"]:
            raise PermissionDenied("У вас нет прав изменять статус заявки.")

        if request.user.role == "employee":
            if booking.equipment.owner_id != request.user.id:
                raise PermissionDenied("Это не ваша заявка.")

        new_status = request.data.get("status")

        if new_status not in [
            RentalBooking.Status.APPROVED,
            RentalBooking.Status.REJECTED,
        ]:
            return Response(
                {"detail": "Можно только подтвердить или отклонить заявку."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if booking.status != RentalBooking.Status.PENDING:
            return Response(
                {"detail": "Эта заявка уже обработана."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        booking.status = new_status
        booking.save(update_fields=["status"])

        return Response(self.get_serializer(booking).data)