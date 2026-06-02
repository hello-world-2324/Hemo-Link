import { Router } from "express";
import { Donor } from "../models/Donor.js";
import { Patient } from "../models/Patient.js";
import { BloodUnit } from "../models/BloodUnit.js";
import { BloodRequest } from "../models/BloodRequest.js";
import { BLOOD_TYPES } from "../utils/blood.js";
import { requireAuth } from "../middleware/auth.js";
import { donorFilter, requestFilter, inventoryFilter, patientFilter } from "../utils/scope.js";

const router = Router();

router.get("/analytics", requireAuth(), async (req, res) => {
  const { user } = req;
  const invFilter = inventoryFilter(user, user.bloodBankName);
  const reqFilter = requestFilter(user, user.bloodBankName);
  const donorF = donorFilter(user);
  const patientF = patientFilter(user, user.hospitalName);

  const [units, donors, requests, patients] = await Promise.all([
    BloodUnit.find(invFilter).lean(),
    Donor.find(donorF).lean(),
    BloodRequest.find(reqFilter).lean(),
    user.role === "hospital_staff" ? Patient.find(patientF).lean() : Promise.resolve([]),
  ]);

  const stockByGroup = BLOOD_TYPES.map((t) => ({
    type: t,
    ml: units.filter((u) => u.bloodType === t).reduce((s, u) => s + u.quantityMl, 0),
  }));

  const donorsByGroup = BLOOD_TYPES.map((t) => ({
    type: t,
    count:
      user.role === "hospital_staff"
        ? patients.filter((p) => p.bloodType === t).length
        : donors.filter((d) => d.bloodType === t).length,
  }));

  const statusBreakdown = ["pending", "approved", "rejected", "completed"].map((status) => ({
    status,
    count: requests.filter((r) => r.status === status).length,
  }));

  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const key = d.toISOString().slice(0, 10);
    const count = requests.filter((r) => new Date(r.createdAt).toISOString().slice(0, 10) === key).length;
    return { date: key, count };
  });

  res.json({
    stockByGroup,
    donorsByGroup,
    secondaryChartKind: user.role === "hospital_staff" ? "patients" : "donors",
    statusBreakdown,
    requestsOverTime: last30,
  });
});

export default router;
