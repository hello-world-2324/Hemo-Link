import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Building, Droplet, ClipboardList, AlertTriangle, Hospital } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import api from "../../lib/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { ROLE_LABELS } from "../../config/navigation.js";
import StatCard from "../../components/ui/StatCard.jsx";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";

const CHART_COLORS = ["#3B82F6", "#C53030", "#F59E0B", "#10B981"];

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function HomeDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard/overview").then(({ data: res }) => setData(res)).catch(() => {});
  }, []);

  const displayName = user?.organizationName || user?.fullName || user?.email?.split("@")[0];
  const stockChart = data?.stockByType
    ? Object.entries(data.stockByType).map(([type, ml]) => ({ type, ml }))
    : [];
  const statusChart = data?.statusCounts
    ? Object.entries(data.statusCounts)
        .filter(([, v]) => v > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  const isHospital = user?.role === "hospital_staff";
  const isBloodBank = user?.role === "blood_bank_staff";

  const statCards = [
    isHospital
      ? { label: "Patients", value: data?.stats?.patients ?? "—", icon: Users }
      : { label: "Total Donors", value: data?.stats?.totalDonors ?? "—", icon: Users },
    isBloodBank
      ? { label: "Hospitals", value: data?.stats?.hospitals ?? "—", icon: Hospital }
      : { label: "Blood Banks", value: data?.stats?.bloodBanks ?? "—", icon: Building },
    {
      label: "Available Stock",
      value: data ? `${data.stats.availableStockMl.toLocaleString()} ml` : "—",
      icon: Droplet,
      highlight: true,
    },
    { label: "Pending Requests", value: data?.stats?.pendingRequests ?? "—", icon: ClipboardList },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900">Welcome, {displayName}</h1>
        <p className="mt-1 text-sm text-stone-500">Signed in as {ROLE_LABELS[user?.role]}</p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} highlight={s.highlight} />
        ))}
      </div>

      {data && (data.outOfStock?.length > 0 || data.lowStock?.length > 0) && (
        <Card className="mb-6 border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 p-4">
          <div className="mb-3 flex items-center gap-2 font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4" />
            Stock Alerts
          </div>
          <div className="flex flex-wrap gap-2">
            {data.outOfStock.map((t) => (
              <Badge key={t} tone="danger">
                {t} — Out
              </Badge>
            ))}
            {data.lowStock.map(({ type, ml }) => (
              <Badge key={type} tone="warning">
                {type} — Low ({ml} ml)
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-4 font-semibold text-stone-900">Blood Availability by Group</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="ml" fill="#E11D48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 font-semibold text-stone-900">Requests by Status</h3>
          <div className="h-64">
            {statusChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusChart} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                    {statusChart.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-stone-400">No requests yet</p>
            )}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-stone-900">Recent Activity</h3>
          <Link to="/dashboard/requests" className="text-sm font-semibold text-brand hover:text-brand-dark">
            View all →
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {(data?.recentActivity || []).map((item, i) => (
            <li key={i} className="flex items-center justify-between py-3 text-sm">
              <div className="flex items-center gap-3">
                <Badge tone="group">{item.bloodType}</Badge>
                <span className="font-medium text-stone-800">{item.quantityMl} ml</span>
                {item.label && <span className="text-stone-500">{formatDate(item.date)}</span>}
              </div>
              <Badge tone={item.status === "completed" || item.status === "Fresh" ? "success" : "warning"}>
                {item.status}
              </Badge>
            </li>
          ))}
          {!data?.recentActivity?.length && (
            <li className="py-8 text-center text-sm text-stone-400">No recent activity</li>
          )}
        </ul>
      </Card>
    </div>
  );
}
