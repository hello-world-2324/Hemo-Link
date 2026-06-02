import { Router } from "express";
import { BloodBank } from "../models/BloodBank.js";
import { BloodUnit } from "../models/BloodUnit.js";
import { BloodRequest } from "../models/BloodRequest.js";
import { requireAuth } from "../middleware/auth.js";
import { bloodBankFilter } from "../utils/scope.js";

const router = Router();

router.get("/", requireAuth(), async (req, res) => {
  const q = String(req.query.q || "").trim();
  // Hospital staff need the full bank list when submitting blood requests.
  const base = req.user.role === "hospital_staff" ? {} : bloodBankFilter(req.user);
  const filter = q ? { ...base, name: { $regex: q, $options: "i" } } : base;
  const rows = await BloodBank.find(filter).sort({ name: 1 }).lean();
  res.json({ bloodBanks: rows });
});

router.post("/", requireAuth(["admin"]), async (req, res) => {
  const { name, location, contact } = req.body || {};
  if (!name || !location || !contact) return res.status(400).json({ message: "All fields required." });
  const doc = await BloodBank.create({ name, location, contact });
  res.status(201).json({ bloodBank: doc });
});

router.put("/:id", requireAuth(["admin", "blood_bank_staff"]), async (req, res) => {
  const filter = bloodBankFilter(req.user);
  const prev = await BloodBank.findOne({ _id: req.params.id, ...filter });
  if (!prev) return res.status(404).json({ message: "Not found or not your blood bank." });

  const doc = await BloodBank.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (doc && req.body?.name && prev.name !== doc.name) {
    await BloodUnit.updateMany({ bloodBankId: doc._id }, { bankName: doc.name });
    await BloodRequest.updateMany({ bloodBankId: doc._id }, { bankName: doc.name });
  }
  res.json({ bloodBank: doc });
});

router.delete("/:id", requireAuth(["admin"]), async (req, res) => {
  await BloodBank.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
