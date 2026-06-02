import { Router } from "express";
import { User } from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth(["admin"]), async (req, res) => {
  const q = String(req.query.q || "").trim();
  const filter = q
    ? {
        $or: [
          { fullName: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
          { role: { $regex: q, $options: "i" } },
        ],
      }
    : {};
  const users = await User.find(filter).select("-passwordHash").sort({ fullName: 1 }).lean();
  res.json({ users });
});

router.patch("/:id/role", requireAuth(["admin"]), async (req, res) => {
  const { role } = req.body || {};
  const allowed = ["admin", "hospital_staff", "blood_bank_staff"];
  if (!allowed.includes(role)) return res.status(400).json({ message: "Invalid role." });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "Not found." });
  res.json({ user });
});

export default router;
