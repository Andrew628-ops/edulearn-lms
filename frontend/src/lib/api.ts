
export async function postWithCsrf<T>(
  path: string,
  payload: unknown = {}
): Promise<T> {
  // Request a fresh CSRF cookie.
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

  // Read Django's CSRF cookie.
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("csrftoken="));

  if (!cookie) {
    throw new Error("CSRF cookie is missing.");
  }

  const csrfToken = decodeURIComponent(
    cookie.slice("csrftoken=".length)
  );

  // Submit the authenticated POST request.
  const response = await fetch(path, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as {
    detail?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.detail || `Request failed (${response.status}).`
    );
  }

  return data as T;
}
