
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Course


class CourseAPITests(APITestCase):

    @classmethod
    def setUpTestData(cls):
        User = get_user_model()

        cls.instructor = User.objects.create_user(
            username="test_instructor",
            password="test-password-123",
            role=User.Role.INSTRUCTOR,
        )

        cls.published_course = Course.objects.create(
            title="Python for Beginners",
            slug="python-for-beginners",
            description="Learn Python programming",
            instructor=cls.instructor,
            status=Course.Status.PUBLISHED,
        )

        cls.draft_course = Course.objects.create(
            title="Advanced Django",
            slug="advanced-django",
            instructor=cls.instructor,
            status=Course.Status.DRAFT,
        )

    def test_only_published_courses_are_listed(self):
        url = reverse("course-list")
        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["slug"],
            "python-for-beginners",
        )

    def test_published_course_can_be_viewed(self):
        url = reverse(
            "course-detail",
            kwargs={"slug": "python-for-beginners"},
        )

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    def test_draft_course_is_not_public(self):
        url = reverse(
            "course-detail",
            kwargs={"slug": "advanced-django"},
        )

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    
    def test_anonymous_user_cannot_create_course(self):
        url = reverse("course-list")

        response = self.client.post(
            url,
            {"title": "Unauthorized Course"},
            format="json",
        )

        self.assertIn(response.status_code, [401, 403])


    
    def test_student_cannot_create_course(self):
        User = get_user_model()

        student = User.objects.create_user(
            username="test_student",
            role=User.Role.STUDENT,
        )

        self.client.force_authenticate(user=student)

        response = self.client.post(
            reverse("course-list"),
            {
                "title": "Student Course",
                "slug": "student-course",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 403)

    def test_instructor_can_create_own_course(self):
        self.client.force_authenticate(
            user=self.instructor
        )

        response = self.client.post(
            reverse("course-list"),
            {
                "title": "Web Development",
                "slug": "web-development",
                "instructor": "someone_else",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)

        course = Course.objects.get(
            slug="web-development"
        )

        self.assertEqual(
            course.instructor,
            self.instructor,
        )

        self.assertEqual(
            course.status,
            Course.Status.DRAFT,
        )

    def test_instructor_cannot_edit_other_course(self):
        User = get_user_model()

        other_instructor = User.objects.create_user(
            username="other_instructor",
            role=User.Role.INSTRUCTOR,
        )

        self.client.force_authenticate(
            user=other_instructor
        )

        url = reverse(
            "course-detail",
            kwargs={"slug": "python-for-beginners"},
        )

        response = self.client.patch(
            url,
            {"title": "Unauthorized Change"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)

    def test_instructor_can_edit_own_draft(self):
        self.client.force_authenticate(
            user=self.instructor
        )

        url = reverse(
            "course-detail",
            kwargs={"slug": "advanced-django"},
        )

        response = self.client.patch(
            url,
            {"title": "Advanced Django Updated"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)

