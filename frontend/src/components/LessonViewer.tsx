
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import CourseProgress from "@/components/CourseProgress";
import { postWithCsrf } from "@/lib/api";

type LessonData = {
  id: number;
  title: string;
  content: string;
  video_url: string;
  position: number;
  module_title: string;
  course_title: string;
  course_slug: string;
  completed: boolean;
};

type Props = {
  lessonId: number;
};

export default function LessonViewer({ lessonId }: Props) {
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadLesson() {
      try {
        const response = await fetch(
          `/backend/api/lessons/${lessonId}/`,
          {
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        if (!active) return;

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          setAccessDenied(true);
          return;
        }

        if (response.status === 404) {
          throw new Error("Lesson not found.");
        }

        if (!response.ok) {
          throw new Error("Unable to load lesson.");
        }

        const data = (await response.json()) as LessonData;

        if (active) {
          setLesson(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load lesson."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadLesson();

    return () => {
      active = false;
    };
  }, [lessonId]);

  async function handleComplete() {
    if (!lesson || lesson.completed) return;

    setSubmitting(true);
    setError("");

    try {
      const result = await postWithCsrf<{
        completed: boolean;
        created: boolean;
      }>(
        `/backend/api/lessons/${lesson.id}/complete/`
      );

      if (!result.completed) {
        throw new Error("Lesson completion was not confirmed.");
      }

      setLesson((current) =>
        current ? { ...current, completed: true } : current
      );

      // Trigger a progress bar refresh.
      setRefreshKey((current) => current + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not complete lesson."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p>Loading lesson...</p>;
  }

  if (accessDenied) {
    return (
      <div className="rounded-xl bg-white p-8 text-slate-900">
        <h1 className="text-2xl font-bold">
          Enrollment Required
        </h1>

        <p className="mt-4 text-slate-600">
          Please log in and enroll in the course to
          access this lesson.
        </p>

        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-indigo-700 px-5 py-3 text-white"
          >
            Login
          </Link>

          <Link
            href="/#courses"
            className="rounded-lg border px-5 py-3"
          >
            Browse Courses
          </Link>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <p role="alert" className="text-red-600">
        {error || "Lesson unavailable."}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/courses/${lesson.course_slug}/`}
          className="font-medium text-indigo-700 hover:underline"
        >
          Back to Course
        </Link>

        <p className="mt-6 text-sm font-medium text-indigo-700">
          {lesson.course_title}
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
          {lesson.title}
        </h1>

        <p className="mt-3 text-slate-600">
          Module: {lesson.module_title}
        </p>
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-slate-900">
          Lesson Content
        </h2>

        <div className="mt-5 whitespace-pre-wrap leading-8 text-slate-700">
          {lesson.content || "No written content available yet."}
        </div>

        {lesson.video_url && (
          <a
            href={lesson.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block font-semibold text-indigo-700 hover:underline"
          >
            Open Lesson Video
          </a>
        )}
      </article>

      <CourseProgress
        slug={lesson.course_slug}
        refreshKey={refreshKey}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900">
          Lesson Completion
        </h2>

        <p className="mt-2 text-slate-600">
          Mark this lesson completed when you have
          finished studying it.
        </p>

        <button
          type="button"
          disabled={submitting || lesson.completed}
          onClick={handleComplete}
          className="mt-5 rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
        >
          {lesson.completed
            ? "Completed"
            : submitting
              ? "Saving..."
              : "Mark as Completed"}
        </button>

        {error && (
          <p role="alert" className="mt-4 text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
