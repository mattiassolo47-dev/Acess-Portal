import type { DataRecord, Role } from "@/lib/types";

export function DataTable({
  records,
  role,
  onDelete,
  onEdit,
  isBusy
}: {
  records: DataRecord[];
  role: Role;
  onDelete: (record: DataRecord) => void;
  onEdit: (record: DataRecord) => void;
  isBusy: boolean;
}) {
  const canEdit = role !== "read_only";

  return (
    <div className="overflow-hidden rounded-xl border border-line/[0.06] bg-card shadow-panel">
      <div className="border-b border-line/[0.06] px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-text-secondary">
          Shared records
        </p>
        <h2 className="display-font mt-2 text-2xl text-ink">All records</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line/[0.04] text-left">
          <thead className="bg-mist/40 text-xs uppercase tracking-[0.18em] text-text-tertiary">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Content</th>
              <th className="px-6 py-4">Updated</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/[0.04]">
            {records.length ? (
              records.map((record) => (
                <tr key={record.id} className="align-top transition-colors duration-150 hover:bg-white/[0.02]">
                  <td className="px-6 py-5 font-semibold text-ink">{record.title}</td>
                  <td className="px-6 py-5 text-sm leading-6 text-text-secondary">
                    {record.content}
                  </td>
                  <td className="px-6 py-5 text-sm text-text-tertiary">
                    {new Date(record.updated_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-5">
                    {canEdit ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(record)}
                          className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 transition hover:bg-white/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(record)}
                          disabled={isBusy}
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/50 transition hover:bg-white/[0.08] disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="text-sm text-text-tertiary">Read only</span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-text-tertiary">
                  No records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
