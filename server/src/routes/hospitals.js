import { Router } from "express";
import { Hospital } from "../models/Hospital.js";
import { requireAuth } from "../middleware/auth.js";
import { hospitalFilter, isAdmin } from "../utils/scope.js";

const router = Router();

router.get("/", requireAuth(), async (req, res) => {
  const q = String(req.query.q || "").trim();
  const base = hospitalFilter(req.user);
  const filter = q ? { ...base, name: { $regex: q, $options: "i" } } : base;
  const rows = await Hospital.find(filter).sort({ name: 1 }).lean();
  res.json({ hospitals: rows });
});

router.post("/", requireAuth(["admin"]), async (req, res) => {
  const { name, location, contact } = req.body || {};
  if (!name || !location || !contact) return res.status(400).json({ message: "All fields required." });
  const doc = await Hospital.create({ name, location, contact });
  res.status(201).json({ hospital: doc });
});

router.put("/:id", requireAuth(["admin", "hospital_staff"]), async (req, res) => {
  const filter = hospitalFilter(req.user);
  const doc = await Hospital.findOneAndUpdate({ _id: req.params.id, ...filter }, req.body, { new: true });
  if (!doc) return res.status(404).json({ message: "Not found or not your hospital." });
  res.json({ hospital: doc });
});

router.delete("/:id", requireAuth(["admin"]), async (req, res) => {
  await Hospital.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
