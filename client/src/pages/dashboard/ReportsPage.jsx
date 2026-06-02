import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import api from "../../lib/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Card from "../../components/ui/Card.jsx";

const COLORS = ["#3B82F6", "#C53030", "#F59E0B", "#10B981"];

export default function ReportsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const isHospital = user?.role === "hospital_staff";

  useEffect(() => {
    api.get("/reports/analytics").then(({ data: res }) => setData(res));
  }, []);

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle={
          isHospital
            ? "Your hospital patients and requests, plus network blood availability"
            : "Trends across stock, donors, and requests (last 30 days)"
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-4 font-semibold">Available Stock by Blood Group</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.stockByGroup || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="type" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="ml" fill="#E11D48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 font-semibold">{isHospital ? "Patients by Blood Group" : "Donors by Blood Group"}</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.donorsByGroup || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="type" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#F43F5E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 font-semibold">Requests Over Time (30d)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.requestsOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} hide />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#E11D48" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 font-semibold">Request Status Breakdown</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.statusBreakdown || []} dataKey="count" nameKey="status" innerRadius={45} outerRadius={75}>
                  {(data?.statusBreakdown || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 flex flex-wrap gap-3 text-xs text-stone-600">
            {(data?.statusBreakdown || []).map((s, i) => (
              <li key={s.status} className="flex items-center gap-1">
                <span className="h-2 w-4 rounded" style={{ background: COLORS[i % COLORS.length] }} />
                {s.status} ({s.count})
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
