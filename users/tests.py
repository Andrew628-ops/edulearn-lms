
import json

from django.contrib.auth import get_user_model
from django.test import Client, TestCase
from django.urls import reverse


class AuthenticationAPITests(TestCase):

    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.client.get(reverse("auth-csrf"))
        self.csrf_token = self.client.cookies["csrftoken"].value

    def post_json(self, url_name, data, with_csrf=True):
        headers = {}

        if with_csrf:
            headers["HTTP_X_CSRFTOKEN"] = self.csrf_token

        return self.client.post(
            reverse(url_name),
            data=json.dumps(data),
            content_type="application/json",
            **headers,
        )

    def test_registration_creates_student(self):
        response = self.post_json(
            "auth-register",
            {
                "username": "newstudent",
                "email": "student@example.com",
                "password1": "StrongExamplePass!472",
                "password2": "StrongExamplePass!472",
                "role": "instructor",
            },
        )

        self.assertEqual(response.status_code, 201)

        user = get_user_model().objects.get(
            username="newstudent"
        )

        self.assertEqual(user.role, "student")
        self.assertFalse(user.is_staff)
        self.assertTrue(
            user.check_password("StrongExamplePass!472")
        )

    def test_weak_password_is_rejected(self):
        response = self.post_json(
            "auth-register",
            {
                "username": "weakuser",
                "email": "weak@example.com",
                "password1": "123",
                "password2": "123",
            },
        )

        self.assertEqual(response.status_code, 400)

    def test_login_and_current_user(self):
        get_user_model().objects.create_user(
            username="learner",
            password="StrongExamplePass!472",
        )

        response = self.post_json(
            "auth-login",
            {
                "username": "learner",
                "password": "StrongExamplePass!472",
            },
        )

        self.assertEqual(response.status_code, 200)

        response = self.client.get(reverse("auth-me"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["user"]["username"],
            "learner",
        )

    def test_invalid_login_is_rejected(self):
        response = self.post_json(
            "auth-login",
            {
                "username": "unknown",
                "password": "wrong",
            },
        )

        self.assertEqual(response.status_code, 401)

    def test_logout_ends_session(self):
        get_user_model().objects.create_user(
            username="learner",
            password="StrongExamplePass!472",
        )

        self.post_json(
            "auth-login",
            {
                "username": "learner",
                "password": "StrongExamplePass!472",
            },
        )

        # Django rotates the CSRF token after login.
        self.client.get(reverse("auth-csrf"))
        self.csrf_token = self.client.cookies["csrftoken"].value

        response = self.post_json("auth-logout", {})

        self.assertEqual(response.status_code, 200)

        response = self.client.get(reverse("auth-me"))

        self.assertEqual(response.status_code, 401)

    def test_registration_requires_csrf(self):
        response = self.post_json(
            "auth-register",
            {
                "username": "unprotected",
            },
            with_csrf=False,
        )

        self.assertEqual(response.status_code, 403)
