import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";
import { BrandMark } from "../Icons.jsx";
import { getNavForRole, ROLE_LABELS } from "../../config/navigation.js";

function navClass({ isActive }) {
  return [
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
    isActive
      ? "bg-brand-gradient text-white shadow-segment"
      : "text-ink-muted hover:bg-brand-muted hover:text-brand-dark",
  ].join(" ");
}

export default function Sidebar({ user, onLogout, onNavigate }) {
  const items = getNavForRole(user?.role);

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-brand-glow/80 bg-card/95 backdrop-blur-sm">
      <div className="flex items-center gap-3 border-b border-brand-muted bg-gradient-to-r from-brand-muted to-amber-50/60 px-5 py-5">
        <BrandMark size="sm" />
        <span className="bg-brand-gradient bg-clip-text text-lg font-bold text-transparent">HemoLink</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={navClass} onClick={onNavigate}>
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-brand-muted bg-brand-muted/30 p-4">
        <p className="truncate text-sm font-semibold text-ink">{user?.email}</p>
        <p className="text-xs font-medium text-brand">{ROLE_LABELS[user?.role]}</p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-glow bg-white px-3 py-2.5 text-sm font-semibold text-ink-muted shadow-sm transition hover:border-brand hover:text-brand"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
