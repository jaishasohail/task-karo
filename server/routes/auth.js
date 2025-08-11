const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")
const { validateEmail, validatePassword, validatePhone, sanitizeInput } = require("../utils/validation")

const router = express.Router()

// Register
router.post("/register", async (req, res) => {
  try {
    let { fullName, email, phone, password, userType } = req.body

    // Sanitize inputs
    fullName = sanitizeInput(fullName)
    email = sanitizeInput(email).toLowerCase()
    phone = sanitizeInput(phone)

    // Validation
    if (!fullName || !email || !phone || !password || !userType) {
      return res.status(400).json({ error: "All fields are required" })
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" })
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long and contain at least one letter and one number",
      })
    }

    if (!validatePhone(phone)) {
      return res.status(400).json({ error: "Invalid phone number format" })
    }

    if (!["customer", "tasker"].includes(userType)) {
      return res.status(400).json({ error: "Invalid user type" })
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    })

    if (existingUser) {
      return res.status(400).json({
        error:
          existingUser.email === email
            ? "User already exists with this email"
            : "User already exists with this phone number",
      })
    }

    // Hash password
    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Create new user
    const user = new User({
      fullName,
      email,
      phone,
      password: hashedPassword,
      userType,
    })

    await user.save()

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        userType: user.userType,
      },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" },
    )

    // Return user data without password
    const userData = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      userType: user.userType,
      paymentConnected: user.paymentConnected,
      rating: user.rating,
      verified: user.verified,
      memberSince: user.memberSince,
    }

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: userData,
    })
  } catch (error) {
    console.error("Registration error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Login
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body

    // Sanitize inputs
    email = sanitizeInput(email).toLowerCase()

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" })
    }

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Invalid email or password" })
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        userType: user.userType,
      },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" },
    )

    // Return user data without password
    const userData = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      userType: user.userType,
      paymentConnected: user.paymentConnected,
      rating: user.rating,
      verified: user.verified,
      memberSince: user.memberSince,
      totalEarned: user.totalEarned,
      totalSpent: user.totalSpent,
      completedTasks: user.completedTasks,
    }

    res.json({
      message: "Login successful",
      token,
      user: userData,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

module.exports = router
