const jwt = require("jsonwebtoken")
const User = require("../models/User")

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"]
    const token = authHeader && authHeader.split(" ")[1]

    if (!token) {
      return res.status(401).json({ error: "Access token required" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")

    // Get fresh user data
    const user = await User.findById(decoded.userId).select("-password")
    if (!user) {
      return res.status(401).json({ error: "User not found" })
    }

    req.user = {
      userId: user._id.toString(),
      email: user.email,
      userType: user.userType,
      fullName: user.fullName,
    }

    next()
  } catch (error) {
    console.error("Auth middleware error:", error)
    return res.status(403).json({ error: "Invalid token" })
  }
}

module.exports = { authenticateToken }
