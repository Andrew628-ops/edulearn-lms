
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import CourseProgress from "@/components/CourseProgress";

type EnrollmentState =
  | "checking"
  | "guest"
  | "ineligible"
  | "ready"
  | "enrolled"
  | "error";

type Props = {
  slug: string;
};

export default function EnrollButton({ slug }: Props) {
  const [state, setState] =
    useState<EnrollmentState>("checking");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const endpoint =
    `/backend/api/courses/${encodeURIComponent(slug)}/enroll/`;

  // Check whether the student is already enrolled.
  useEffect(() => {
    let active = true;

    async function checkEnrollment() {
      try {
        const user = await getCurrentUser();

        if (!active) return;

        if (!user) {
          setState("guest");
          return;
        }

        if (user.role !== "student" || user.is_staff) {
          setState("ineligible");
          return;
        }

        const response = await fetch(endpoint, {
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Could not check enrollment (${response.status}).`
          );
        }

        const data = (await response.json()) as {
          enrolled: boolean;
        };

        if (active) {
          setState(data.enrolled ? "enrolled" : "ready");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to check enrollment."
          );
          setState("error");
        }
      }
    }

    void checkEnrollment();

    return () => {
      active = false;
    };
  }, [endpoint]);

  // Enroll the logged-in student.
  async function handleEnroll() {
    setSubmitting(true);
    setError("");

    try {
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

      const cookie = document.cookie
        .split("; ")
        .find((item) => item.startsWith("csrftoken="));

      if (!cookie) {
        throw new Error("CSRF cookie is missing.");
      }

      const csrfToken = decodeURIComponent(
        cookie.slice("csrftoken=".length)
      );

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        throw new Error(
          `Enrollment failed (HTTP ${response.status}).`
        );
      }

      setState("enrolled");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Enrollment failed."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (state === "checking") {
    return <p>Checking enrollment...</p>;
  }

  if (state === "guest") {
    return (
      <Link
        href="/login"
        className="inline-block rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
      >
        Login to Enroll
      </Link>
    );
  }

  if (state === "ineligible") {
    return <p>Only student accounts can enroll.</p>;
  }

  
    if (state === "enrolled") {
      return (
        <div className="space-y-5">
          <p
            role="status"
            className="font-semibold text-green-200"
          >
            You are enrolled in this course!
          </p>
    
          <CourseProgress slug={slug} />
        </div>
      );
    }


  if (state === "error") {
    return <p role="alert" className="text-red-200">{error}</p>;
  }

  return (
    <div>
      <button
        type="button"
        disabled={submitting}
        onClick={handleEnroll}
        className="rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
      >
        {submitting ? "Enrolling..." : "Enroll Now"}
      </button>

      {error && (
        <p role="alert" className="mt-3 text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
