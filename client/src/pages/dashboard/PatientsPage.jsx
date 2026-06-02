import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { BLOOD_TYPES } from "../../lib/constants.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { canManagePatients, isAdminReadOnlyData } from "../../lib/permissions.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { FormField, FormActions } from "../../components/ui/FormField.jsx";

const empty = { name: "", bloodType: "O+", hospital: "", condition: "" };

export default function PatientsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canEdit = canManagePatients(user?.role);
  const readOnlyNote = isAdminReadOnlyData(user?.role);
  const [rows, setRows] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [q, setQ] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const load = () => {
    api.get(`/patients?q=${encodeURIComponent(q)}`).then(({ data }) => setRows(data.patients || []));
    api.get("/hospitals").then(({ data }) => setHospitals(data.hospitals || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [q]);

  const orgName = user?.organizationName || user?.fullName;

  function openCreate() {
    setEditing(null);
    setForm({ ...empty, hospital: user?.role === "hospital_staff" ? orgName : "" });
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({ name: p.name, bloodType: p.bloodType, hospital: p.hospital, condition: p.condition });
    setModalOpen(true);
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/patients/${editing._id}`, form);
        toast.success("Patient updated");
      } else {
        const payload = user?.role === "hospital_staff" ? { name: form.name, bloodType: form.bloodType, condition: form.condition } : form;
        await api.post("/patients", payload);
        toast.success("Patient added");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this patient?")) return;
    try {
      await api.delete(`/patients/${id}`);
      toast.success("Patient removed");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div>
      {readOnlyNote && (
        <p className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-800">
          View only — patients are managed by Hospital Staff.
        </p>
      )}
      <PageHeader
        title="Patients"
        subtitle="Patients requiring blood transfusions"
        action={canEdit ? <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Patient</Button> : null}
      />
      <Card className="overflow-hidden border-brand-glow/50">
        <div className="border-b border-brand-muted p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" />
            <input className="input-field pl-10" placeholder="Search by name…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <table className="min-w-full text-left text-sm">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Group</th>
              <th className="px-4 py-3">Hospital</th>
              <th className="px-4 py-3">Condition</th>
              {canEdit && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-muted">
            {rows.map((p) => (
              <tr key={p._id} className="hover:bg-brand-muted/20">
                <td className="px-4 py-3 font-semibold text-ink">{p.name}</td>
                <td className="px-4 py-3"><Badge tone="group">{p.bloodType}</Badge></td>
                <td className="px-4 py-3">{p.hospital}</td>
                <td className="px-4 py-3">{p.condition}</td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-brand hover:bg-brand-muted"><Pencil className="h-4 w-4" /></button>
                      <button type="button" onClick={() => remove(p._id)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {canEdit && (
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Patient" : "Add Patient"}>
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Name" required><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <FormField label="Blood group" required>
            <select className="input-field" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
              {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          {user?.role !== "hospital_staff" ? (
            <FormField label="Hospital" required>
              <input className="input-field" list="hospitals-list" value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} required />
              <datalist id="hospitals-list">{hospitals.map((h) => <option key={h._id} value={h.name} />)}</datalist>
            </FormField>
          ) : (
            <FormField label="Hospital">
              <input className="input-field bg-stone-50" value={orgName} readOnly disabled />
            </FormField>
          )}
          <FormField label="Condition" required><input className="input-field" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} required /></FormField>
          <FormActions onCancel={() => setModalOpen(false)} submitLabel={editing ? "Update" : "Add"} loading={loading} />
        </form>
      </Modal>
      )}
    </div>
  );
}
