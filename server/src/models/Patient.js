import mongoose from "mongoose";

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    bloodType: { type: String, enum: bloodTypes, required: true },
    hospital: { type: String, required: true, trim: true },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", default: null },
    condition: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const Patient = mongoose.model("Patient", patientSchema);
