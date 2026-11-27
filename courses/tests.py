
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Course, Module, Lesson, Enrollment, LessonProgress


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


    def test_course_detail_shows_curriculum_preview(self):
        module = Module.objects.create(
            course=self.published_course,
            title="Introduction to Python",
            position=1,
        )

        Lesson.objects.create(
            module=module,
            title="What is Python?",
            content="Private lesson content",
            video_url="https://example.com/video",
            position=1,
        )

        url = reverse(
            "course-detail",
            kwargs={"slug": "python-for-beginners"},
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, 200)

        lessons = response.data["modules"][0]["lessons"]
        self.assertEqual(lessons[0]["title"], "What is Python?")
        self.assertNotIn("content", lessons[0])
        self.assertNotIn("video_url", lessons[0])

    def test_anonymous_user_cannot_enroll(self):
        url = reverse(
            "course-enroll",
            kwargs={"slug": "python-for-beginners"},
        )

        response = self.client.post(url)

        self.assertIn(response.status_code, [401, 403])
        self.assertEqual(Enrollment.objects.count(), 0)

    def test_student_can_enroll(self):
        User = get_user_model()

        student = User.objects.create_user(
            username="student_enroll",
            role=User.Role.STUDENT,
        )

        self.client.force_authenticate(user=student)

        url = reverse(
            "course-enroll",
            kwargs={"slug": "python-for-beginners"},
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Enrollment.objects.filter(
                student=student,
                course=self.published_course,
            ).exists()
        )

    def test_duplicate_enrollment_is_prevented(self):
        User = get_user_model()

        student = User.objects.create_user(
            username="student_duplicate",
            role=User.Role.STUDENT,
        )

        self.client.force_authenticate(user=student)

        url = reverse(
            "course-enroll",
            kwargs={"slug": "python-for-beginners"},
        )

        first = self.client.post(url)
        second = self.client.post(url)

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(Enrollment.objects.count(), 1)

    def test_instructor_cannot_enroll(self):
        self.client.force_authenticate(
            user=self.instructor
        )

        url = reverse(
            "course-enroll",
            kwargs={"slug": "python-for-beginners"},
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, 403)
        self.assertEqual(Enrollment.objects.count(), 0)

    def test_student_cannot_enroll_in_draft(self):
        User = get_user_model()

        student = User.objects.create_user(
            username="student_draft",
            role=User.Role.STUDENT,
        )

        self.client.force_authenticate(user=student)

        url = reverse(
            "course-enroll",
            kwargs={"slug": "advanced-django"},
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, 404)

    def test_student_can_check_enrollment_status(self):
        User = get_user_model()

        student = User.objects.create_user(
            username="student_status",
            role=User.Role.STUDENT,
        )

        self.client.force_authenticate(user=student)

        url = reverse(
            "course-enroll",
            kwargs={"slug": "python-for-beginners"},
        )

        before = self.client.get(url)
        self.assertFalse(before.data["enrolled"])

        self.client.post(url)

        after = self.client.get(url)
        self.assertTrue(after.data["enrolled"])


