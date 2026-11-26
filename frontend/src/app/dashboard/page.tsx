
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getCurrentUser,
  postAuth,
  type AuthUser,
} from "@/lib/auth";

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const currentUser = await getCurrentUser();

        if (cancelled) return;

        if (!currentUser) {
          router.replace("/login");
          return;
        }

        setUser(currentUser);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your dashboard."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadUser();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleLogout() {
    setError("");

    try {
      await postAuth("logout", {});
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Logout failed."
      );
    }
  }

  if (loading) {
    return <p className="p-10">Loading dashboard...</p>;
  }

  if (error && !user) {
    return <p role="alert" className="p-10 text-red-600">{error}</p>;
  }

  if (!user) {
    return null;
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Welcome, {user.username}!
        </h1>

        <p className="mt-3 text-slate-600">
            You&apos;re signed in to EduLearn LMS.
        </p>

        <div className="mt-8 rounded-xl bg-indigo-50 p-6">
          <p className="text-sm text-slate-500">Account role</p>
          <p className="mt-1 font-semibold capitalize text-indigo-800">
            {user.role}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="mt-8 rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-slate-700"
        >
          Logout
        </button>
      </div>
    </main>
  );
}
