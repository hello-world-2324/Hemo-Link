import mongoose from "mongoose";

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const donorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18 },
    bloodType: { type: String, enum: bloodTypes, required: true },
    contact: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Donor = mongoose.model("Donor", donorSchema);
