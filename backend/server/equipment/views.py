from rest_framework.viewsets import ModelViewSet
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Equipment
from .serializers import EquipmentSerializer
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
