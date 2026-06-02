import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { BLOOD_TYPES } from "../../lib/constants.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { canManageDonors, isAdminReadOnlyData } from "../../lib/permissions.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { FormField, FormActions } from "../../components/ui/FormField.jsx";

const empty = { name: "", age: 21, bloodType: "O+", contact: "", address: "" };

export default function DonorsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canEdit = canManageDonors(user?.role);
  const readOnlyNote = isAdminReadOnlyData(user?.role);
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const load = () => api.get(`/donors?q=${encodeURIComponent(q)}&group=${group}`).then(({ data }) => setRows(data.donors || []));

  useEffect(() => { load(); }, [q, group]);

  function openCreate() { setEditing(null); setForm(empty); setModalOpen(true); }
  function openEdit(d) { setEditing(d); setForm({ name: d.name, age: d.age, bloodType: d.bloodType, contact: d.contact, address: d.address }); setModalOpen(true); }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await api.put(`/donors/${editing._id}`, form); toast.success("Donor updated"); }
      else { await api.post("/donors", form); toast.success("Donor added"); }
      setModalOpen(false);
      load();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  async function remove(id) {
    if (!confirm("Delete this donor?")) return;
    try { await api.delete(`/donors/${id}`); toast.success("Removed"); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  }

  return (
    <div>
      {readOnlyNote && (
        <p className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-800">
          View only — donors are managed by Blood Bank Staff.
        </p>
      )}
      <PageHeader
        title="Donors"
        subtitle="Manage blood donor records"
        action={canEdit ? <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Donor</Button> : null}
      />
      <Card className="overflow-hidden border-brand-glow/50">
        <div className="flex flex-col gap-3 border-b border-brand-muted p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" />
            <input className="input-field pl-10" placeholder="Search by name or contact…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input-field sm:w-40" value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="all">All groups</option>
            {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <table className="min-w-full text-sm">
          <thead className="table-head"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Age</th><th className="px-4 py-3">Group</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Address</th>{canEdit && <th className="px-4 py-3">Actions</th>}</tr></thead>
          <tbody className="divide-y divide-brand-muted">
            {rows.map((d) => (
              <tr key={d._id} className="hover:bg-brand-muted/20">
                <td className="px-4 py-3 font-semibold">{d.name}</td>
                <td className="px-4 py-3">{d.age}</td>
                <td className="px-4 py-3"><Badge tone="group">{d.bloodType}</Badge></td>
                <td className="px-4 py-3">{d.contact}</td>
                <td className="px-4 py-3 text-ink-muted">{d.address}</td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => openEdit(d)} className="mr-2 text-brand"><Pencil className="h-4 w-4 inline" /></button>
                    <button type="button" onClick={() => remove(d._id)} className="text-red-600"><Trash2 className="h-4 w-4 inline" /></button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {canEdit && (
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Donor" : "Add Donor"} wide>
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Name" required><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Age" required><input type="number" min={18} className="input-field" value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) })} required /></FormField>
            <FormField label="Blood group" required>
              <select className="input-field" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Contact" required><input className="input-field" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required /></FormField>
          <FormField label="Address" required><input className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required /></FormField>
          <FormActions onCancel={() => setModalOpen(false)} loading={loading} />
        </form>
      </Modal>
      )}
    </div>
  );
}
