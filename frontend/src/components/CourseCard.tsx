import Link from "next/link";
type CourseCardProps = {
  title: string;
  description: string;
  instructor: string;
  slug: string;
};

export default function CourseCard({
  title,
  description,
  instructor,
  slug,
}: CourseCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">

      <div className="flex h-36 items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600">
        <span className="text-5xl font-bold text-white">
          {title.charAt(0).toUpperCase()}
        </span>
      </div>

      <div className="p-6">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          Online Course
        </span>

        <h3 className="mt-4 text-xl font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-3 text-sm text-slate-600">
          {description}
        </p>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            Instructor: {instructor}
          </p>
        </div>

        <Link
          href={`/courses/${slug}`}
          className="mt-5 inline-block rounded-lg bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
        >
          View Course
        </Link>

      </div>
    </article>
  );
}
