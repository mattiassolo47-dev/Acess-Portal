import type { ReactNode } from "react";

import "./globals.css";

import { Toaster } from "sonner";

import { AppShell } from "@/components/AppShell";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "RBAC Portal",
  description: "Dynamic role-based access control portal"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AppShell>{children}</AppShell>
          <Toaster
            theme="dark"
            position="top-right"
            toastOptions={{
              style: {
                background: "#191a23",
                border: "1px solid rgba(255,255,255,0.04)",
                color: "#e8e8e8"
              }
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
