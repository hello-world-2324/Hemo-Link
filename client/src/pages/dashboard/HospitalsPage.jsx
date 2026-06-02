import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { canAddHospitals, canEditHospitals, canDeleteHospitals } from "../../lib/permissions.js";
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

export default function HospitalsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canAdd = canAddHospitals(user?.role);
  const canEdit = canEditHospitals(user?.role);
  const canDelete = canDeleteHospitals(user?.role);
  const isOwnHospital = user?.role === "hospital_staff";
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const load = () => api.get(`/hospitals?q=${encodeURIComponent(q)}`).then(({ data }) => setRows(data.hospitals || []));

  useEffect(() => { load(); }, [q]);

  function openCreate() { setEditing(null); setForm(empty); setModalOpen(true); }
  function openEdit(h) { setEditing(h); setForm({ name: h.name, location: h.location, contact: h.contact }); setModalOpen(true); }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await api.put(`/hospitals/${editing._id}`, form); toast.success("Hospital updated"); }
      else { await api.post("/hospitals", form); toast.success("Hospital added"); }
      setModalOpen(false);
      load();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  async function remove(id) {
    if (!confirm("Delete this hospital?")) return;
    try { await api.delete(`/hospitals/${id}`); toast.success("Removed"); load(); }
    catch (err) { toast.error(getErrorMessage(err)); }
  }

  return (
    <div>
      <PageHeader
        title="Hospitals"
        subtitle={
          user?.role === "admin"
            ? "Add, edit, and delete registered hospitals"
            : isOwnHospital
              ? "Your hospital profile"
              : "Registered hospitals"
        }
        action={canAdd ? <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Hospital</Button> : null}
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
            {rows.map((h) => (
              <tr key={h._id} className="hover:bg-brand-muted/20">
                <td className="px-4 py-3 font-semibold text-ink">{h.name}</td>
                <td className="px-4 py-3">{h.location}</td>
                <td className="px-4 py-3">{h.contact}</td>
                <td className="px-4 py-3 text-ink-muted">{formatRegistered(h.createdAt)}</td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => openEdit(h)} className="mr-2 text-brand hover:text-brand-dark"><Pencil className="h-4 w-4 inline" /></button>
                    {canDelete && <button type="button" onClick={() => remove(h._id)} className="text-red-600"><Trash2 className="h-4 w-4 inline" /></button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {canEdit && (
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Hospital" : "Add Hospital"}>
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
