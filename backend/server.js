// filename: server.js
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const cookieParser = require("cookie-parser"); // ✅ Added for JWT cookie support

dotenv.config();

const app = express();

// ----- Environment Variables -----
const {
  MONGO_URI,
  SESSION_SECRET = "change_this_session_secret",
  FRONTEND_URL = "http://localhost:3000",
  NODE_ENV = "development",
  PORT = 5000,
} = process.env;

// ----- Basic Checks -----
if (!MONGO_URI) {
  console.warn("⚠️ Warning: MONGO_URI is not set in .env. Mongo connection may fail.");
}
if (!process.env.JWT_SECRET) {
  console.warn("⚠️ Warning: JWT_SECRET is not set in .env. Auth tokens will not be secure.");
}

// ----- Core Middleware -----
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

// ----- Session Setup (optional, useful for admin panel or user sessions) -----
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: MONGO_URI,
      collectionName: "sessions",
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      sameSite: "lax",
      secure: NODE_ENV === "production", // true only for HTTPS
    },
  })
);

// ----- Static Files (Images) -----
app.use("/images", express.static("public/images"));

// ----- API Routes -----
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orders");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// ----- Health Check -----
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ----- 404 for Unknown API Routes -----
app.all("/api/*", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});

// ----- Global Error Handler -----
app.use((err, req, res, next) => {
  console.error("🔥 Global Error:", err);
  res.status(500).json({
    message: "Something went wrong on the server",
    ...(NODE_ENV !== "production" && { stack: err.stack }),
  });
});

// ----- MongoDB Connection & Server Start -----
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

module.exports = app;
