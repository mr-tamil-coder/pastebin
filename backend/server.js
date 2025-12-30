const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

// Load env vars immediately
dotenv.config();

const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const hpp = require("hpp");
const connectDB = require("./src/config/db");
const pasteRoutes = require("./src/routes/pasteRoutes");

const app = express();

// Middleware: Connect to DB (Serverless Support)
app.use(async (req, res, next) => {
    if (mongoose.connection.readyState === 0) {
        await connectDB();
    }
    next();
});

// CORS: Explicitly allow all origins for this assignment
app.use(cors({
    origin: process.env.FRONTEND_URL || '*', // Allow specific origin if set, else allow all
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-test-now-ms']
}));

// Security: Set Secure HTTP Headers
// Disable crossOriginResourcePolicy to allow frontend to access resources
app.use(helmet({
    crossOriginResourcePolicy: false,
}));

// Health Check
app.get("/api/healthz", (req, res) => {
    // Check Mongoose State
    const mongoose = require('mongoose');
    const isConnected = mongoose.connection.readyState === 1;
    if (isConnected) {
        res.status(200).json({ ok: true });
    } else {
        res.status(503).json({ ok: false, error: "Database not connected" });
    }
});

// Routes
app.use("/api/pastes", pasteRoutes);

// 404 for undefined routes
app.use((req, res, next) => {
    res.status(404).json({ error: `Not Found - ${req.originalUrl}` });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    if (!process.env.MONGO_URI) {
        console.error("❌ CRITICAL ERROR: MONGO_URI is missing in backend/.env file.");
        console.error("Please create a .env file with MONGO_URI=mongodb+srv://...");
        process.exit(1);
    }

    // Connect to DB first
    await connectDB();

    app.listen(PORT, () =>
        console.log(`Server running on :${PORT}`)
    );
};

// For Vercel (Serverless)
module.exports = app;

// For Local Development
if (process.env.NODE_ENV !== 'production') {
    startServer();
}
