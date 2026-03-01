import type { Role } from "@/lib/types";

const toneClasses: Record<Role, string> = {
  read_only: "bg-white/[0.04] text-text-secondary ring-white/[0.06]",
  read_write: "bg-white/[0.08] text-white/70 ring-white/[0.10]",
  admin: "bg-white/[0.12] text-white ring-white/[0.14]"
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ring-1 ${toneClasses[role]}`}
    >
      {role.replace("_", " ")}
    </span>
  );
}
