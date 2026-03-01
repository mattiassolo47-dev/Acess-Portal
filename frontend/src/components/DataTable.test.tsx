import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DataTable } from "@/components/DataTable";
import type { DataRecord } from "@/lib/types";

const records: DataRecord[] = [
  {
    id: "record-1",
    title: "Quarterly review",
    content: "Review the editor workflow and approval path.",
    created_by: "user-1",
    created_at: "2026-02-28T10:00:00Z",
    updated_at: "2026-02-28T10:00:00Z"
  }
];

describe("DataTable", () => {
  it("renders read-only controls for read_only users", () => {
    render(
      <DataTable
        records={records}
        role="read_only"
        onDelete={vi.fn()}
        onEdit={vi.fn()}
        isBusy={false}
      />
    );

    expect(screen.queryByRole("button", { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
    expect(screen.getByText(/read only/i)).toBeInTheDocument();
  });

  it("renders edit and delete controls for read_write users", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <DataTable
        records={records}
        role="read_write"
        onDelete={onDelete}
        onEdit={onEdit}
        isBusy={false}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));
    await user.click(screen.getByRole("button", { name: /delete/i }));

    expect(onEdit).toHaveBeenCalledWith(records[0]);
    expect(onDelete).toHaveBeenCalledWith(records[0]);
  });
});
