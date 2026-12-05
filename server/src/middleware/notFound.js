// Runs when no route matched the request, and answers with JSON instead of an HTML page.
export default function notFound(req, res) {
  res.status(404).json({
    status: "error",
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}