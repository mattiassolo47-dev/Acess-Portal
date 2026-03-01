import { RoleBadge } from "@/components/RoleBadge";
import type { Role, UserRecord } from "@/lib/types";

const roles: Role[] = ["read_only", "read_write", "admin"];

export function UserTable({
  users,
  draftRoles,
  isSavingId,
  onDraftRoleChange,
  onSave
}: {
  users: UserRecord[];
  draftRoles: Record<string, Role>;
  isSavingId: string | null;
  onDraftRoleChange: (userId: string, role: Role) => void;
  onSave: (userId: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line/[0.06] bg-card shadow-panel">
      <div className="border-b border-line/[0.06] px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-text-secondary">
          Administration
        </p>
        <h2 className="display-font mt-2 text-2xl text-ink">User Access Management</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line/[0.04] text-left">
          <thead className="bg-mist/40 text-xs uppercase tracking-[0.18em] text-text-tertiary">
            <tr>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Current Role</th>
              <th className="px-6 py-4">Created</th>
              <th className="px-6 py-4">Update Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/[0.04]">
            {users.map((user) => (
              <tr key={user.id} className="align-top transition-colors duration-150 hover:bg-white/[0.02]">
                <td className="px-6 py-5 font-semibold text-ink">{user.email}</td>
                <td className="px-6 py-5">
                  <RoleBadge role={user.role} />
                </td>
                <td className="px-6 py-5 text-sm text-text-tertiary">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={draftRoles[user.id] ?? user.role}
                      onChange={(event) =>
                        onDraftRoleChange(user.id, event.target.value as Role)
                      }
                      className="rounded-lg border border-line/10 bg-mist px-4 py-2 text-sm text-ink outline-none transition focus:border-white/20 focus:ring-1 focus:ring-white/10"
                    >
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onSave(user.id)}
                      disabled={isSavingId === user.id}
                      className="rounded-lg border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 transition hover:bg-white/10 disabled:opacity-50"
                    >
                      {isSavingId === user.id ? "Saving..." : "Save"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
