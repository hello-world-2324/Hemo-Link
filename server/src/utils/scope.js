import { Hospital } from "../models/Hospital.js";
import { BloodBank } from "../models/BloodBank.js";

export async function loadUserContext(user) {
  if (!user) return user;
  const ctx = { ...user };
  if (user.hospitalId) {
    const h = await Hospital.findById(user.hospitalId).lean();
    ctx.hospitalName = h?.name || null;
  }
  if (user.bloodBankId) {
    const b = await BloodBank.findById(user.bloodBankId).lean();
    ctx.bloodBankName = b?.name || null;
  }
  return ctx;
}

export function isAdmin(user) {
  return user?.role === "admin";
}

export function hospitalFilter(user) {
  if (isAdmin(user)) return {};
  if (user.role === "hospital_staff" && user.hospitalId) {
    return { _id: user.hospitalId };
  }
  return { _id: null };
}

export function patientFilter(user, hospitalName) {
  if (isAdmin(user)) return {};
  if (user.role === "hospital_staff" && user.hospitalId) {
    const clauses = [{ hospitalId: user.hospitalId }];
    if (hospitalName) clauses.push({ hospital: hospitalName });
    return { $or: clauses };
  }
  return { _id: null };
}

export function requestFilter(user, bloodBankName) {
  if (isAdmin(user)) return {};
  if (user.role === "hospital_staff" && user.hospitalId) {
    return { hospitalId: user.hospitalId };
  }
  if (user.role === "blood_bank_staff") {
    if (user.bloodBankId) {
      const clauses = [{ bloodBankId: user.bloodBankId }];
      if (bloodBankName) clauses.push({ bankName: bloodBankName });
      return clauses.length === 1 ? clauses[0] : { $or: clauses };
    }
    if (bloodBankName) return { bankName: bloodBankName };
  }
  return { _id: null };
}

export function inventoryFilter(user, bloodBankName) {
  if (isAdmin(user)) return {};
  // Hospitals need read-only network-wide stock to plan requests.
  if (user.role === "hospital_staff") return {};
  if (user.role === "blood_bank_staff") {
    const clauses = [];
    if (user.bloodBankId) clauses.push({ bloodBankId: user.bloodBankId });
    if (bloodBankName) clauses.push({ bankName: bloodBankName });
    if (clauses.length === 0) return { _id: null };
    return clauses.length === 1 ? clauses[0] : { $or: clauses };
  }
  return { _id: null };
}

export function donorFilter(user) {
  if (isAdmin(user)) return {};
  if (user.role === "blood_bank_staff") {
    return { createdBy: user._id };
  }
  return { _id: null };
}

export function bloodBankFilter(user) {
  if (isAdmin(user)) return {};
  if (user.role === "blood_bank_staff" && user.bloodBankId) {
    return { _id: user.bloodBankId };
  }
  return { _id: null };
}
