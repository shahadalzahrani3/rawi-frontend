import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import routes from "./routes/index.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import AppError from "./utils/AppError.js";

const app = express();

// Render (and most hosts) sit behind a proxy that handles HTTPS,
// this lets Express read the real https / client IP from it
app.set("trust proxy", 1);

// Adds secure HTTP headers and hides "X-Powered-By: Express"
app.use(helmet());

// CLIENT_URL can hold more than one address, separated by commas
// e.g. http://localhost:5173,https://rawi.vercel.app
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

app.use(
  cors({
    origin(origin, callback) {
      // Allow tools with no origin (Postman, curl, health checks) and the listed front-ends
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new AppError(`Origin ${origin} is not allowed by CORS`, 403));
    }
  })
);

app.use(express.json({ limit: "1mb" }));

// Rate limiting (per IP address, uses "trust proxy" above to get the real IP)
// 1. Login and register: stops password guessing and spam accounts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: "error", message: "Too many attempts, please try again in 15 minutes" }
});

// 2. The whole API: stops one client from flooding the server
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { status: "error", message: "Too many requests, please slow down" }
});

app.use("/api/auth", authLimiter);
app.use("/api", apiLimiter);

app.use("/api", routes);

// These two must stay LAST: first unknown routes, then all errors
app.use(notFound);
app.use(errorHandler);

export default app;