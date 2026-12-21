from rest_framework.routers import DefaultRouter
from .views import EquipmentViewSet, RentalBookingViewSet

router = DefaultRouter()
router.register("equipment", EquipmentViewSet, basename="equipment")
router.register("bookings", RentalBookingViewSet, basename="bookings")

urlpatterns = router.urls