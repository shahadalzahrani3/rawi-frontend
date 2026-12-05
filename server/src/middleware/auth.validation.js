import AppError from "../utils/AppError.js";
import { isStrongPassword } from "../utils/password.js";
import { requireFields } from "../utils/validate.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s-]{9,15}$/;

// requireFields finds missing values. The type check also blocks { "email": { "$ne": null } }
function requireText(body, fields) {
  requireFields(body, fields);

  if (fields.some((field) => typeof body[field] !== "string")) {
    throw new AppError("Fields must be text");
  }
}

export function validateRegister(req, res, next) {
  requireText(req.body, ["fullName", "email", "phone", "password", "role"]);
  const { fullName, email, phone, password, role } = req.body;

  if (fullName.trim().length > 100) {
    throw new AppError("Full name is too long");
  }
  if (email.trim().length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    throw new AppError("Email is not valid");
  }
  if (!PHONE_PATTERN.test(phone.trim())) {
    throw new AppError("Phone number is not valid");
  }
  if (!isStrongPassword(password)) {
    throw new AppError("Password needs at least 8 characters, with a letter and a number");
  }
  // Nobody can register as admin
  if (!["author", "narrator"].includes(role)) {
    throw new AppError("Role must be author or narrator");
  }

  next();
}

export function validateLogin(req, res, next) {
  requireText(req.body, ["email", "password"]);
  next();
}

export function validateActivate(req, res, next) {
  requireText(req.body, ["token"]);
  next();
}
