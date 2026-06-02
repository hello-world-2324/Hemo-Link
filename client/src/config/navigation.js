import {
  LayoutDashboard,
  Droplet,
  ClipboardList,
  Building2,
  HeartPulse,
  BarChart3,
  Users,
  Building,
  Shield,
} from "lucide-react";

export const ROLE_LABELS = {
  admin: "Administrator",
  hospital_staff: "Hospital Staff",
  blood_bank_staff: "Blood Bank Staff",
};

const hospitalNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/inventory", label: "Blood Inventory", icon: Droplet },
  { to: "/dashboard/requests", label: "Requests", icon: ClipboardList },
  { to: "/dashboard/hospitals", label: "Hospitals", icon: Building2 },
  { to: "/dashboard/patients", label: "Patients", icon: HeartPulse },
  { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
];

const bloodBankNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/inventory", label: "Blood Inventory", icon: Droplet },
  { to: "/dashboard/requests", label: "Requests", icon: ClipboardList },
  { to: "/dashboard/donors", label: "Donors", icon: Users },
  { to: "/dashboard/blood-banks", label: "Blood Banks", icon: Building },
  { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
];

const adminNav = [
  ...bloodBankNav.slice(0, 5),
  { to: "/dashboard/hospitals", label: "Hospitals", icon: Building2 },
  { to: "/dashboard/patients", label: "Patients", icon: HeartPulse },
  { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { to: "/dashboard/users", label: "User Roles", icon: Shield },
];

export function getNavForRole(role) {
  if (role === "admin") return adminNav;
  if (role === "blood_bank_staff") return bloodBankNav;
  return hospitalNav;
}
