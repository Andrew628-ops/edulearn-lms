
from django.db.models import Q

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Course, Enrollment
from .permissions import IsInstructorOrReadOnly
from .serializers import (
    CourseSerializer,
    CourseDetailSerializer,
)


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
        ).prefetch_related(
            "modules__lessons"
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

    def get_serializer_class(self):
        if self.action == "retrieve":
            return CourseDetailSerializer

        return CourseSerializer

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)

    @action(
        detail=True,
        methods=["get", "post"],
        permission_classes=[IsAuthenticated],
    )
    def enroll(self, request, slug=None):
        course = self.get_object()

        if request.user.is_staff or request.user.role != "student":
            return Response(
                {"detail": "Only student accounts can enroll."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if request.method == "GET":
            enrolled = Enrollment.objects.filter(
                student=request.user,
                course=course,
            ).exists()

            return Response({"enrolled": enrolled})

        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user,
            course=course,
        )

        return Response(
            {
                "enrolled": True,
                "created": created,
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )
