
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-5xl items-center justify-between px-8 py-4"
      >
        <Link
          href="/"
          className="text-xl font-bold text-indigo-700"
        >
          EduLearn
        </Link>

        <Link
          href="/#courses"
          className="text-sm font-medium text-slate-700 hover:text-indigo-700"
        >
          Browse Courses
        </Link>
      </nav>
    </header>
  );
}
