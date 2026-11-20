
from django.db.models import Q
from rest_framework import viewsets

from .models import Course
from .serializers import CourseSerializer
from .permissions import IsInstructorOrReadOnly


class CourseViewSet(viewsets.ModelViewSet):

    serializer_class = CourseSerializer
    permission_classes = [IsInstructorOrReadOnly]
    lookup_field = "slug"

    http_method_names = [
        "get", "post", "put", "patch",
        "head", "options",
    ]

    def get_queryset(self):
        queryset = Course.objects.select_related(
            "instructor"
        )

        user = self.request.user

        if user.is_authenticated:

            if user.is_staff:
                return queryset.order_by("-created_at")

            if user.role == "instructor":
                return queryset.filter(
                    Q(status=Course.Status.PUBLISHED)
                    | Q(instructor=user)
                ).order_by("-created_at")

        return queryset.filter(
            status=Course.Status.PUBLISHED
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)
