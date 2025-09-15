import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./auth.js";
import notesRoutes from "./notes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ ok: true, service: "api", uptime: process.uptime() });
});

app.use("/auth", authRoutes);
app.use("/notes", notesRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});
