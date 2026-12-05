import mongoose from "mongoose";
import AppError from "./AppError.js";

// Checks that every field in "fields" exists in the request body.
// Example: requireFields(req.body, ["title", "genre", "budget"]);
export function requireFields(body, fields) {
  const missing = fields.filter(
    (field) => body?.[field] === undefined || body?.[field] === null || String(body[field]).trim() === ""
  );
  if (missing.length > 0) {
    throw new AppError("Missing required fields", 400, { missing });
  }
}

// Checks that an id from the URL is a valid MongoDB id before querying.
// Example: checkId(req.params.id);
export function checkId(id, name = "id") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${name}`, 400);
  }
}