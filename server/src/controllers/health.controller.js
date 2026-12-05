import mongoose from "mongoose";

export function getHealth(req, res) {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "error",
    database: databaseConnected ? "connected" : "disconnected",
    time: new Date().toISOString()
  });
}