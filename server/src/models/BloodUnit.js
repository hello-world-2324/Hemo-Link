import mongoose from "mongoose";

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const bloodUnitSchema = new mongoose.Schema(
  {
    bloodType: { type: String, enum: bloodTypes, required: true },
    quantityMl: { type: Number, required: true, default: 450 },
    bankName: { type: String, required: true, trim: true },
    bloodBankId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank", default: null },
    donorName: { type: String, required: true, trim: true },
    collectedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export const BloodUnit = mongoose.model("BloodUnit", bloodUnitSchema);
export { bloodTypes };
