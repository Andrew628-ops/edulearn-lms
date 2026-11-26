
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8"
      >
        {/* Website branding */}
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-indigo-700"
        >
          EduLearn
        </Link>

        {/* Navigation links */}
        <div className="flex items-center gap-4 sm:gap-8">
          <Link
            href="/#courses"
            className="text-sm font-medium text-slate-700 transition hover:text-indigo-700"
          >
            Browse Courses
          </Link>

          <Link
            href="/#why-edulearn"
            className="hidden text-sm font-medium text-slate-700 transition hover:text-indigo-700 sm:inline"
          >
            Why EduLearn
          </Link>
            
            
          <Link
            href="/login"
            className="text-sm font-medium text-slate-700 hover:text-indigo-700"
          >
            Login
          </Link>
            
          <Link
            href="/register"
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Sign Up
          </Link>

        </div>
      </nav>
    </header>
  );
}
