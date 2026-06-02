export default function Card({ children, className = "" }) {
  return <div className={`rounded-2xl border border-brand-glow/50 bg-card shadow-card ${className}`}>{children}</div>;
}
