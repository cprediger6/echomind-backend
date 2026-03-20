// echomind-backend/src/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { prisma } from "./lib/prisma.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ========== USERS ==========
app.post("/api/users", async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });
    const user = await prisma.user.create({ data: { email, name } });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== TYPING PATTERNS ==========
app.post("/api/typing-patterns", async (req, res) => {
  try {
    const { userId, typingSpeed, errorRate, pauseCount, sessionTime } =
      req.body;
    if (!userId) return res.status(400).json({ error: "userId required" });
    const pattern = await prisma.typingPattern.create({
      data: { userId, typingSpeed, errorRate, pauseCount, sessionTime },
    });
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/typing-patterns/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const patterns = await prisma.typingPattern.findMany({
      where: { userId },
      orderBy: { timestamp: "desc" },
    });
    res.json(patterns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== SLEEP PATTERNS ==========
app.post("/api/sleep-patterns", async (req, res) => {
  try {
    const { userId, date, bedtime, wakeTime, phoneUses, sleepHours, quality } =
      req.body;
    const pattern = await prisma.sleepPattern.create({
      data: {
        userId,
        date: new Date(date),
        bedtime: new Date(bedtime),
        wakeTime: new Date(wakeTime),
        phoneUses,
        sleepHours,
        quality,
      },
    });
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== ACTIVITY PATTERNS ==========
app.post("/api/activity-patterns", async (req, res) => {
  try {
    const { userId, date, steps, activeMinutes, distance } = req.body;
    const pattern = await prisma.activityPattern.create({
      data: {
        userId,
        date: new Date(date),
        steps,
        activeMinutes,
        distance,
      },
    });
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== SOCIAL PATTERNS ==========
app.post("/api/social-patterns", async (req, res) => {
  try {
    const {
      userId,
      date,
      messagesSent,
      messagesRecv,
      callsMade,
      callsRecv,
      socialScore,
    } = req.body;
    const pattern = await prisma.socialPattern.create({
      data: {
        userId,
        date: new Date(date),
        messagesSent,
        messagesRecv,
        callsMade,
        callsRecv,
        socialScore,
      },
    });
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== ALERTS ==========
app.post("/api/alerts", async (req, res) => {
  try {
    const {
      userId,
      type,
      severity,
      message,
      metric,
      oldValue,
      newValue,
      threshold,
    } = req.body;
    const alert = await prisma.alert.create({
      data: {
        userId,
        type,
        severity,
        message,
        metric,
        oldValue,
        newValue,
        threshold,
      },
    });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/alerts/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const alerts = await prisma.alert.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: "desc" },
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch("/api/alerts/:alertId/read", async (req, res) => {
  try {
    const { alertId } = req.params;
    const alert = await prisma.alert.update({
      where: { id: alertId },
      data: { isRead: true },
    });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
