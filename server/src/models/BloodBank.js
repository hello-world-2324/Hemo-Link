import mongoose from "mongoose";

const bloodBankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    contact: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const BloodBank = mongoose.model("BloodBank", bloodBankSchema);
