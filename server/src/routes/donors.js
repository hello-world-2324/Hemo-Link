import { Router } from "express";
import { Donor } from "../models/Donor.js";
import { requireAuth } from "../middleware/auth.js";
import { donorFilter } from "../utils/scope.js";

const router = Router();

router.get("/", requireAuth(), async (req, res) => {
  const q = String(req.query.q || "").trim();
  const group = String(req.query.group || "").trim();
  const base = donorFilter(req.user);
  const filter = { ...base };
  if (q) filter.$or = [{ name: { $regex: q, $options: "i" } }, { contact: { $regex: q, $options: "i" } }];
  if (group && group !== "all") filter.bloodType = group;
  const rows = await Donor.find(filter).sort({ name: 1 }).lean();
  res.json({ donors: rows });
});

router.post("/", requireAuth(["blood_bank_staff"]), async (req, res) => {
  const { name, age, bloodType, contact, address } = req.body || {};
  if (!name || !age || !bloodType || !contact || !address) return res.status(400).json({ message: "All fields required." });
  const doc = await Donor.create({ name, age, bloodType, contact, address, createdBy: req.user._id });
  res.status(201).json({ donor: doc });
});

router.put("/:id", requireAuth(["blood_bank_staff"]), async (req, res) => {
  const filter = donorFilter(req.user);
  const doc = await Donor.findOneAndUpdate({ _id: req.params.id, ...filter }, req.body, { new: true });
  if (!doc) return res.status(404).json({ message: "Not found or not your donor record." });
  res.json({ donor: doc });
});

router.delete("/:id", requireAuth(["blood_bank_staff"]), async (req, res) => {
  const filter = donorFilter(req.user);
  const doc = await Donor.findOneAndDelete({ _id: req.params.id, ...filter });
  if (!doc) return res.status(404).json({ message: "Not found." });
  res.json({ ok: true });
});

export default router;
