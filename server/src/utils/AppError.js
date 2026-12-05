// A normal Error plus an HTTP status code.
// Use it in any controller: throw new AppError("Project not found", 404);
export default class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details; // optional extra info, e.g. which fields are wrong
  }
}