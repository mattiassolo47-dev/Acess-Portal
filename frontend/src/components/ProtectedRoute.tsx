"use client";

import { useEffect, type ReactNode } from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { hasRequiredRole } from "@/lib/auth";
import type { Role } from "@/lib/types";

export function ProtectedRoute({
  children,
  minimumRole
}: {
  children: ReactNode;
  minimumRole: Role;
}) {
  const { isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!hasRequiredRole(user.role, minimumRole)) {
      toast.error("Access denied");
      router.replace("/dashboard");
    }
  }, [isLoading, minimumRole, router, user]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-line/[0.06] bg-card p-10 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-white" />
        <p className="mt-4 text-sm uppercase tracking-[0.18em] text-text-secondary">
          Checking access
        </p>
      </div>
    );
  }

  if (!user || !hasRequiredRole(user.role, minimumRole)) {
    return null;
  }

  return <>{children}</>;
}
