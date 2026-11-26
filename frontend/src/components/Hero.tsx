
import Link from "next/link";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800 text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">

        {/* Left: Homepage introduction */}
        <div>
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium">
            Learn at your own pace
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Learn today.
            <br />
            Build your tomorrow.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-indigo-100">
            Discover practical courses, develop valuable
            skills, and take the next step in your
            learning journey with EduLearn.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/#courses"
              className="rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Explore Courses
            </Link>

            <Link
              href="/#why-edulearn"
              className="rounded-lg border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              How It Works
            </Link>
          </div>
        </div>

        {/* Right: Learning journey preview */}
        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-sm sm:p-8">
          <div className="rounded-xl bg-white p-6 text-slate-900 shadow-xl">

            <div className="mb-6">
              <h2 className="text-xl font-bold">
                Your Learning Journey
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                A simple path toward new skills.
              </p>
            </div>

            {[
              {
                number: "01",
                title: "Explore Courses",
                description: "Find something worth learning.",
              },
              {
                number: "02",
                title: "Learn Step by Step",
                description: "Build knowledge through lessons.",
              },
              {
                number: "03",
                title: "Grow Your Skills",
                description: "Apply what you have learned.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="mb-4 flex items-start gap-4 rounded-lg bg-slate-50 p-4 last:mb-0"
              >
                <div className="rounded-lg bg-indigo-100 px-3 py-2 text-sm font-bold text-indigo-700">
                  {step.number}
                </div>

                <div>
                  <h3 className="font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
