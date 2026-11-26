
import { Suspense } from "react";
import { notFound } from "next/navigation";

import EnrollButton from "@/components/EnrollButton";

// Represents one lesson from Django
type Lesson = {
  id: number;
  title: string;
  position: number;
};

// Represents one course module
type Module = {
  id: number;
  title: string;
  position: number;
  lessons: Lesson[];
};

// Represents one course and its curriculum
type Course = {
  id: number;
  title: string;
  slug: string;
  description: string;
  instructor: string;
  status: string;
  modules: Module[];
};

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

// Fetch and display course information
async function CourseDetails({ params }: CoursePageProps) {
  const { slug } = await params;

  const apiUrl = process.env.DJANGO_API_URL;

  if (!apiUrl) {
    throw new Error("DJANGO_API_URL is not configured.");
  }

  const response = await fetch(
    `${apiUrl}/api/courses/${encodeURIComponent(slug)}/`,
    { cache: "no-store" }
  );

  if (response.status === 404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error("Failed to load course details.");
  }

  const course = (await response.json()) as Course;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">

      {/* Course introduction */}
      <section className="rounded-2xl bg-indigo-700 p-8 text-white sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-200">
          Online Course
        </p>

        <h1 className="mt-4 text-3xl font-bold sm:text-5xl">
          {course.title}
        </h1>

        <p className="mt-5 max-w-2xl text-indigo-100">
          {course.description}
        </p>

        <p className="mt-6 text-sm text-indigo-100">
          Instructor: {course.instructor}
        </p>

        <div className="mt-8">
          <EnrollButton slug={course.slug} />
        </div>
      </section>

      {/* Course curriculum */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900">
          Course Curriculum
        </h2>

        {course.modules.length === 0 ? (
          <p className="mt-5 text-slate-600">
            No modules have been added yet.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            {course.modules.map((module) => (
              <article
                key={module.id}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <h3 className="text-xl font-semibold text-slate-900">
                  {module.title}
                </h3>

                {module.lessons.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Lessons coming soon.
                  </p>
                ) : (
                  <ol className="mt-5 space-y-3">
                    {module.lessons.map((lesson) => (
                      <li
                        key={lesson.id}
                        className="rounded-lg bg-slate-50 px-4 py-3 text-slate-700"
                      >
                        {lesson.position}. {lesson.title}
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// Main Next.js page
export default function CoursePage({
  params,
}: CoursePageProps) {
  return (
    <main className="min-h-screen bg-slate-50">
      <Suspense
        fallback={
          <p className="p-10 text-slate-600">
            Loading course details...
          </p>
        }
      >
        <CourseDetails params={params} />
      </Suspense>
    </main>
  );
}
