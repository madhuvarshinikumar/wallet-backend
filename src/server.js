import express from "express";
import dotenv from "dotenv";
import { initDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";
import transactionsRoute from "./routes/transactionsRoute.js";
import job from "./config/cron.js";

dotenv.config();

const app = express();

// ✅ Optional cron job only in production
if (process.env.NODE_ENV === "production") job.start();

// ✅ Middleware
app.use(rateLimiter);
app.use(express.json());

// ✅ Root route (this fixes "Cannot GET /")
app.get("/", (req, res) => {
  res.send("✅ Wallet API is running!");
});

// ✅ Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// ✅ Transactions routes
app.use("/api/transactions", transactionsRoute);

// ✅ Start server after DB is connected
const PORT = process.env.PORT || 5001;
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server is up and running on PORT: ${PORT}`);
  });
});
