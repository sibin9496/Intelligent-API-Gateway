import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';

// Routes
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import gatewayRoutes from './routes/gatewayRoutes.js';
import userRoutes from './routes/userRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import apiKeyRoutes from './routes/apiKeyRoutes.js';

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: false }));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, server-to-server)
    if (!origin) return callback(null, true);
    // Allow localhost in development
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) return callback(null, true);
    // Allow all Render.com subdomains in production
    if (origin.endsWith('.onrender.com')) return callback(null, true);
    // Allow explicitly configured frontend URL
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) return callback(null, true);
    console.warn("⚠️  CORS blocked origin:", origin);
    callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
app.options("*", cors());

app.use(express.json());

// ─── MongoDB Connection (STRICT) ────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000
})
.then(() => console.log("MongoDB connected"))
.catch((err) => {
  console.error("DB error:", err);
  process.exit(1);
});

// ─── System Status ─────────────────────────────────────────────────────────────
app.get("/api/system/status", (req, res) => {
  res.json({ status: "OK" });
});

// ─── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/gateway", gatewayRoutes);
app.use("/api/system", systemRoutes);
app.use("/api/admin/settings", settingsRoutes);
app.use("/api/keys", apiKeyRoutes);

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Server crashed" });
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.get("/test", (req, res) => {
  res.send("Working");
});

// ─── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("🚀 Server running on port " + PORT);
}).on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log("⚠️ Port busy, trying 5001");
    app.listen(5001);
  } else {
    console.error("Server error:", err.message);
  }
});