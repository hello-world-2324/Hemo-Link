import { Router } from "express";
import { Patient } from "../models/Patient.js";
import { requireAuth } from "../middleware/auth.js";
import { patientFilter } from "../utils/scope.js";

const router = Router();

router.get("/", requireAuth(), async (req, res) => {
  const q = String(req.query.q || "").trim();
  const base = patientFilter(req.user, req.user.hospitalName);
  const filter = q ? { ...base, name: { $regex: q, $options: "i" } } : base;
  const rows = await Patient.find(filter).sort({ name: 1 }).lean();
  res.json({ patients: rows });
});

router.post("/", requireAuth(["hospital_staff"]), async (req, res) => {
  const { name, bloodType, condition } = req.body || {};
  if (!name || !bloodType || !condition) return res.status(400).json({ message: "All fields required." });
  if (!req.user.hospitalId) return res.status(400).json({ message: "Your account is not linked to a hospital." });

  const doc = await Patient.create({
    name,
    bloodType,
    hospital: req.user.hospitalName || req.user.fullName,
    hospitalId: req.user.hospitalId,
    condition,
  });
  res.status(201).json({ patient: doc });
});

router.put("/:id", requireAuth(["hospital_staff"]), async (req, res) => {
  const filter = patientFilter(req.user, req.user.hospitalName);
  const body = { ...req.body };
  delete body.hospital;
  delete body.hospitalId;
  const doc = await Patient.findOneAndUpdate({ _id: req.params.id, ...filter }, body, { new: true });
  if (!doc) return res.status(404).json({ message: "Not found." });
  res.json({ patient: doc });
});

router.delete("/:id", requireAuth(["hospital_staff"]), async (req, res) => {
  const filter = patientFilter(req.user, req.user.hospitalName);
  const doc = await Patient.findOneAndDelete({ _id: req.params.id, ...filter });
  if (!doc) return res.status(404).json({ message: "Not found." });
  res.json({ ok: true });
});

export default router;
