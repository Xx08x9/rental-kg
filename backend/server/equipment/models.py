from django.conf import settings
from django.db import models


class Equipment(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Черновик"
        PUBLISHED = "published", "Опубликовано"
        ARCHIVED = "archived", "В архиве"

    class Category(models.TextChoices):
        CAMERAS = "cameras", "Камеры"
        LENSES = "lenses", "Объективы"
        LIGHT = "light", "Свет"
        AUDIO = "audio", "Звук"
        STABILIZERS = "stabilizers", "Стабилизаторы"
        DRONES = "drones", "Дроны"
        ACCESSORIES = "accessories", "Аксессуары"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="equipment",
    )
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=Category.choices)
    description = models.TextField(blank=True)
    price_per_day = models.PositiveIntegerField()
    image = models.ImageField(upload_to="equipment/", blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Оборудование"
        verbose_name_plural = "Оборудование"

    def __str__(self):
        return self.name

class RentalBooking(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Ожидает подтверждения"
        APPROVED = "approved", "Подтверждена"
        REJECTED = "rejected", "Отклонена"
        CANCELLED = "cancelled", "Отменена"
        COMPLETED = "completed", "Завершена"

    class DeliveryMethod(models.TextChoices):
        PICKUP = "pickup", "Самовывоз"
        DELIVERY = "delivery", "Доставка"

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="rental_bookings",
    )
    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.PROTECT,
        related_name="bookings",
    )

    full_name = models.CharField(max_length=200)
    phone = models.CharField(max_length=30)
    purpose = models.TextField()
    delivery_method = models.CharField(
        max_length=20,
        choices=DeliveryMethod.choices,
    )

    start_date = models.DateField()
    end_date = models.DateField()
    rental_days = models.PositiveIntegerField()
    price_per_day = models.PositiveIntegerField()
    total_price = models.PositiveIntegerField()

    terms_accepted = models.BooleanField(default=False)
    terms_accepted_at = models.DateTimeField(null=True, blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Заявка на аренду"
        verbose_name_plural = "Заявки на аренду"

    def __str__(self):
        return f"{self.full_name} — {self.equipment.name}"
