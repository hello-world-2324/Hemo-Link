const tones = {
  default: "bg-slate-100 text-slate-700",
  success: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
  warning: "bg-amber-100 text-amber-900 ring-1 ring-amber-200",
  danger: "bg-rose-100 text-rose-800 ring-1 ring-rose-200",
  info: "bg-sky-100 text-sky-800 ring-1 ring-sky-200",
  group: "bg-gradient-to-r from-slate-100 to-rose-50 text-ink font-bold ring-1 ring-brand-glow",
};

export default function Badge({ children, tone = "default", className = "" }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
