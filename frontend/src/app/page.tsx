
import { Suspense } from "react";

import Hero from "@/components/Hero";
import CourseCard from "@/components/CourseCard";

// TypeScript description of a course from Django
type Course = {
  id: number;
  title: string;
  slug: string;
  description: string;
  instructor: string;
};

// Retrieve published courses from Django
async function getCourses(): Promise<Course[]> {
  const apiUrl = process.env.DJANGO_API_URL;

  if (!apiUrl) {
    throw new Error("DJANGO_API_URL is not configured");
  }

  const response = await fetch(
    `${apiUrl}/api/courses/`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch courses");
  }

  return response.json();
}

// Display courses using reusable CourseCard components
async function CourseList() {
  const courses = await getCourses();

  if (courses.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-8 text-slate-600">
        No published courses available yet.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          title={course.title}
          description={course.description}
          instructor={course.instructor}
          slug={course.slug}
        />
      ))}
    </div>
  );
}

// Main homepage
export default function HomePage() {
  return (
    <>
      <Hero />

      <main className="bg-slate-50 text-slate-900">

        {/* Courses section */}
        <section
          id="courses"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:px-8"
        >
          <div className="mb-10">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-indigo-700">
              Course Catalog
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Explore Our Courses
            </h2>

            <p className="mt-4 max-w-2xl text-slate-600">
              Discover learning opportunities designed to
              help you build useful skills.
            </p>
          </div>

          <Suspense
            fallback={
              <p className="text-slate-500">
                Loading courses...
              </p>
            }
          >
            <CourseList />
          </Suspense>
        </section>

        {/* Why EduLearn section */}
        <section
          id="why-edulearn"
          className="scroll-mt-20 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">
                Why Learn With EduLearn?
              </h2>

              <p className="mt-4 text-slate-600">
                A learning experience built around
                simplicity and progress.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "Learn Anywhere",
                  description:
                    "Explore course content from your computer or mobile device.",
                },
                {
                  title: "Structured Learning",
                  description:
                    "Follow organized modules and lessons at your own pace.",
                },
                {
                  title: "Practical Skills",
                  description:
                    "Discover courses focused on useful knowledge and skills.",
                },
              ].map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-6"
                >
                  <h3 className="text-xl font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-5 py-8 text-center text-sm text-slate-500">
        © EduLearn LMS. Keep learning, keep growing.
      </footer>
    </>
  );
}
