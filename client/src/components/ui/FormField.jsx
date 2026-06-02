export function FormField({ label, children, required }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
    </label>
  );
}

export function FormActions({ onCancel, submitLabel = "Save", loading }) {
  return (
    <div className="mt-6 flex justify-end gap-3 border-t border-brand-muted pt-4">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-xl border border-brand-glow px-4 py-2.5 text-sm font-semibold text-ink-muted hover:bg-brand-muted"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-segment transition hover:opacity-95 disabled:opacity-60"
      >
        {loading ? "Saving…" : submitLabel}
      </button>
    </div>
  );
}
