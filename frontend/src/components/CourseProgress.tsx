
"use client";

import { useEffect, useState } from "react";

type ProgressData = {
  course_slug: string;
  total_lessons: number;
  completed_lessons: number;
  percentage: number;
  completed_lesson_ids: number[];
};

type Props = {
  slug: string;
  refreshKey?: number;
};

export default function CourseProgress({
  slug,
  refreshKey = 0,
}: Props) {
  const [progress, setProgress] = useState<ProgressData | null>(
    null
  );
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const response = await fetch(
          `/backend/api/courses/${encodeURIComponent(slug)}/progress/`,
          {
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load course progress.");
        }

        const data = (await response.json()) as ProgressData;

        if (active) {
          setProgress(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load progress."
          );
        }
      }
    }

    void loadProgress();

    return () => {
      active = false;
    };
  }, [slug, refreshKey]);

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    );
  }

  if (!progress) {
    return (
      <p className="text-sm text-slate-500">
        Loading progress...
      </p>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 text-slate-900">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">
          Your Course Progress
        </h2>

        <span className="font-bold text-indigo-700">
          {progress.percentage}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Course completion"
        aria-valuenow={progress.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>

      <p className="mt-3 text-sm text-slate-600">
        {progress.completed_lessons} of{" "}
        {progress.total_lessons} lessons completed
      </p>
    </section>
  );
}
