import { Router } from "express";
import { Donor } from "../models/Donor.js";
import { Patient } from "../models/Patient.js";
import { Hospital } from "../models/Hospital.js";
import { BloodBank } from "../models/BloodBank.js";
import { BloodUnit } from "../models/BloodUnit.js";
import { BloodRequest } from "../models/BloodRequest.js";
import { BLOOD_TYPES, stockLevel, unitStatus } from "../utils/blood.js";
import { requireAuth } from "../middleware/auth.js";
import {
  donorFilter,
  requestFilter,
  inventoryFilter,
  patientFilter,
  hospitalFilter,
} from "../utils/scope.js";

const router = Router();

router.get("/overview", requireAuth(), async (req, res) => {
  try {
    const { user } = req;
    const invFilter = inventoryFilter(user, user.bloodBankName);
    const reqFilter = requestFilter(user, user.bloodBankName);
    const donorF = donorFilter(user);
    const patientF = patientFilter(user, user.hospitalName);

    const [units, requests, allRequests] = await Promise.all([
      BloodUnit.find(invFilter).lean(),
      BloodRequest.find(reqFilter).sort({ createdAt: -1 }).limit(10).lean(),
      BloodRequest.find(reqFilter).lean(),
    ]);

    let totalDonors = 0;
    let bloodBanks = 0;
    let hospitals = 0;
    let patients = 0;

    if (user.role === "hospital_staff") {
      patients = await Patient.countDocuments(patientF);
      bloodBanks = await BloodBank.countDocuments({});
    } else if (user.role === "blood_bank_staff") {
      totalDonors = await Donor.countDocuments(donorF);
      hospitals = await Hospital.countDocuments({});
    } else {
      [totalDonors, bloodBanks] = await Promise.all([
        Donor.countDocuments(),
        BloodBank.countDocuments(),
      ]);
    }

    const stockByType = Object.fromEntries(BLOOD_TYPES.map((t) => [t, 0]));
    for (const u of units) stockByType[u.bloodType] += u.quantityMl;
    const totalStock = Object.values(stockByType).reduce((a, b) => a + b, 0);

    const outOfStock = BLOOD_TYPES.filter((t) => stockByType[t] === 0);
    const lowStock = BLOOD_TYPES.filter((t) => stockByType[t] > 0 && stockByType[t] < 500).map((t) => ({
      type: t,
      ml: stockByType[t],
    }));

    const statusCounts = { pending: 0, approved: 0, rejected: 0, completed: 0 };
    for (const r of allRequests) statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;

    const recentActivity = [
      ...requests.map((r) => ({
        kind: "request",
        bloodType: r.bloodType,
        quantityMl: r.quantityMl,
        date: r.createdAt,
        status: r.status,
        label: r.patientName,
      })),
      ...units.slice(0, 5).map((u) => ({
        kind: "unit",
        bloodType: u.bloodType,
        quantityMl: u.quantityMl,
        date: u.collectedAt,
        status: unitStatus(u.expiresAt).label,
        label: u.expiresAt,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    res.json({
      stats: {
        totalDonors,
        patients,
        bloodBanks,
        hospitals,
        availableStockMl: totalStock,
        pendingRequests: statusCounts.pending,
      },
      stockByType,
      outOfStock,
      lowStock,
      statusCounts,
      recentActivity,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Failed to load dashboard." });
  }
});

export default router;
