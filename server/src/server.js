import "dotenv/config";
import express from "express";

const app = express();
const PORT = process.env.PORT || 5001;

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start the server on port ${PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${PORT}`);
});