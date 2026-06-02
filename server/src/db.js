import mongoose from "mongoose";
import { getMongoUri } from "./config/mongoUri.js";

export async function connectDb() {
  mongoose.set("strictQuery", true);

  const uri = getMongoUri();
  const safeLogUri = uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:***@");

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`[hemolink] MongoDB connected (${safeLogUri})`);
  } catch (err) {
    const msg = String(err?.message || err);

    if (msg.includes("Invalid URL")) {
      console.error(
        "[hemolink] MongoDB URI failed to parse. If your password contains @ : / # ? encode it " +
          "or set MONGODB_USER, MONGODB_PASSWORD, and MONGODB_CLUSTER in server/.env."
      );
    }

    if (err?.name === "MongooseServerSelectionError") {
      console.error(
        "[hemolink] Could not reach MongoDB Atlas. Check:\n" +
          "  1) Atlas → Network Access → add your IP (or 0.0.0.0/0 for testing)\n" +
          "  2) Database user/password are correct\n" +
          "  3) Use the SRV string from Atlas (mongodb+srv://...) in MONGODB_CLUSTER or MONGODB_URI"
      );
    }

    if (msg.includes("Authentication failed") || err?.code === 8000) {
      console.error(
        "[hemolink] MongoDB login failed. Verify MONGODB_USER / MONGODB_PASSWORD in server/.env " +
          "(or the user/password in MONGODB_URI). If password contains @, use split env vars."
      );
    }

    throw err;
  }
}
