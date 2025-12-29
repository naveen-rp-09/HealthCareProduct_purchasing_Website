const jwt = require("jsonwebtoken");

/**
 * Middleware: Verifies JWT token for protected routes.
 * Supports both "Authorization: Bearer <token>" and cookie-based token.
 * Adds req.user = { id, isAdmin, email } for downstream usage.
 */
module.exports = (req, res, next) => {
  try {
    let token;

    // 🔐 1️⃣ Check Authorization header first
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    // 🔐 2️⃣ Fallback: cookies (if token stored in cookies)
    if (!token && req.cookies?.token) {
      token = req.cookies.token;
    }

    // 🚫 3️⃣ No token provided
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No authentication token provided.",
      });
    }

    // ✅ 4️⃣ Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ 5️⃣ Normalize payload
    req.user = {
      id: decoded.id || decoded.userId || decoded._id,
      isAdmin: !!decoded.isAdmin,
      email: decoded.email || null,
    };

    // Proceed
    next();
  } catch (err) {
    console.error("❌ Auth middleware error:", err.message);

    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token. Please log in again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Authentication error. Please try again later.",
    });
  }
};
