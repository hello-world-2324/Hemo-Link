export default function StatCard({ label, value, icon: Icon, highlight = false }) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-card transition hover:shadow-glow ${
        highlight
          ? "border-transparent bg-card-highlight text-white shadow-glow"
          : "border-brand-glow/60 bg-card text-ink"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-sm font-semibold ${highlight ? "text-rose-100" : "text-ink-muted"}`}>{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              highlight ? "bg-white/25" : "bg-gradient-to-br from-brand-muted to-rose-100"
            }`}
          >
            <Icon className={`h-5 w-5 ${highlight ? "text-white" : "text-brand"}`} />
          </div>
        )}
      </div>
    </div>
  );
}
