"use client";

import { useEffect, useState } from "react";

import { toast } from "sonner";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserTable } from "@/components/UserTable";
import { APIError, apiRequest } from "@/lib/api";
import type { Role, UserRecord } from "@/lib/types";

export default function UsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [draftRoles, setDraftRoles] = useState<Record<string, Role>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingId, setIsSavingId] = useState<string | null>(null);

  useEffect(() => {
    void loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const data = await apiRequest<UserRecord[]>("/api/users/");
      setUsers(data);
      setDraftRoles(
        Object.fromEntries(data.map((user) => [user.id, user.role])) as Record<
          string,
          Role
        >
      );
    } catch (error) {
      const message =
        error instanceof APIError ? error.message : "Unable to load users";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleDraftRoleChange(userId: string, role: Role) {
    setDraftRoles((current) => ({ ...current, [userId]: role }));
  }

  async function handleSave(userId: string) {
    const role = draftRoles[userId];
    setIsSavingId(userId);

    try {
      const updated = await apiRequest<UserRecord>(`/api/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role })
      });
      setUsers((current) =>
        current.map((user) => (user.id === updated.id ? updated : user))
      );
      setDraftRoles((current) => ({ ...current, [updated.id]: updated.role }));
      toast.success("Role updated");
    } catch (error) {
      const message =
        error instanceof APIError ? error.message : "Unable to update role";
      toast.error(message);
    } finally {
      setIsSavingId(null);
    }
  }

  return (
    <ProtectedRoute minimumRole="admin">
      <section className="space-y-8">
        <div className="rounded-xl border border-line/[0.06] bg-card p-8 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-text-secondary">
            User Management
          </p>
          <h1 className="display-font mt-4 text-5xl text-ink">
            Manage user permissions.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-text-secondary">
            Role updates kick in the next time someone's session refreshes.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-line/[0.06] bg-card p-10 text-center">
            <p className="text-sm uppercase tracking-[0.18em] text-text-secondary">
              Loading users...
            </p>
          </div>
        ) : (
          <UserTable
            users={users}
            draftRoles={draftRoles}
            isSavingId={isSavingId}
            onDraftRoleChange={handleDraftRoleChange}
            onSave={handleSave}
          />
        )}
      </section>
    </ProtectedRoute>
  );
}
