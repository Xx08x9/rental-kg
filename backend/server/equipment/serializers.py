from django.utils import timezone
from rest_framework import serializers

from .models import Equipment, RentalBooking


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


class RentalBookingSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(
        source="equipment.name",
        read_only=True,
    )

    class Meta:
        model = RentalBooking
        fields = [
            "id",
            "equipment",
            "equipment_name",
            "full_name",
            "phone",
            "purpose",
            "delivery_method",
            "start_date",
            "end_date",
            "rental_days",
            "price_per_day",
            "total_price",
            "terms_accepted",
            "terms_accepted_at",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "rental_days",
            "price_per_day",
            "total_price",
            "terms_accepted_at",
            "status",
            "created_at",
        ]

    def validate(self, attrs):
        start_date = attrs.get("start_date")
        end_date = attrs.get("end_date")

        if start_date and start_date < timezone.localdate():
            raise serializers.ValidationError({
                "start_date": "Нельзя выбрать дату в прошлом."
            })

        if start_date and end_date and end_date <= start_date:
            raise serializers.ValidationError({
                "end_date": "Дата возврата должна быть позже даты получения."
            })

        if not attrs.get("terms_accepted"):
            raise serializers.ValidationError({
                "terms_accepted": "Необходимо принять условия аренды."
            })

        return attrs

    def create(self, validated_data):
        equipment = validated_data["equipment"]

        if equipment.status != Equipment.Status.PUBLISHED:
            raise serializers.ValidationError(
                "Это оборудование сейчас недоступно для бронирования."
            )

        start_date = validated_data["start_date"]
        end_date = validated_data["end_date"]

        rental_days = (end_date - start_date).days
        price_per_day = equipment.price_per_day

        validated_data["rental_days"] = rental_days
        validated_data["price_per_day"] = price_per_day
        validated_data["total_price"] = rental_days * price_per_day
        validated_data["terms_accepted_at"] = timezone.now()

        return super().create(validated_data)
