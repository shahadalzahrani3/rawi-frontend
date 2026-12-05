import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await connectDB();
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }

  app.listen(PORT, (error) => {
    if (error) {
      console.error(`Could not start the server on port ${PORT}:`, error.message);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();