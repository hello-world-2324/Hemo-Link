import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { BLOOD_TYPES } from "../../lib/constants.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { canManageInventory, isInventoryReadOnly } from "../../lib/permissions.js";
import { useToast } from "../../context/ToastContext.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { FormField, FormActions } from "../../components/ui/FormField.jsx";

const empty = {
  bloodType: "O+",
  quantityMl: 450,
  bankName: "",
  donorName: "",
  collectedAt: new Date().toISOString().slice(0, 10),
  expiresAt: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
};

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function InventoryPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [summary, setSummary] = useState([]);
  const [units, setUnits] = useState([]);
  const [banks, setBanks] = useState([]);
  const [donors, setDonors] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const canEdit = canManageInventory(user?.role);
  const readOnlyNote = isInventoryReadOnly(user?.role);

  const load = () => {
    api.get("/inventory").then(({ data }) => {
      setSummary(data.summary || []);
      setUnits(data.units || []);
    });
  };

  useEffect(() => {
    load();
    api.get("/blood-banks").then(({ data }) => setBanks(data.bloodBanks || []));
    api.get("/donors").then(({ data }) => setDonors(data.donors || []));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/inventory", {
        ...form,
        collectedAt: new Date(form.collectedAt),
        expiresAt: new Date(form.expiresAt),
      });
      toast.success("Blood unit added to inventory");
      setModalOpen(false);
      setForm(empty);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    if (!confirm("Remove this unit from inventory?")) return;
    try {
      await api.delete(`/inventory/${id}`);
      toast.success("Unit removed");
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div>
      {readOnlyNote && (
        <p className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-800">
          {user?.role === "hospital_staff"
            ? "View only — network-wide blood availability across all registered banks."
            : "View only — inventory is managed by Blood Bank Staff."}
        </p>
      )}
      <PageHeader
        title="Blood Inventory"
        subtitle="Stock by group, near-expiry tracking, low-stock alerts"
        action={canEdit ? <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Add Unit</Button> : null}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {BLOOD_TYPES.map((type) => {
          const row = summary.find((s) => s.bloodType === type) || { ml: 0, level: "out" };
          const border =
            row.level === "out"
              ? "border-rose-300 bg-gradient-to-br from-rose-50 to-red-50"
              : row.level === "low"
                ? "border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50"
                : "border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50";
          return (
            <div key={type} className={`rounded-2xl border-2 p-4 text-center shadow-card ${border}`}>
              <p className="text-xs font-bold text-ink-muted">{type}</p>
              <p className="mt-1 text-xl font-bold text-ink">{row.ml} ml</p>
            </div>
          );
        })}
      </div>

      <Card className="overflow-hidden border-brand-glow/50">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Bank</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Collected</th>
                <th className="px-4 py-3">Expiry</th>
                <th className="px-4 py-3">Status</th>
                {canEdit && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-muted">
              {units.map((u) => (
                <tr key={u._id} className="hover:bg-brand-muted/20">
                  <td className="px-4 py-3 font-bold text-brand">{u.bloodType}</td>
                  <td className="px-4 py-3">{u.quantityMl} ml</td>
                  <td className="px-4 py-3">{u.bankName}</td>
                  <td className="px-4 py-3">{u.donorName}</td>
                  <td className="px-4 py-3 text-ink-muted">{formatDate(u.collectedAt)}</td>
                  <td className="px-4 py-3 text-ink-muted">{formatDate(u.expiresAt)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.status?.tone === "success" ? "success" : "warning"}>{u.status?.label}</Badge>
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => remove(u._id)} className="text-red-600 hover:text-red-800">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Blood Unit" wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Blood group" required>
              <select className="input-field" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Quantity (ml)" required>
              <input type="number" min={50} className="input-field" value={form.quantityMl} onChange={(e) => setForm({ ...form, quantityMl: Number(e.target.value) })} required />
            </FormField>
          </div>
          <FormField label="Blood bank" required>
            <input className="input-field" list="banks" value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} required />
            <datalist id="banks">{banks.map((b) => <option key={b._id} value={b.name} />)}</datalist>
          </FormField>
          <FormField label="Donor" required>
            <input className="input-field" list="donors" value={form.donorName} onChange={(e) => setForm({ ...form, donorName: e.target.value })} required />
            <datalist id="donors">{donors.map((d) => <option key={d._id} value={d.name} />)}</datalist>
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Collected" required>
              <input type="date" className="input-field" value={form.collectedAt} onChange={(e) => setForm({ ...form, collectedAt: e.target.value })} required />
            </FormField>
            <FormField label="Expires" required>
              <input type="date" className="input-field" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} required />
            </FormField>
          </div>
          <FormActions onCancel={() => setModalOpen(false)} submitLabel="Add unit" loading={loading} />
        </form>
      </Modal>
    </div>
  );
}
