import { Router } from "express";
import { BloodUnit } from "../models/BloodUnit.js";
import { BLOOD_TYPES, stockLevel, unitStatus } from "../utils/blood.js";
import { requireAuth } from "../middleware/auth.js";
import { inventoryFilter } from "../utils/scope.js";

const router = Router();

router.get("/", requireAuth(), async (req, res) => {
  const filter = inventoryFilter(req.user, req.user.bloodBankName);
  const units = await BloodUnit.find(filter).sort({ expiresAt: 1 }).lean();
  const summary = BLOOD_TYPES.map((bloodType) => {
    const ml = units.filter((u) => u.bloodType === bloodType).reduce((s, u) => s + u.quantityMl, 0);
    return { bloodType, ml, level: stockLevel(ml) };
  });
  const rows = units.map((u) => ({ ...u, status: unitStatus(u.expiresAt) }));
  res.json({ summary, units: rows });
});

router.post("/", requireAuth(["blood_bank_staff"]), async (req, res) => {
  const { bloodType, quantityMl, donorName, collectedAt, expiresAt } = req.body || {};
  if (!bloodType || !donorName) return res.status(400).json({ message: "Required fields missing." });
  if (!req.user.bloodBankId) return res.status(400).json({ message: "Your account is not linked to a blood bank." });

  const doc = await BloodUnit.create({
    bloodType,
    quantityMl: quantityMl || 450,
    bankName: req.user.bloodBankName,
    bloodBankId: req.user.bloodBankId,
    donorName,
    collectedAt: collectedAt || new Date(),
    expiresAt: expiresAt || new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
  });
  res.status(201).json({ unit: doc });
});

router.delete("/:id", requireAuth(["blood_bank_staff"]), async (req, res) => {
  const filter = inventoryFilter(req.user, req.user.bloodBankName);
  const doc = await BloodUnit.findOneAndDelete({ _id: req.params.id, ...filter });
  if (!doc) return res.status(404).json({ message: "Not found." });
  res.json({ ok: true });
});

export default router;
