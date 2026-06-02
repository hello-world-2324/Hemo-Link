import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "../../lib/api.js";
import { getErrorMessage } from "../../lib/apiError.js";
import { BLOOD_TYPES } from "../../lib/constants.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { canCreateRequests, canManageRequestStatus, isAdminReadOnlyData } from "../../lib/permissions.js";
import { useToast } from "../../context/ToastContext.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { FormField, FormActions } from "../../components/ui/FormField.jsx";

const statusTone = { pending: "warning", approved: "info", rejected: "danger", completed: "success" };

const emptyForm = { patientName: "", bloodType: "O+", quantityMl: 450, bloodBankId: "" };

export default function RequestsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [banks, setBanks] = useState([]);
  const [status, setStatus] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const canManage = canManageRequestStatus(user?.role);
  const canCreate = canCreateRequests(user?.role);
  const readOnlyNote = isAdminReadOnlyData(user?.role);

  const load = () => {
    const q = status === "all" ? "" : `?status=${status}`;
    api.get(`/requests${q}`).then(({ data }) => setRows(data.requests || [])).catch(() => toast.error("Failed to load requests"));
  };

  useEffect(() => {
    load();
    api.get("/blood-banks").then(({ data }) => setBanks(data.bloodBanks || [])).catch(() => {});
  }, [status]);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/requests", form);
      toast.success("Blood request submitted");
      setModalOpen(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function setRequestStatus(id, newStatus) {
    try {
      await api.patch(`/requests/${id}/status`, { status: newStatus });
      toast.success(`Request marked ${newStatus}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div>
      {readOnlyNote && (
        <p className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-800">
          View only — blood requests are created by Hospital Staff and processed by Blood Bank Staff.
        </p>
      )}
      <PageHeader
        title="Blood Requests"
        subtitle="Submit, review, and approve blood unit requests"
        action={
          canCreate ? (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> New Request
            </Button>
          ) : null
        }
      />

      <Card className="overflow-hidden border-brand-glow/50">
        <div className="border-b border-brand-muted bg-brand-muted/20 p-4">
          <select className="input-field max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Bank</th>
                <th className="px-4 py-3">Status</th>
                {canManage && <th className="px-4 py-3">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-muted">
              {rows.map((r) => (
                <tr key={r._id} className="hover:bg-brand-muted/20">
                  <td className="px-4 py-3 text-ink-muted">
                    {new Date(r.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{r.patientName}</td>
                  <td className="px-4 py-3"><Badge tone="group">{r.bloodType}</Badge></td>
                  <td className="px-4 py-3">{r.quantityMl} ml</td>
                  <td className="px-4 py-3">{r.bankName}</td>
                  <td className="px-4 py-3"><Badge tone={statusTone[r.status]}>{r.status}</Badge></td>
                  {canManage && (
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {["pending", "approved", "completed", "rejected"].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setRequestStatus(r._id, s)}
                            className={`rounded-lg px-2 py-1 text-xs font-bold capitalize transition ${
                              r.status === s ? "bg-brand-gradient text-white" : "bg-brand-muted text-ink-muted hover:text-brand"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={canManage ? 7 : 6} className="px-4 py-12 text-center text-ink-muted">
                    No requests yet. {canCreate && "Click New Request to submit one."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Blood Request" wide>
        <form onSubmit={submit} className="space-y-4">
          <FormField label="Patient name" required>
            <input className="input-field" value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} required />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Blood group" required>
              <select className="input-field" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                {BLOOD_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Quantity (ml)" required>
              <input type="number" min={50} step={50} className="input-field" value={form.quantityMl} onChange={(e) => setForm({ ...form, quantityMl: Number(e.target.value) })} required />
            </FormField>
          </div>
          <FormField label="Blood bank" required>
            <select
              className="input-field"
              value={form.bloodBankId}
              onChange={(e) => setForm({ ...form, bloodBankId: e.target.value })}
              required
            >
              <option value="">Select blood bank</option>
              {banks.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </FormField>
          <FormActions onCancel={() => setModalOpen(false)} submitLabel="Submit request" loading={loading} />
        </form>
      </Modal>
    </div>
  );
}
