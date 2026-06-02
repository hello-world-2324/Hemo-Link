import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { connectDb } from "./src/db.js";
import authRoutes from "./src/routes/auth.js";
import dashboardRoutes from "./src/routes/dashboard.js";
import inventoryRoutes from "./src/routes/inventory.js";
import requestRoutes from "./src/routes/requests.js";
import hospitalRoutes from "./src/routes/hospitals.js";
import patientRoutes from "./src/routes/patients.js";
import donorRoutes from "./src/routes/donors.js";
import bloodBankRoutes from "./src/routes/bloodBanks.js";
import reportRoutes from "./src/routes/reports.js";
import userRoutes from "./src/routes/users.js";

dotenv.config({ override: true });

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "dev-only-insecure-secret";
  console.warn("[hemolink] JWT_SECRET missing; using insecure dev default.");
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/blood-banks", bloodBankRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/users", userRoutes);

const port = Number(process.env.PORT) || 5000;

await connectDb();

app.listen(port, "0.0.0.0", () => {
  console.log(`HemoLink API listening on http://localhost:${port} (LAN devices: use your PC IP, port ${port})`);
});
