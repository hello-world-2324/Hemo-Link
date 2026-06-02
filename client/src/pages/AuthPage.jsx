import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api from "../lib/api.js";
import { getErrorMessage } from "../lib/apiError.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { BrandMark, LockIcon, MailIcon, UserIcon } from "../components/Icons.jsx";

const roles = [
  { value: "hospital_staff", label: "Hospital Staff" },
  { value: "blood_bank_staff", label: "Blood Bank Staff" },
];

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="mb-2 text-sm font-semibold text-ink">{label}</div>
      {children}
    </label>
  );
}

function InputShell({ children }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-brand-glow bg-white px-3 py-2.5 shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
      {children}
    </div>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const { token, user, bootstrapping, loginWithToken } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState("signin");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("hospital_staff");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isHospital = role === "hospital_staff";
  const orgLabel = isHospital ? "Hospital name" : "Blood bank name";
  const emailLabel = isHospital ? "Hospital email" : "Blood bank email";
  const title = useMemo(() => (mode === "signin" ? "Sign in" : "Create account"), [mode]);

  if (!bootstrapping && token && user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signin") {
        const { data } = await api.post("/auth/login", { email, password });
        loginWithToken(data.token, data.user);
        toast.success("Welcome back!");
      } else {
        const { data } = await api.post("/auth/register", { organizationName, email, password, role });
        loginWithToken(data.token, data.user);
        toast.success("Account created successfully");
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-3">
          <BrandMark />
          <h1 className="bg-brand-gradient bg-clip-text text-3xl font-bold tracking-tight text-transparent">HemoLink</h1>
        </div>

        <div className="rounded-2xl border border-brand-glow/60 bg-card/95 p-8 shadow-glow backdrop-blur">
          <div className="mb-6 rounded-xl bg-gradient-to-r from-brand-muted to-amber-50 p-1">
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => { setMode("signin"); setError(""); }}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  mode === "signin" ? "bg-card text-brand shadow-segment" : "text-ink-muted hover:text-brand"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => { setMode("register"); setError(""); }}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  mode === "register" ? "bg-card text-brand shadow-segment" : "text-ink-muted hover:text-brand"
                }`}
              >
                Create account
              </button>
            </div>
          </div>

          <form className="space-y-4" onSubmit={onSubmit} autoComplete="off">
            {mode === "register" && (
              <>
                <Field label="Role">
                  <select className="input-field" value={role} onChange={(e) => setRole(e.target.value)}>
                    {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                  <p className="mt-2 text-xs text-ink-muted">First account becomes admin automatically.</p>
                </Field>
                <Field label={orgLabel}>
                  <InputShell>
                    <UserIcon />
                    <input
                      className="w-full bg-transparent text-sm text-ink outline-none"
                      placeholder={isHospital ? "Apple Hospital" : "Arpan blood bank"}
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      required
                    />
                  </InputShell>
                </Field>
              </>
            )}
            <Field label={mode === "register" ? emailLabel : "Email"}>
              <InputShell>
                <MailIcon />
                <input
                  className="w-full bg-transparent text-sm text-ink outline-none"
                  placeholder={isHospital ? "contact@hospital.org" : "contact@bloodbank.org"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  autoComplete="off"
                  required
                />
              </InputShell>
            </Field>
            <Field label="Password">
              <InputShell>
                <LockIcon />
                <input
                  className="w-full bg-transparent text-sm text-ink outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
              </InputShell>
            </Field>
            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-brand-gradient py-3 text-sm font-semibold text-white shadow-segment transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? "Please wait…" : title}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
