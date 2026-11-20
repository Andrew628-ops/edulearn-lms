
import { Suspense } from "react";

type Course = {
  id: number;
  title: string;
  slug: string;
  description: string;
  instructor: string;
};

async function getCourses(): Promise<Course[]> {
  const response = await fetch(
    `${process.env.DJANGO_API_URL}/api/courses/`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch courses");
  }

  return response.json();
}

// This component fetches and displays courses.
async function CourseList() {
  const courses = await getCourses();

  if (courses.length === 0) {
    return (
      <p className="text-slate-600">
        No published courses available yet.
      </p>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {courses.map((course) => (
        <article
          key={course.id}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-xl font-semibold">
            {course.title}
          </h3>

          <p className="mt-3 text-slate-600">
            {course.description}
          </p>

          <p className="mt-4 text-sm text-slate-500">
            Instructor: {course.instructor}
          </p>
        </article>
      ))}
    </div>
  );
}

// Our main homepage.
export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12">
          <h1 className="text-4xl font-bold">
            Welcome to EduLearn LMS
          </h1>

          <p className="mt-3 text-slate-600">
            Discover courses and start learning today.
          </p>
        </header>

        <h2
          id="courses"
          className="mb-6 scroll-mt-24 text-2xl font-semibold"
        >
          Available Courses
        </h2>
        <Suspense
          fallback={
            <p className="text-slate-500">
              Loading courses...
            </p>
          }
        >
          <CourseList />
        </Suspense>
      </div>
    </main>
  );
}
