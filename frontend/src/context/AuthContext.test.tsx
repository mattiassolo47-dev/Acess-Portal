import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  apiRequest: vi.fn()
}));

function createToken(role: "read_only" | "read_write" | "admin") {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url"
  );
  const payload = Buffer.from(
    JSON.stringify({
      sub: "user-1",
      email: "rw@example.com",
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
      iat: Math.floor(Date.now() / 1000),
      type: "access"
    })
  ).toString("base64url");

  return `${header}.${payload}.signature`;
}

function Harness() {
  const { isLoading, login, user } = useAuth();

  return (
    <div>
      <span>{isLoading ? "loading" : user?.role ?? "signed-out"}</span>
      <button type="button" onClick={() => void login("rw@example.com", "password123")}>
        Trigger login
      </button>
    </div>
  );
}

describe("AuthContext", () => {
  it("decodes the JWT payload and exposes the role", async () => {
    vi.mocked(apiRequest).mockImplementation(async (path: string) => {
      if (path === "/api/auth/refresh") {
        throw new Error("No session");
      }

      if (path === "/api/auth/login") {
        return {
          access_token: createToken("read_write"),
          token_type: "bearer",
          role: "read_write"
        };
      }

      throw new Error(`Unexpected path: ${path}`);
    });

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("signed-out")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /trigger login/i }));

    await waitFor(() => {
      expect(screen.getByText("read_write")).toBeInTheDocument();
    });
  });
});
