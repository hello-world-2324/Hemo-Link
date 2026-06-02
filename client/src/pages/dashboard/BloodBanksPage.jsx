import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { canAddBloodBanks, canEditBloodBanks, canDeleteBloodBanks } from "../../lib/permissions.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { FormField, FormActions } from "../../components/ui/FormField.jsx";

const empty = { name: "", location: "", contact: "" };

function formatRegistered(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function BloodBanksPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const canAdd = canAddBloodBanks(user?.role);
  const canEdit = canEditBloodBanks(user?.role);
  const canDelete = canDeleteBloodBanks(user?.role);
  const isOwnBank = user?.role === "blood_bank_staff";

  const load = () => api.get(`/blood-banks?q=${encodeURIComponent(q)}`).then(({ data }) => setRows(data.bloodBanks || []));

  useEffect(() => { load(); }, [q]);

  function openCreate() { setEditing(null); setForm(empty); setModalOpen(true); }
  function openEdit(b) { setEditing(b); setForm({ name: b.name, location: b.location, contact: b.contact }); setModalOpen(true); }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await api.put(`/blood-banks/${editing._id}`, form); toast.success("Blood bank updated"); }
      else { await api.post("/blood-banks", form); toast.success("Blood bank added"); }
      setModalOpen(false);
      load();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  async function remove(id) {
    if (!confirm("Delete this blood bank?")) return;
    try { await api.delete(`/blood-banks/${id}`); toast.success("Removed"); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  }

  return (
    <div>
      <PageHeader
        title="Blood Banks"
        subtitle={
          user?.role === "admin"
            ? "Add, edit, and delete registered blood banks"
            : isOwnBank
              ? "Your blood bank profile"
              : "Registered blood banks"
        }
        action={canAdd ? <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Bank</Button> : null}
      />
      <Card className="overflow-hidden border-brand-glow/50">
        <div className="border-b border-brand-muted p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" />
            <input className="input-field pl-10" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <table className="min-w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Registered</th>
              {canEdit && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-muted">
            {rows.map((b) => (
              <tr key={b._id} className="hover:bg-brand-muted/20">
                <td className="px-4 py-3 font-semibold text-ink">{b.name}</td>
                <td className="px-4 py-3">{b.location}</td>
                <td className="px-4 py-3">{b.contact}</td>
                <td className="px-4 py-3 text-ink-muted">{formatRegistered(b.createdAt)}</td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => openEdit(b)} className="mr-2 text-brand"><Pencil className="h-4 w-4 inline" /></button>
                    {canDelete && <button type="button" onClick={() => remove(b._id)} className="text-red-600"><Trash2 className="h-4 w-4 inline" /></button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {canEdit && (
        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Blood Bank" : "Add Blood Bank"}>
          <form onSubmit={submit} className="space-y-4">
            <FormField label="Name" required><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
            <FormField label="Location" required><input className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></FormField>
            <FormField label="Contact" required><input className="input-field" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required /></FormField>
            <FormActions onCancel={() => setModalOpen(false)} loading={loading} />
          </form>
        </Modal>
      )}
    </div>
  );
}
