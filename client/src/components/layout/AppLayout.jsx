import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-full">
      <div className="hidden md:flex md:h-screen md:sticky md:top-0">
        <Sidebar user={user} onLogout={logout} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" className="absolute inset-0 bg-ink/50" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-64 shadow-glow">
            <Sidebar user={user} onLogout={logout} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-brand-glow/60 bg-card/80 px-4 py-3 backdrop-blur md:hidden">
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-ink hover:bg-brand-muted">
            <Menu className="h-6 w-6" />
          </button>
          <span className="font-bold text-brand">HemoLink</span>
          <button type="button" onClick={logout} className="text-sm font-semibold text-ink-muted">
            Out
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
