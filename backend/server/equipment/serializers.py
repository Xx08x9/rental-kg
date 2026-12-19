from rest_framework import serializers
from .models import Equipment


class EquipmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipment
        fields = [
            "id",
            "name",
            "category",
            "description",
            "price_per_day",
            "image",
            "status",
            "owner",
            "created_at",
        ]
        read_only_fields = ["id", "owner", "created_at"]
