"use client";

import { startTransition, useEffect, useState } from "react";

import { toast } from "sonner";

import { DataForm } from "@/components/DataForm";
import { DataTable } from "@/components/DataTable";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RoleBadge } from "@/components/RoleBadge";
import { useAuth } from "@/context/AuthContext";
import { APIError, apiRequest } from "@/lib/api";
import type { DataRecord, DataRecordPayload } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<DataRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<DataRecord | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    void loadRecords();
  }, [user]);

  async function loadRecords() {
    try {
      const data = await apiRequest<DataRecord[]>("/api/data/");
      setRecords(data);
    } catch (error) {
      const message =
        error instanceof APIError ? error.message : "Unable to load records";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(payload: DataRecordPayload) {
    setIsSaving(true);

    try {
      if (activeRecord) {
        const updated = await apiRequest<DataRecord>(
          `/api/data/${activeRecord.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload)
          }
        );
        setRecords((current) =>
          current.map((record) => (record.id === updated.id ? updated : record))
        );
        toast.success("Record updated");
      } else {
        const created = await apiRequest<DataRecord>("/api/data/", {
          method: "POST",
          body: JSON.stringify(payload)
        });
        setRecords((current) => [created, ...current]);
        toast.success("Record created");
      }

      setIsFormOpen(false);
      setActiveRecord(null);
    } catch (error) {
      const message =
        error instanceof APIError ? error.message : "Unable to save record";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleEdit(record: DataRecord) {
    setActiveRecord(record);
    setIsFormOpen(true);
  }

  function handleCreate() {
    setActiveRecord(null);
    setIsFormOpen(true);
  }

  function handleDelete(record: DataRecord) {
    const confirmed = window.confirm(`Delete "${record.title}"?`);
    if (!confirmed) {
      return;
    }

    startTransition(() => {
      void (async () => {
        try {
          await apiRequest(`/api/data/${record.id}`, { method: "DELETE" });
          setRecords((current) => current.filter((item) => item.id !== record.id));
          toast.success("Record deleted");
        } catch (error) {
          const message =
            error instanceof APIError ? error.message : "Unable to delete record";
          toast.error(message);
        }
      })();
    });
  }

  return (
    <ProtectedRoute minimumRole="read_only">
      <section className="space-y-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-xl border border-line/[0.06] bg-card p-8 shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-text-secondary">
              Dashboard
            </p>
            <h1 className="display-font mt-4 text-5xl text-ink">
              View your permissions.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-text-secondary">
              Read-only users can view, read & write users can make changes, and admins are able to modify other user's access.
            </p>
          </div>

          <div className="rounded-xl border border-line/[0.06] bg-elevated p-8 shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-text-secondary">
              Current session
            </p>
            <div className="mt-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-text-tertiary">Signed in as</p>
                <p className="mt-1 text-lg font-semibold text-ink">{user?.email}</p>
              </div>
              {user ? <RoleBadge role={user.role} /> : null}
            </div>
            {user?.role !== "read_only" ? (
              <button
                type="button"
                onClick={handleCreate}
                className="mt-8 rounded-lg bg-white/90 px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-white"
              >
                New record
              </button>
            ) : (
              <p className="mt-8 text-sm leading-7 text-text-tertiary">
                Your role is read-only. Editors and admins can create, edit, and
                delete records.
              </p>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-line/[0.06] bg-card p-10 text-center">
            <p className="text-sm uppercase tracking-[0.18em] text-text-secondary">
              Loading records...
            </p>
          </div>
        ) : (
          <DataTable
            records={records}
            role={user?.role ?? "read_only"}
            onDelete={handleDelete}
            onEdit={handleEdit}
            isBusy={isSaving}
          />
        )}

        <DataForm
          initialRecord={activeRecord}
          isOpen={isFormOpen}
          isSaving={isSaving}
          onClose={() => {
            setActiveRecord(null);
            setIsFormOpen(false);
          }}
          onSubmit={handleSubmit}
        />
      </section>
    </ProtectedRoute>
  );
}
