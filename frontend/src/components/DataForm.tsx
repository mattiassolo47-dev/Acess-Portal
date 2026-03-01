"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { DataRecord, DataRecordPayload } from "@/lib/types";

export function DataForm({
  initialRecord,
  isOpen,
  isSaving,
  onClose,
  onSubmit
}: {
  initialRecord: DataRecord | null;
  isOpen: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: DataRecordPayload) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setTitle(initialRecord?.title ?? "");
    setContent(initialRecord?.content ?? "");
  }, [initialRecord, isOpen]);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ title, content });
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-xl border border-line/[0.06] bg-sand p-8 shadow-panel">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-text-secondary">
              {initialRecord ? "Edit record" : "Create record"}
            </p>
            <h2 className="display-font mt-2 text-3xl text-ink">
              {initialRecord ? "Update this record" : "Add a new record"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line/10 px-4 py-2 text-sm text-text-secondary transition hover:bg-white/[0.04] hover:text-ink"
          >
            Close
          </button>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-text-secondary">Title</span>
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-lg border border-line/10 bg-mist px-4 py-3 text-ink outline-none transition focus:border-white/20 focus:bg-[#131319] focus:ring-1 focus:ring-white/10"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-text-secondary">Content</span>
            <textarea
              required
              rows={6}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="w-full rounded-lg border border-line/10 bg-mist px-4 py-3 text-ink outline-none transition focus:border-white/20 focus:bg-[#131319] focus:ring-1 focus:ring-white/10"
            />
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-line/10 px-5 py-3 text-sm font-semibold text-text-secondary transition hover:bg-white/[0.04] hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-white/90 px-5 py-3 text-sm font-semibold text-black transition hover:bg-white disabled:opacity-50"
            >
              {isSaving ? "Saving..." : initialRecord ? "Save changes" : "Create record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
