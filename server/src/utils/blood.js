export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function unitStatus(expiresAt) {
  const now = Date.now();
  const exp = new Date(expiresAt).getTime();
  const days = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
  if (days <= 7) return { label: `Expires in ${days}d`, tone: "warning" };
  return { label: "Fresh", tone: "success" };
}

export function stockLevel(ml) {
  if (ml === 0) return "out";
  if (ml < 500) return "low";
  return "ok";
}
