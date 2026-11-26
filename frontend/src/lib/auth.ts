
export type AuthUser = {
  id: number;
  username: string;
  email: string;
  role: string;
  is_staff: boolean;
};

type ApiResponse = {
  user?: AuthUser;
  message?: string;
  detail?: string;
  errors?: Record<string, { message: string }[]>;
};

// Read a named browser cookie.
function getCookie(name: string): string | null {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(cookie.slice(name.length + 1));
}

// Send authenticated or CSRF-protected POST requests.
export async function postAuth(
  endpoint: "register" | "login" | "logout",
  payload: object
): Promise<ApiResponse> {
  // Initialize or refresh the CSRF cookie.
  const csrfResponse = await fetch(
    "/backend/api/auth/csrf/",
    {
      credentials: "same-origin",
      cache: "no-store",
    }
  );

  if (!csrfResponse.ok) {
    throw new Error("Could not initialize CSRF protection.");
  }

  const csrfToken = getCookie("csrftoken");

  if (!csrfToken) {
    throw new Error("CSRF cookie is missing.");
  }

  const response = await fetch(
    `/backend/api/auth/${endpoint}/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": csrfToken,
      },
      credentials: "same-origin",
      body: JSON.stringify(payload),
    }
  );

  let data: ApiResponse;

  try {
    data = (await response.json()) as ApiResponse;
  } catch {
    throw new Error("Unexpected response from the Django API.");
  }

  if (!response.ok) {
    const validationErrors = data.errors
      ? Object.values(data.errors)
          .flatMap((items) => items.map((item) => item.message))
          .join(" ")
      : "";

    throw new Error(
      data.detail ||
      validationErrors ||
      `Request failed (${response.status}).`
    );
  }

  return data;
}

// Retrieve the currently logged-in user.
export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(
    "/backend/api/auth/me/",
    {
      credentials: "same-origin",
      cache: "no-store",
    }
  );

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to retrieve your account.");
  }

  const data = (await response.json()) as {
    user: AuthUser;
  };

  return data.user;
}
