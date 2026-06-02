const variants = {
  primary: "bg-brand-gradient text-white shadow-segment hover:opacity-95",
  outline: "border border-brand-glow bg-white text-ink hover:bg-brand-muted",
  ghost: "text-ink-muted hover:bg-brand-muted hover:text-ink",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export default function Button({ children, variant = "primary", className = "", type = "button", ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
