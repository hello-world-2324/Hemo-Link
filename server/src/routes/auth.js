import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Hospital } from "../models/Hospital.js";
import { BloodBank } from "../models/BloodBank.js";
import { requireAuth } from "../middleware/auth.js";
import { loadUserContext } from "../utils/scope.js";

const router = Router();

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

const roleLabels = {
  admin: "Administrator",
  hospital_staff: "Hospital Staff",
  blood_bank_staff: "Blood Bank Staff",
};

function publicUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    roleLabel: roleLabels[user.role],
    hospitalId: user.hospitalId || null,
    bloodBankId: user.bloodBankId || null,
    organizationName: user.hospitalName || user.bloodBankName || user.fullName,
  };
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, role, organizationName } = req.body || {};
    if (!email || !password || !organizationName) {
      return res.status(400).json({ message: "Organization name, email, and password are required." });
    }

    const existing = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (existing) return res.status(409).json({ message: "An account with this email already exists." });

    const count = await User.countDocuments();
    const isFirst = count === 0;
    const allowedRoles = ["hospital_staff", "blood_bank_staff"];
    let resolvedRole = allowedRoles.includes(role) ? role : "hospital_staff";
    if (isFirst) resolvedRole = "admin";

    const passwordHash = await bcrypt.hash(String(password), 10);
    let hospitalId = null;
    let bloodBankId = null;
    const orgName = String(organizationName).trim();

    if (resolvedRole === "hospital_staff") {
      const hospital = await Hospital.create({
        name: orgName,
        location: "Kolhapur",
        contact: String(email).trim(),
      });
      hospitalId = hospital._id;
    } else if (resolvedRole === "blood_bank_staff") {
      const bank = await BloodBank.create({
        name: orgName,
        location: "Kolhapur",
        contact: String(email).trim(),
      });
      bloodBankId = bank._id;
    }

    const user = await User.create({
      fullName: orgName,
      email: String(email).trim().toLowerCase(),
      passwordHash,
      role: resolvedRole,
      hospitalId,
      bloodBankId,
    });

    const ctx = await loadUserContext(user.toObject());
    const token = signToken(user._id.toString());
    res.status(201).json({
      token,
      user: { ...publicUser(ctx), isFirstAccount: isFirst },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Registration failed." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) return res.status(401).json({ message: "Invalid email or password." });

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid email or password." });

    const ctx = await loadUserContext(user.toObject());
    const token = signToken(user._id.toString());
    res.json({ token, user: publicUser(ctx) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Login failed." });
  }
});

router.get("/me", requireAuth(), async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
