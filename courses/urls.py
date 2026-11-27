
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    CourseViewSet,
    LessonDetailView,
    LessonCompleteView,
)


router = DefaultRouter()
router.register(
    "courses",
    CourseViewSet,
    basename="course",
)

urlpatterns = [
    path(
        "lessons/<int:lesson_id>/",
        LessonDetailView.as_view(),
        name="lesson-detail",
    ),
    path(
        "lessons/<int:lesson_id>/complete/",
        LessonCompleteView.as_view(),
        name="lesson-complete",
    ),
    path("", include(router.urls)),
]
