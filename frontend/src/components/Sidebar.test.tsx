import type { ReactNode } from "react";

import { render, screen } from "@testing-library/react";

import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";

vi.mock("next/link", () => ({
  default: ({
    children,
    href
  }: {
    children: ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard"
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: vi.fn()
}));

describe("Sidebar", () => {
  it("hides users link for read_only sessions", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: "viewer-1",
        email: "viewer@example.com",
        role: "read_only"
      },
      accessToken: "token",
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshToken: vi.fn()
    });

    render(<Sidebar />);

    expect(screen.queryByText(/users/i)).not.toBeInTheDocument();
  });

  it("shows users link for super admins", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: "admin-1",
        email: "admin@example.com",
        role: "admin"
      },
      accessToken: "token",
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshToken: vi.fn()
    });

    render(<Sidebar />);

    expect(screen.getByText("Users")).toBeInTheDocument();
  });
});
