
import json

from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from .forms import StudentRegistrationForm


def read_json(request):
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None

    return data if isinstance(data, dict) else None


def user_data(user):
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "is_staff": user.is_staff,
    }


@ensure_csrf_cookie
@require_GET
def csrf_view(request):
    return JsonResponse({"message": "CSRF cookie ready"})


@require_POST
def register_view(request):
    data = read_json(request)

    if data is None:
        return JsonResponse(
            {"detail": "A valid JSON object is required."},
            status=400,
        )

    form = StudentRegistrationForm(data)

    if not form.is_valid():
        return JsonResponse(
            {"errors": form.errors.get_json_data()},
            status=400,
        )

    user = form.save()

    return JsonResponse(
        {"user": user_data(user)},
        status=201,
    )


@require_POST
def login_view(request):
    data = read_json(request)

    if data is None:
        return JsonResponse(
            {"detail": "A valid JSON object is required."},
            status=400,
        )

    form = AuthenticationForm(request, data=data)

    if not form.is_valid():
        return JsonResponse(
            {"detail": "Invalid username or password."},
            status=401,
        )

    user = form.get_user()
    login(request, user)

    return JsonResponse({"user": user_data(user)})


@require_POST
def logout_view(request):
    logout(request)

    return JsonResponse({"message": "Logged out"})


@require_GET
def me_view(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"detail": "Authentication required."},
            status=401,
        )

    return JsonResponse({
        "user": user_data(request.user)
    })
