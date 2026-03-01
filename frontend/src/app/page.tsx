"use client";

import { useEffect } from "react";

import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    router.replace(user ? "/dashboard" : "/login");
  }, [isLoading, router, user]);

  return (
    <section className="grid min-h-screen place-items-center">
      <div className="rounded-xl border border-line/[0.06] bg-card px-8 py-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-text-secondary">
          Access Control
        </p>
        <h1 className="display-font mt-4 text-4xl text-ink">Loading your workspace...</h1>
      </div>
    </section>
  );
}
