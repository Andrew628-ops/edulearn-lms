from django.shortcuts import get_object_or_404

from django.db.models import Q

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied

from .models import Course, Enrollment, Lesson, LessonProgress
from .permissions import IsInstructorOrReadOnly
from .serializers import (
    CourseSerializer,
    CourseDetailSerializer,
    LessonContentSerializer,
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


    @action(
        detail=True,
        methods=["get"],
        permission_classes=[IsAuthenticated],
    )
    def progress(self, request, slug=None):
        course = self.get_object()

        if request.user.is_staff or request.user.role != "student":
            raise PermissionDenied(
                "Only students can track course progress."
            )

        is_enrolled = Enrollment.objects.filter(
            student=request.user,
            course=course,
        ).exists()

        if not is_enrolled:
            raise PermissionDenied(
                "Enroll in this course to view progress."
            )

        total_lessons = Lesson.objects.filter(
            module__course=course
        ).count()

        completed_ids = list(
            LessonProgress.objects.filter(
                student=request.user,
                lesson__module__course=course,
            )
            .order_by("lesson_id")
            .values_list("lesson_id", flat=True)
        )

        completed_lessons = len(completed_ids)

        percentage = (
            round(completed_lessons / total_lessons * 100)
            if total_lessons > 0
            else 0
        )

        return Response({
            "course_slug": course.slug,
            "total_lessons": total_lessons,
            "completed_lessons": completed_lessons,
            "percentage": percentage,
            "completed_lesson_ids": completed_ids,
        })


def get_enrolled_lesson(user, lesson_id):
    # Only look up lessons belonging to published courses.
    lesson = get_object_or_404(
        Lesson.objects.select_related(
            "module__course"
        ).filter(
            module__course__status=Course.Status.PUBLISHED
        ),
        pk=lesson_id,
    )

    # This learning API is for students.
    if user.is_staff or user.role != "student":
        raise PermissionDenied(
            "Only enrolled students can access lessons."
        )

    # Check enrollment for this lesson's actual course.
    is_enrolled = Enrollment.objects.filter(
        student=user,
        course_id=lesson.module.course_id,
    ).exists()

    if not is_enrolled:
        raise PermissionDenied(
            "Enroll in this course to access its lessons."
        )

    return lesson


class LessonDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, lesson_id):
        lesson = get_enrolled_lesson(
            request.user,
            lesson_id,
        )

        data = LessonContentSerializer(lesson).data

        data["completed"] = LessonProgress.objects.filter(
            student=request.user,
            lesson=lesson,
        ).exists()

        return Response(data)


class LessonCompleteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, lesson_id):
        lesson = get_enrolled_lesson(
            request.user,
            lesson_id,
        )

        progress, created = LessonProgress.objects.get_or_create(
            student=request.user,
            lesson=lesson,
        )

        return Response(
            {
                "completed": True,
                "created": created,
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )
