import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "hospital_staff", "blood_bank_staff"],
      default: "hospital_staff",
    },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", default: null },
    bloodBankId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank", default: null },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
