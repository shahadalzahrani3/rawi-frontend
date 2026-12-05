import { User } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { verifyToken } from "../utils/token.js";

// Protects a route: needs the header "Authorization: Bearer <token>"
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  const userId = scheme === "Bearer" && token ? verifyToken(token, "login") : null;
  const user = userId ? await User.findById(userId) : null;

  if (!user) {
    throw new AppError("Please log in first", 401);
  }

  // A suspended account is blocked even if its token has not expired
  if (user.status !== "active") {
    throw new AppError("This account is not active", 403);
  }

  req.user = user;
  next();
}

// Use after requireAuth, for example: requireRole("admin")
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Please log in first", 401);
    }

    if (!roles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }

    next();
  };
}