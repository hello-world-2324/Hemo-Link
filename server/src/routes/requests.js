import { Router } from "express";
import mongoose from "mongoose";
import { BloodRequest } from "../models/BloodRequest.js";
import { BloodUnit } from "../models/BloodUnit.js";
import { BloodBank } from "../models/BloodBank.js";
import { requireAuth } from "../middleware/auth.js";
import { requestFilter, inventoryFilter } from "../utils/scope.js";

const router = Router();

router.get("/", requireAuth(), async (req, res) => {
  const status = String(req.query.status || "").trim();
  const base = requestFilter(req.user, req.user.bloodBankName);
  const filter = status && status !== "all" ? { ...base, status } : base;
  const rows = await BloodRequest.find(filter).sort({ createdAt: -1 }).populate("createdBy", "fullName email").lean();
  res.json({ requests: rows });
});

router.post("/", requireAuth(["hospital_staff"]), async (req, res) => {
  const { patientName, bloodType, quantityMl, bloodBankId, bankName } = req.body || {};
  if (!patientName || !bloodType) return res.status(400).json({ message: "Required fields missing." });
  if (!req.user.hospitalId) return res.status(400).json({ message: "Your account is not linked to a hospital." });

  let bank = null;
  if (bloodBankId && mongoose.isValidObjectId(bloodBankId)) {
    bank = await BloodBank.findById(bloodBankId).lean();
  } else if (bankName) {
    bank = await BloodBank.findOne({ name: String(bankName).trim() }).lean();
  }
  if (!bank) return res.status(400).json({ message: "Select a valid blood bank." });

  const doc = await BloodRequest.create({
    patientName,
    bloodType,
    quantityMl: Number(quantityMl) || 450,
    bankName: bank.name,
    bloodBankId: bank._id,
    hospitalId: req.user.hospitalId,
    createdBy: req.user._id,
  });
  res.status(201).json({ request: doc });
});

router.patch("/:id/status", requireAuth(["blood_bank_staff"]), async (req, res) => {
  const { status } = req.body || {};
  const allowed = ["pending", "approved", "rejected", "completed"];
  if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status." });

  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid id." });

  const filter = requestFilter(req.user, req.user.bloodBankName);
  const current = await BloodRequest.findOne({ _id: req.params.id, ...filter });
  if (!current) return res.status(404).json({ message: "Request not found for your blood bank." });

  if (status === "completed" && current.status !== "completed") {
    const unitFilter = {
      bloodType: current.bloodType,
      ...inventoryFilter(req.user, req.user.bloodBankName),
    };
    const units = await BloodUnit.find(unitFilter).sort({ expiresAt: 1 });
    let remaining = current.quantityMl;
    for (const u of units) {
      if (remaining <= 0) break;
      if (u.quantityMl <= remaining) {
        remaining -= u.quantityMl;
        await BloodUnit.findByIdAndDelete(u._id);
      } else {
        await BloodUnit.findByIdAndUpdate(u._id, { $inc: { quantityMl: -remaining } });
        remaining = 0;
      }
    }
    if (remaining > 0) {
      return res.status(409).json({ message: `Not enough ${current.bloodType} stock at your bank (${current.quantityMl} ml needed).` });
    }
  }

  current.status = status;
  await current.save();
  res.json({ request: current });
});

export default router;
