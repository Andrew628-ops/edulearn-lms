from rest_framework import serializers

from .models import Course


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
