from rest_framework import serializers

from .models import Course, Module, Lesson


class CourseSerializer(serializers.ModelSerializer):

    instructor = serializers.CharField(
        source="instructor.username",
        read_only=True,
    )

    class Meta:
        model = Course

        fields = [
            "id",
            "title",
            "slug",
            "description",
            "instructor",
            "status",
            "created_at",
        ]

        read_only_fields = ["id", "created_at"]


class LessonPreviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "position",
        ]


class ModulePreviewSerializer(serializers.ModelSerializer):
    lessons = LessonPreviewSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Module
        fields = [
            "id",
            "title",
            "position",
            "lessons",
        ]


class CourseDetailSerializer(serializers.ModelSerializer):
    instructor = serializers.CharField(
        source="instructor.username",
        read_only=True,
    )

    modules = ModulePreviewSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "instructor",
            "status",
            "modules",
        ]
