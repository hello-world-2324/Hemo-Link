import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { getMongoUri } from "../src/config/mongoUri.js";
import { User } from "../src/models/User.js";
import { Hospital } from "../src/models/Hospital.js";
import { Patient } from "../src/models/Patient.js";
import { Donor } from "../src/models/Donor.js";
import { BloodBank } from "../src/models/BloodBank.js";
import { BloodUnit } from "../src/models/BloodUnit.js";
import { BloodRequest } from "../src/models/BloodRequest.js";

dotenv.config({ override: true });
process.env.JWT_SECRET = process.env.JWT_SECRET || "dev-seed";

const demoLogins = {
  admin: { fullName: "Sushant", email: "sushant@gmail.com", password: "sushant", role: "admin" },
  bloodBank: { fullName: "Arpan blood bank", email: "sangram@gmail.com", password: "sangram", role: "blood_bank_staff" },
  hospital: { fullName: "Apple Hospital", email: "shraddha@gmail.com", password: "shraddha", role: "hospital_staff" },
};

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function run() {
  await mongoose.connect(getMongoUri());
  console.log("Connected. Clearing all data and reseeding…");

  await Promise.all([
    User.deleteMany({}),
    Hospital.deleteMany({}),
    Patient.deleteMany({}),
    Donor.deleteMany({}),
    BloodBank.deleteMany({}),
    BloodUnit.deleteMany({}),
    BloodRequest.deleteMany({}),
  ]);

  const [appleHospital, cprHospital, chhatrapatiHospital] = await Hospital.insertMany([
    { name: "Apple Hospital", location: "Kolhapur", contact: "shraddha@gmail.com" },
    { name: "CPR Hospital", location: "Kolhapur", contact: "0231-264-1583" },
    { name: "Chhatrapati Hospital", location: "Kolhapur", contact: "0231-268-9999" },
  ]);

  const [arpanBank, aabhalmayaBank, sanjeevanBank] = await BloodBank.insertMany([
    { name: "Arpan blood bank", location: "Kolhapur", contact: "sangram@gmail.com" },
    { name: "Aabhalmaya Blood Bank", location: "Kolhapur", contact: "0231-000-0002" },
    { name: "Sanjeevan Blood Bank", location: "Kolhapur", contact: "0231-000-0003" },
  ]);

  await User.create({
    fullName: demoLogins.admin.fullName,
    email: demoLogins.admin.email,
    passwordHash: await bcrypt.hash(demoLogins.admin.password, 10),
    role: demoLogins.admin.role,
  });

  const bankUser = await User.create({
    fullName: demoLogins.bloodBank.fullName,
    email: demoLogins.bloodBank.email,
    passwordHash: await bcrypt.hash(demoLogins.bloodBank.password, 10),
    role: demoLogins.bloodBank.role,
    bloodBankId: arpanBank._id,
  });

  const hospitalUser = await User.create({
    fullName: demoLogins.hospital.fullName,
    email: demoLogins.hospital.email,
    passwordHash: await bcrypt.hash(demoLogins.hospital.password, 10),
    role: demoLogins.hospital.role,
    hospitalId: appleHospital._id,
  });

  // Patients — Apple Hospital only (visible to shraddha)
  await Patient.insertMany([
    { name: "Prathamesh Power", bloodType: "O-", hospital: appleHospital.name, hospitalId: appleHospital._id, condition: "Low hemoglobin" },
    { name: "Asha Deshmukh", bloodType: "A+", hospital: appleHospital.name, hospitalId: appleHospital._id, condition: "Emergency surgery" },
    { name: "Rohan Jadhav", bloodType: "B+", hospital: appleHospital.name, hospitalId: appleHospital._id, condition: "Accident trauma" },
    { name: "Priya Kulkarni", bloodType: "AB+", hospital: appleHospital.name, hospitalId: appleHospital._id, condition: "Dialysis support" },
  ]);

  // Other hospitals (admin view / hospital count for blood bank dashboard)
  await Patient.insertMany([
    { name: "Vikram Patil", bloodType: "O+", hospital: cprHospital.name, hospitalId: cprHospital._id, condition: "Anemia treatment" },
    { name: "Neha Shinde", bloodType: "A-", hospital: chhatrapatiHospital.name, hospitalId: chhatrapatiHospital._id, condition: "Post-delivery care" },
  ]);

  // Donors — added by Arpan blood bank staff (sangram)
  await Donor.insertMany([
    { name: "Sakshi Kiran Shinde", age: 21, bloodType: "O-", contact: "8378992697", address: "Rankala, Kolhapur - 416012", createdBy: bankUser._id },
    { name: "Aditya Mane", age: 28, bloodType: "O+", contact: "9876543210", address: "Tarabai Park, Kolhapur", createdBy: bankUser._id },
    { name: "Kavita Bhosale", age: 34, bloodType: "A+", contact: "9123456780", address: "Rajarampuri, Kolhapur", createdBy: bankUser._id },
    { name: "Suresh Gaikwad", age: 40, bloodType: "B+", contact: "9988776655", address: "Gaganbawada Road, Kolhapur", createdBy: bankUser._id },
    { name: "Meera Nalawade", age: 25, bloodType: "AB-", contact: "9090909090", address: "Shahupuri, Kolhapur", createdBy: bankUser._id },
  ]);

  // Blood units — Arpan (sangram inventory + complete requests)
  await BloodUnit.insertMany([
    { bloodType: "O-", quantityMl: 450, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Sakshi Kiran Shinde", collectedAt: daysAgo(10), expiresAt: daysFromNow(25) },
    { bloodType: "O-", quantityMl: 450, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Sakshi Kiran Shinde", collectedAt: daysAgo(3), expiresAt: daysFromNow(32) },
    { bloodType: "O+", quantityMl: 450, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Aditya Mane", collectedAt: daysAgo(7), expiresAt: daysFromNow(28) },
    { bloodType: "A+", quantityMl: 450, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Kavita Bhosale", collectedAt: daysAgo(5), expiresAt: daysFromNow(4) },
    { bloodType: "B+", quantityMl: 450, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Suresh Gaikwad", collectedAt: daysAgo(2), expiresAt: daysFromNow(33) },
    { bloodType: "AB-", quantityMl: 300, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Meera Nalawade", collectedAt: daysAgo(14), expiresAt: daysFromNow(21) },
    // Low / out of stock types for dashboard alerts at Arpan
    { bloodType: "A-", quantityMl: 200, bankName: arpanBank.name, bloodBankId: arpanBank._id, donorName: "Aditya Mane", collectedAt: daysAgo(20), expiresAt: daysFromNow(15) },
  ]);

  // Other banks (admin / hospital request targets)
  await BloodUnit.insertMany([
    { bloodType: "O+", quantityMl: 450, bankName: aabhalmayaBank.name, bloodBankId: aabhalmayaBank._id, donorName: "Volunteer Donor", collectedAt: daysAgo(4), expiresAt: daysFromNow(31) },
    { bloodType: "B-", quantityMl: 450, bankName: aabhalmayaBank.name, bloodBankId: aabhalmayaBank._id, donorName: "Volunteer Donor", collectedAt: daysAgo(6), expiresAt: daysFromNow(29) },
    { bloodType: "O-", quantityMl: 450, bankName: sanjeevanBank.name, bloodBankId: sanjeevanBank._id, donorName: "Volunteer Donor", collectedAt: daysAgo(8), expiresAt: daysFromNow(27) },
    { bloodType: "AB+", quantityMl: 450, bankName: sanjeevanBank.name, bloodBankId: sanjeevanBank._id, donorName: "Volunteer Donor", collectedAt: daysAgo(1), expiresAt: daysFromNow(34) },
  ]);

  const reqBase = { hospitalId: appleHospital._id, createdBy: hospitalUser._id };

  await BloodRequest.insertMany([
    // Arpan — for sangram to approve / reject / complete
    {
      ...reqBase,
      patientName: "Prathamesh Power",
      bloodType: "O-",
      quantityMl: 450,
      bankName: arpanBank.name,
      bloodBankId: arpanBank._id,
      status: "pending",
      createdAt: daysAgo(1),
    },
    {
      ...reqBase,
      patientName: "Asha Deshmukh",
      bloodType: "A+",
      quantityMl: 450,
      bankName: arpanBank.name,
      bloodBankId: arpanBank._id,
      status: "approved",
      createdAt: daysAgo(3),
    },
    {
      ...reqBase,
      patientName: "Rohan Jadhav",
      bloodType: "B+",
      quantityMl: 450,
      bankName: arpanBank.name,
      bloodBankId: arpanBank._id,
      status: "pending",
      createdAt: daysAgo(0),
    },
    {
      ...reqBase,
      patientName: "Priya Kulkarni",
      bloodType: "O+",
      quantityMl: 450,
      bankName: arpanBank.name,
      bloodBankId: arpanBank._id,
      status: "rejected",
      createdAt: daysAgo(5),
    },
    // Other banks — not visible to sangram (wrong bloodBankId)
    {
      ...reqBase,
      patientName: "Prathamesh Power",
      bloodType: "O-",
      quantityMl: 450,
      bankName: sanjeevanBank.name,
      bloodBankId: sanjeevanBank._id,
      status: "completed",
      createdAt: daysAgo(20),
    },
    {
      ...reqBase,
      patientName: "Asha Deshmukh",
      bloodType: "A+",
      quantityMl: 450,
      bankName: aabhalmayaBank.name,
      bloodBankId: aabhalmayaBank._id,
      status: "pending",
      createdAt: daysAgo(2),
    },
    // Spread dates for reports chart (last 30 days)
    {
      ...reqBase,
      patientName: "Rohan Jadhav",
      bloodType: "B+",
      quantityMl: 300,
      bankName: arpanBank.name,
      bloodBankId: arpanBank._id,
      status: "completed",
      createdAt: daysAgo(12),
    },
    {
      ...reqBase,
      patientName: "Priya Kulkarni",
      bloodType: "AB+",
      quantityMl: 450,
      bankName: arpanBank.name,
      bloodBankId: arpanBank._id,
      status: "approved",
      createdAt: daysAgo(8),
    },
  ]);

  console.log("\nSeed complete — all previous data cleared.\n");
  console.log("Demo logins:");
  console.log(`  Admin:              ${demoLogins.admin.email} / ${demoLogins.admin.password}`);
  console.log(`  Blood bank (Arpan): ${demoLogins.bloodBank.email} / ${demoLogins.bloodBank.password}`);
  console.log(`  Hospital (Apple):   ${demoLogins.hospital.email} / ${demoLogins.hospital.password}`);
  console.log("\nSample data:");
  console.log("  3 hospitals, 3 blood banks");
  console.log("  4 patients at Apple Hospital (+ 2 at other hospitals)");
  console.log("  5 donors at Arpan blood bank");
  console.log("  7 inventory units at Arpan (+ units at other banks)");
  console.log("  8 blood requests (pending/approved/rejected/completed for testing)");
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
