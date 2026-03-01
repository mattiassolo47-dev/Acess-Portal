"use client";

import { useState, type ReactNode } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

function SidebarLink({
  href,
  isActive,
  collapsed,
  icon,
  children
}: {
  href: string;
  isActive: boolean;
  collapsed: boolean;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive
        ? "bg-white/[0.06] text-white"
        : "text-text-secondary hover:bg-white/[0.04] hover:text-ink"
        }`}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-white" />
      )}
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">{icon}</span>
      {!collapsed && <span>{children}</span>}
    </Link>
  );
}

const GridIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="9.5" y="1" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="1" y="9.5" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="9.5" y="9.5" width="5.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const UsersIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="6" cy="4.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M1.5 13.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="11.5" cy="5" r="2" stroke="currentColor" strokeWidth="1.3" />
    <path d="M11.5 10c1.8 0 3.2 1.1 3.2 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

const CollapseIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ExpandIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-line/[0.04] bg-gradient-to-b from-[#11121a] to-[#0e0f14] transition-[width] duration-200 ${collapsed ? "w-14" : "w-[200px]"
        }`}
    >
      <div className="flex h-12 items-center px-4">
        {!collapsed ? (
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-text-secondary">
            RBAC Portal
          </p>
        ) : (
          <p className="text-xs font-bold text-text-secondary">R</p>
        )}
      </div>

      <nav className="mt-2 flex flex-1 flex-col gap-1 px-2">
        <SidebarLink
          href="/dashboard"
          isActive={pathname === "/dashboard"}
          collapsed={collapsed}
          icon={GridIcon}
        >
          Dashboard
        </SidebarLink>

        {user?.role === "admin" && (
          <SidebarLink
            href="/dashboard/users"
            isActive={pathname === "/dashboard/users"}
            collapsed={collapsed}
            icon={UsersIcon}
          >
            Users
          </SidebarLink>
        )}
      </nav>

      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="mx-2 mb-3 flex items-center justify-center rounded-lg p-2 text-text-secondary transition hover:bg-white/[0.04] hover:text-ink"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? ExpandIcon : CollapseIcon}
      </button>
    </aside>
  );
}
