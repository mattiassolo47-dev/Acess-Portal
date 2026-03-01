"use client";

import { startTransition, useState } from "react";

import { usePathname, useRouter } from "next/navigation";

import { RoleBadge } from "@/components/RoleBadge";
import { useAuth } from "@/context/AuthContext";

function getBreadcrumb(pathname: string): string {
  if (pathname === "/dashboard/users") return "Dashboard / Users";
  if (pathname === "/dashboard") return "Dashboard";
  return "Home";
}

export function TopBar() {
  const { logout, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    await logout();
    startTransition(() => {
      router.push("/login");
    });
    setIsLoggingOut(false);
  }

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-line/[0.04] px-5">
      <p className="text-sm text-text-secondary">{getBreadcrumb(pathname)}</p>

      {user && (
        <div className="flex items-center gap-3">
          <RoleBadge role={user.role} />
          <span className="text-sm text-text-secondary">{user.email}</span>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
            className="rounded-lg px-3 py-1.5 text-sm text-text-secondary transition hover:bg-white/[0.04] hover:text-ink disabled:opacity-50"
          >
            {isLoggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      )}
    </header>
  );
}
