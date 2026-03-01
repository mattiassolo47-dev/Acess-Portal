import { render, waitFor } from "@testing-library/react";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace
  })
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn()
  }
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: vi.fn()
}));

describe("ProtectedRoute", () => {
  it("redirects unauthenticated users to login", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      accessToken: null,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshToken: vi.fn()
    });

    render(
      <ProtectedRoute minimumRole="read_only">
        <div>Secret content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/login");
    });
  });
});
