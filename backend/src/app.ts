import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.routes.js";
import eventRoutes from "./routes/event.routes.js";
import eventStatusRoutes from "./routes/event-status.routes.js";
import registrationRoutes from "./routes/registration.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import userRoutes from "./routes/users.routes.js";
import logger from "./logger.js";
const app = express();
app.use((req, _res, next) => {
  logger.info("HTTP request", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip
  });

  next();
});
app.use(
  cors({
    origin: [
      "http://localhost:4200",
      "http://127.0.0.1:4200",
      "https://eventhub-frontend-fmfq.onrender.com"
    ],
    credentials: true
  })
);
app.use(express.json({ limit: "25mb" }));
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "EventHub Backend",
  });
});
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "EventHub API is working",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/events", eventStatusRoutes);
app.use("/api/events", registrationRoutes);
app.use("/api/events", reviewRoutes);
app.use("/api/calendars", calendarRoutes);
app.use("/api/users", userRoutes);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});
app.use(errorMiddleware);
export default app;
