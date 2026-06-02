import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { useToast } from "../../context/ToastContext.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { ROLE_LABELS } from "../../config/navigation.js";

export default function UsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");

  const load = () =>
    api
      .get(`/users?q=${encodeURIComponent(q)}`)
      .then(({ data }) => setUsers(data.users || []))
      .catch(() => toast.error("Failed to load users"));

  useEffect(() => {
    load();
  }, [q]);

  return (
    <div>
      <PageHeader title="User Roles" subtitle="Assign roles to registered users (Admin only)" />
      <p className="mb-4 text-xs text-ink-muted">Note: assigning a role replaces any existing roles for that user.</p>
      <Card className="overflow-hidden border-brand-glow/50">
        <div className="border-b border-brand-muted p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" />
            <input
              className="input-field pl-10"
              placeholder="Search by name, email, or role…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        <table className="min-w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Current Role</th>
              <th className="px-4 py-3">Change To</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-muted">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-brand-muted/20">
                <td className="px-4 py-3 font-semibold text-ink">{u.fullName}</td>
                <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                <td className="px-4 py-3"><Badge tone="info">{ROLE_LABELS[u.role]}</Badge></td>
                <td className="px-4 py-3">
                  <select
                    className="input-field max-w-xs"
                    defaultValue=""
                    onChange={async (e) => {
                      if (!e.target.value) return;
                      try {
                        await api.patch(`/users/${u._id}/role`, { role: e.target.value });
                        toast.success(`Role updated for ${u.fullName}`);
                        load();
                      } catch (err) {
                        toast.error(getErrorMessage(err));
                      }
                      e.target.value = "";
                    }}
                  >
                    <option value="">Choose…</option>
                    <option value="admin">Administrator</option>
                    <option value="hospital_staff">Hospital Staff</option>
                    <option value="blood_bank_staff">Blood Bank Staff</option>
                  </select>
                </td>
              </tr>
            ))}
            {!users.length && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-ink-muted">
                  {q ? "No users match your search." : "No users found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      <Button variant="outline" className="mt-4" onClick={load}>Refresh</Button>
    </div>
  );
}
