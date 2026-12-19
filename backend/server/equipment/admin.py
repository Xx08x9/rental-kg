from django.contrib import admin
from .models import Equipment


@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "price_per_day",
        "owner",
        "status",
        "created_at",
    )

    list_filter = ("category", "status", "created_at")

    search_fields = ("name", "description", "owner__email")

    readonly_fields = ("created_at",)

    ordering = ("-created_at",)

