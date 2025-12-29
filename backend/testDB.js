// filename: testDB.js
const mongoose = require("mongoose");
require("dotenv").config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Database connected successfully!");
  } catch (err) {
    console.error("❌ Database connection failed:", err);
  } finally {
    await mongoose.connection.close();
    console.log("🔒 Connection closed.");
  }
})();
