from django.contrib import admin
from .models import Equipment, RentalBooking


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


@admin.register(RentalBooking)
class RentalBookingAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "full_name",
        "equipment",
        "customer",
        "start_date",
        "end_date",
        "total_price",
        "status",
        "created_at",
    )
    list_filter = ("status", "delivery_method", "created_at")
    search_fields = (
        "full_name",
        "phone",
        "equipment__name",
        "customer__email",
    )
    readonly_fields = (
        "customer",
        "equipment",
        "rental_days",
        "price_per_day",
        "total_price",
        "terms_accepted_at",
        "created_at",
    )
    ordering = ("-created_at",)