class LessonProgressTests(APITestCase):

    @classmethod
    def setUpTestData(cls):
        User = get_user_model()

        cls.instructor = User.objects.create_user(
            username="lesson_instructor",
            role=User.Role.INSTRUCTOR,
        )

        cls.student = User.objects.create_user(
            username="lesson_student",
            role=User.Role.STUDENT,
        )

        cls.other_student = User.objects.create_user(
            username="other_lesson_student",
            role=User.Role.STUDENT,
        )

        cls.course = Course.objects.create(
            title="Python Fundamentals",
            slug="python-fundamentals-test",
            instructor=cls.instructor,
            status=Course.Status.PUBLISHED,
        )

        cls.module = Module.objects.create(
            course=cls.course,
            title="Getting Started",
            position=1,
        )

        cls.lesson1 = Lesson.objects.create(
            module=cls.module,
            title="Introduction",
            content="Private lesson content",
            position=1,
        )

        cls.lesson2 = Lesson.objects.create(
            module=cls.module,
            title="Variables",
            content="Learn about variables",
            position=2,
        )

        Enrollment.objects.create(
            student=cls.student,
            course=cls.course,
        )

        cls.other_course = Course.objects.create(
            title="Other Course",
            slug="other-course-test",
            instructor=cls.instructor,
            status=Course.Status.PUBLISHED,
        )

        other_module = Module.objects.create(
            course=cls.other_course,
            title="Other Module",
        )

        cls.other_lesson = Lesson.objects.create(
            module=other_module,
            title="Other Lesson",
            content="Other private content",
        )

        cls.draft_course = Course.objects.create(
            title="Draft Course",
            slug="draft-course-test",
            instructor=cls.instructor,
            status=Course.Status.DRAFT,
        )

        draft_module = Module.objects.create(
            course=cls.draft_course,
            title="Draft Module",
        )

        cls.draft_lesson = Lesson.objects.create(
            module=draft_module,
            title="Unpublished Lesson",
            content="Unpublished content",
        )

    def lesson_url(self, lesson):
        return reverse(
            "lesson-detail",
            kwargs={"lesson_id": lesson.id},
        )

    def complete_url(self, lesson):
        return reverse(
            "lesson-complete",
            kwargs={"lesson_id": lesson.id},
        )

    def progress_url(self):
        return reverse(
            "course-progress",
            kwargs={"slug": self.course.slug},
        )

    def test_anonymous_cannot_view_lesson(self):
        response = self.client.get(
            self.lesson_url(self.lesson1)
        )

        self.assertIn(response.status_code, [401, 403])

    def test_unenrolled_student_cannot_access_course(self):
        self.client.force_authenticate(
            user=self.other_student
        )

        detail = self.client.get(
            self.lesson_url(self.lesson1)
        )

        completion = self.client.post(
            self.complete_url(self.lesson1)
        )

        progress = self.client.get(
            self.progress_url()
        )

        self.assertEqual(detail.status_code, 403)
        self.assertEqual(completion.status_code, 403)
        self.assertEqual(progress.status_code, 403)

    def test_enrolled_student_can_read_lesson(self):
        self.client.force_authenticate(user=self.student)

        response = self.client.get(
            self.lesson_url(self.lesson1)
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["content"],
            "Private lesson content",
        )
        self.assertFalse(response.data["completed"])

    def test_instructor_cannot_use_student_lesson_api(self):
        self.client.force_authenticate(
            user=self.instructor
        )

        response = self.client.get(
            self.lesson_url(self.lesson1)
        )

        self.assertEqual(response.status_code, 403)

    def test_student_can_complete_lesson(self):
        self.client.force_authenticate(user=self.student)

        response = self.client.post(
            self.complete_url(self.lesson1)
        )

        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            LessonProgress.objects.filter(
                student=self.student,
                lesson=self.lesson1,
            ).exists()
        )

    def test_completion_cannot_be_duplicated(self):
        self.client.force_authenticate(user=self.student)

        first = self.client.post(
            self.complete_url(self.lesson1)
        )
        second = self.client.post(
            self.complete_url(self.lesson1)
        )

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(LessonProgress.objects.count(), 1)

    def test_progress_starts_at_zero(self):
        self.client.force_authenticate(user=self.student)

        response = self.client.get(self.progress_url())

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["total_lessons"], 2)
        self.assertEqual(response.data["completed_lessons"], 0)
        self.assertEqual(response.data["percentage"], 0)

    def test_progress_updates_after_completion(self):
        self.client.force_authenticate(user=self.student)

        self.client.post(self.complete_url(self.lesson1))

        halfway = self.client.get(self.progress_url())
        self.assertEqual(halfway.data["percentage"], 50)

        self.client.post(self.complete_url(self.lesson2))

        finished = self.client.get(self.progress_url())

        self.assertEqual(finished.data["percentage"], 100)
        self.assertEqual(
            finished.data["completed_lessons"],
            2,
        )

    def test_student_progress_is_private(self):
        Enrollment.objects.create(
            student=self.other_student,
            course=self.course,
        )

        LessonProgress.objects.create(
            student=self.student,
            lesson=self.lesson1,
        )

        self.client.force_authenticate(
            user=self.other_student
        )

        response = self.client.get(self.progress_url())

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["percentage"], 0)

        detail = self.client.get(
            self.lesson_url(self.lesson1)
        )
        self.assertFalse(detail.data["completed"])

    def test_draft_and_other_course_lessons_are_protected(self):
        Enrollment.objects.create(
            student=self.student,
            course=self.draft_course,
        )

        self.client.force_authenticate(user=self.student)

        draft_response = self.client.get(
            self.lesson_url(self.draft_lesson)
        )

        other_response = self.client.get(
            self.lesson_url(self.other_lesson)
        )

        self.assertEqual(draft_response.status_code, 404)
        self.assertEqual(other_response.status_code, 403)
