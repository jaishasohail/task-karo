const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
require("dotenv").config()

const app = express()


app.use(cors())
app.use(express.json())


mongoose.connect("mongodb://localhost:27017/task-karo", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})

const db = mongoose.connection
db.on("error", console.error.bind(console, "connection error:"))
db.once("open", () => {
  console.log("Connected to MongoDB")
})

// User Schema
const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    userType: {
      type: String,
      enum: ["customer", "tasker"],
      required: true,
    },
    paymentConnected: {
      type: Boolean,
      default: false,
    },
    paymentMethods: [
      {
        type: {
          type: String,
          enum: ["bank", "jazzcash", "easypaisa"],
          required: true,
        },
        accountTitle: {
          type: String,
          required: true,
        },
        accountNumber: {
          type: String,
          required: true,
        },
        bankName: {
          type: String,
        },
        isDefault: {
          type: Boolean,
          default: false,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalEarned: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    completedTasks: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    memberSince: {
      type: Date,
      default: Date.now,
    },
    profileImage: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      default: "",
    },
    skills: [
      {
        type: String,
      },
    ],
    location: {
      city: String,
      address: String,
    },
  },
  {
    timestamps: true,
  },
)

// Task Schema
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    taskType: {
      type: String,
      enum: ["remote", "onsite"],
      required: true,
    },
    budget: {
      min: {
        type: Number,
        required: true,
      },
      max: {
        type: Number,
        required: true,
      },
    },
    deadline: {
      type: Date,
      required: true,
    },
    location: {
      city: String,
      address: String,
    },
    skills: [
      {
        type: String,
      },
    ],
    requirements: [
      {
        type: String,
      },
    ],
    status: {
      type: String,
      enum: ["active", "in_progress", "completed", "cancelled"],
      default: "active",
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedTaskerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    acceptedOfferId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      default: null,
    },
    views: {
      type: Number,
      default: 0,
    },
    attachments: [
      {
        filename: String,
        url: String,
        uploadDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Offer Schema
const offerSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    taskerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    proposal: {
      type: String,
      required: true,
    },
    deliveryTime: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "withdrawn"],
      default: "pending",
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Message Schema
const messageSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    messageType: {
      type: String,
      enum: ["text", "file", "system"],
      default: "text",
    },
    status: {
      type: String,
      enum: ["sent", "delivered", "read"],
      default: "sent",
    },
    attachments: [
      {
        filename: String,
        url: String,
        fileType: String,
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Question Schema
const questionSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    askerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    question: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      default: null,
    },
    answeredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

// Models
const User = mongoose.model("User", userSchema)
const Task = mongoose.model("Task", taskSchema)
const Offer = mongoose.model("Offer", offerSchema)
const Message = mongoose.model("Message", messageSchema)
const Question = mongoose.model("Question", questionSchema)

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "Access token required" })
  }

  jwt.verify(token, process.env.JWT_SECRET || "your-secret-key", (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid token" })
    }
    req.user = user
    next()
  })
}

// AUTH ROUTES

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { fullName, email, phone, password, userType } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" })
    }

    // Hash password
    const saltRounds = 10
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
      { userId: user._id, email: user.email, userType: user.userType },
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
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body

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
      { userId: user._id, email: user.email, userType: user.userType },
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

// USER ROUTES

// Get user profile
app.get("/api/users/profile", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password")
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }
    res.json(user)
  } catch (error) {
    console.error("Get profile error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Update user profile
app.put("/api/users/profile", authenticateToken, async (req, res) => {
  try {
    const updates = req.body
    delete updates.password // Don't allow password updates through this route
    delete updates.email // Don't allow email updates

    const user = await User.findByIdAndUpdate(req.user.userId, updates, { new: true, runValidators: true }).select(
      "-password",
    )

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({
      message: "Profile updated successfully",
      user,
    })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Update payment connection status
app.put("/api/users/payment-connection", authenticateToken, async (req, res) => {
  try {
    const { paymentConnected } = req.body

    const user = await User.findByIdAndUpdate(req.user.userId, { paymentConnected }, { new: true }).select("-password")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({
      message: "Payment connection status updated",
      user,
    })
  } catch (error) {
    console.error("Update payment connection error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Add payment method
app.post("/api/users/payment-methods", authenticateToken, async (req, res) => {
  try {
    const { type, accountTitle, accountNumber, bankName } = req.body

    const user = await User.findById(req.user.userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // If this is the first payment method, make it default
    const isDefault = user.paymentMethods.length === 0

    const newPaymentMethod = {
      type,
      accountTitle,
      accountNumber,
      bankName: type === "bank" ? bankName : undefined,
      isDefault,
    }

    user.paymentMethods.push(newPaymentMethod)
    user.paymentConnected = true

    await user.save()

    res.json({
      message: "Payment method added successfully",
      paymentMethods: user.paymentMethods,
    })
  } catch (error) {
    console.error("Add payment method error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Remove payment method
app.delete("/api/users/payment-methods/:methodId", authenticateToken, async (req, res) => {
  try {
    const { methodId } = req.params

    const user = await User.findById(req.user.userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    user.paymentMethods = user.paymentMethods.filter((method) => method._id.toString() !== methodId)

    // If no payment methods left, set paymentConnected to false
    if (user.paymentMethods.length === 0) {
      user.paymentConnected = false
    }

    await user.save()

    res.json({
      message: "Payment method removed successfully",
      paymentMethods: user.paymentMethods,
    })
  } catch (error) {
    console.error("Remove payment method error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// TASK ROUTES

// Create task
app.post("/api/tasks", authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== "customer") {
      return res.status(403).json({ error: "Only customers can create tasks" })
    }

    const taskData = {
      ...req.body,
      customerId: req.user.userId,
    }

    const task = new Task(taskData)
    await task.save()

    const populatedTask = await Task.findById(task._id).populate("customerId", "fullName email rating verified")

    res.status(201).json({
      message: "Task created successfully",
      task: populatedTask,
    })
  } catch (error) {
    console.error("Create task error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get all tasks (for taskers to browse)
app.get("/api/tasks", async (req, res) => {
  try {
    const { category, taskType, search, page = 1, limit = 10 } = req.query

    const filter = { status: "active" }

    if (category && category !== "all") {
      filter.category = category
    }

    if (taskType && taskType !== "all") {
      filter.taskType = taskType
    }

    if (search) {
      filter.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    const tasks = await Task.find(filter)
      .populate("customerId", "fullName email rating verified memberSince")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    // Get offer counts for each task (only public offers)
    const tasksWithOfferCounts = await Promise.all(
      tasks.map(async (task) => {
        const offerCount = await Offer.countDocuments({
          taskId: task._id,
          isPublic: true,
          status: { $ne: "withdrawn" },
        })
        return {
          ...task.toObject(),
          offerCount,
        }
      }),
    )

    const total = await Task.countDocuments(filter)

    res.json({
      tasks: tasksWithOfferCounts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    console.error("Get tasks error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get user's tasks
app.get("/api/tasks/my-tasks", authenticateToken, async (req, res) => {
  try {
    let tasks

    if (req.user.userType === "customer") {
      tasks = await Task.find({ customerId: req.user.userId })
        .populate("assignedTaskerId", "fullName email rating")
        .sort({ createdAt: -1 })
    } else {
      // For taskers, get tasks they have offers on or are assigned to
      const offers = await Offer.find({ taskerId: req.user.userId })
      const taskIds = offers.map((offer) => offer.taskId)

      tasks = await Task.find({
        $or: [{ _id: { $in: taskIds } }, { assignedTaskerId: req.user.userId }],
      })
        .populate("customerId", "fullName email rating")
        .sort({ createdAt: -1 })
    }

    // Get offer counts and user's offers for each task
    const tasksWithDetails = await Promise.all(
      tasks.map(async (task) => {
        const offerCount = await Offer.countDocuments({
          taskId: task._id,
          isPublic: true,
          status: { $ne: "withdrawn" },
        })
        const offers = await Offer.find({
          taskId: task._id,
          isPublic: true,
          status: { $ne: "withdrawn" },
        }).populate("taskerId", "fullName email rating")

        let userOffer = null
        if (req.user.userType === "tasker") {
          userOffer = await Offer.findOne({
            taskId: task._id,
            taskerId: req.user.userId,
          })
        }

        return {
          ...task.toObject(),
          offerCount,
          offers: req.user.userType === "customer" ? offers : [],
          userOffer,
        }
      }),
    )

    res.json({ tasks: tasksWithDetails })
  } catch (error) {
    console.error("Get my tasks error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get single task
app.get("/api/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("customerId", "fullName email rating verified memberSince bio")
      .populate("assignedTaskerId", "fullName email rating")

    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Increment view count
    await Task.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } })

    // Get offers for this task (only public offers that are not withdrawn)
    const offers = await Offer.find({
      taskId: req.params.id,
      isPublic: true,
      status: { $ne: "withdrawn" },
    }).populate("taskerId", "fullName email rating verified")

    // Get questions for this task
    const questions = await Question.find({ taskId: req.params.id })
      .populate("askerId", "fullName")
      .sort({ createdAt: -1 })

    res.json({
      task: {
        ...task.toObject(),
        views: task.views + 1,
      },
      offers,
      questions,
    })
  } catch (error) {
    console.error("Get task error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Update task
app.put("/api/tasks/:id", authenticateToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)

    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Check if user owns the task or is assigned to it
    if (task.customerId.toString() !== req.user.userId && task.assignedTaskerId?.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to update this task" })
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("customerId assignedTaskerId", "fullName email rating")

    res.json({
      message: "Task updated successfully",
      task: updatedTask,
    })
  } catch (error) {
    console.error("Update task error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Delete task
app.delete("/api/tasks/:id", authenticateToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)

    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Only task owner can delete
    if (task.customerId.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to delete this task" })
    }

    // Delete related offers, messages, and questions
    await Promise.all([
      Offer.deleteMany({ taskId: req.params.id }),
      Message.deleteMany({ taskId: req.params.id }),
      Question.deleteMany({ taskId: req.params.id }),
    ])

    await Task.findByIdAndDelete(req.params.id)

    res.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error("Delete task error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// OFFER ROUTES

// Create offer
app.post("/api/offers", authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== "tasker") {
      return res.status(403).json({ error: "Only taskers can create offers" })
    }

    const { taskId, amount, proposal, deliveryTime } = req.body

    // Check if task exists and is active
    const task = await Task.findById(taskId)
    if (!task || task.status !== "active") {
      return res.status(400).json({ error: "Task not found or not active" })
    }

    // Check if tasker already has an active offer for this task
    const existingOffer = await Offer.findOne({
      taskId,
      taskerId: req.user.userId,
      status: { $ne: "withdrawn" },
    })

    if (existingOffer) {
      return res.status(400).json({ error: "You already have an active offer for this task" })
    }

    const offer = new Offer({
      taskId,
      taskerId: req.user.userId,
      amount,
      proposal,
      deliveryTime,
      isPublic: true,
    })

    await offer.save()

    const populatedOffer = await Offer.findById(offer._id)
      .populate("taskerId", "fullName email rating verified")
      .populate("taskId", "title")

    res.status(201).json({
      message: "Offer created successfully",
      offer: populatedOffer,
    })
  } catch (error) {
    console.error("Create offer error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Withdraw offer
app.put("/api/offers/:id/withdraw", authenticateToken, async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id)

    if (!offer) {
      return res.status(404).json({ error: "Offer not found" })
    }

    // Check if user owns the offer
    if (offer.taskerId.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to withdraw this offer" })
    }

    // Can only withdraw pending offers
    if (offer.status !== "pending") {
      return res.status(400).json({ error: "Can only withdraw pending offers" })
    }

    offer.status = "withdrawn"
    offer.isPublic = false
    await offer.save()

    res.json({
      message: "Offer withdrawn successfully",
      offer,
    })
  } catch (error) {
    console.error("Withdraw offer error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Accept offer
app.put("/api/offers/:id/accept", authenticateToken, async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id).populate("taskId").populate("taskerId", "fullName email")

    if (!offer) {
      return res.status(404).json({ error: "Offer not found" })
    }

    // Check if user owns the task
    if (offer.taskId.customerId.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to accept this offer" })
    }

    // Update offer status
    offer.status = "accepted"
    await offer.save()

    // Update task
    await Task.findByIdAndUpdate(offer.taskId._id, {
      status: "in_progress",
      assignedTaskerId: offer.taskerId._id,
      acceptedOfferId: offer._id,
    })

    // Reject all other offers for this task
    await Offer.updateMany(
      {
        taskId: offer.taskId._id,
        _id: { $ne: offer._id },
      },
      { status: "rejected" },
    )

    res.json({
      message: "Offer accepted successfully",
      offer,
    })
  } catch (error) {
    console.error("Accept offer error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get user's offers
app.get("/api/offers/my-offers", authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== "tasker") {
      return res.status(403).json({ error: "Only taskers can view offers" })
    }

    const offers = await Offer.find({ taskerId: req.user.userId })
      .populate("taskId", "title status customerId")
      .populate({
        path: "taskId",
        populate: {
          path: "customerId",
          select: "fullName email",
        },
      })
      .sort({ createdAt: -1 })

    res.json({ offers })
  } catch (error) {
    console.error("Get my offers error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// QUESTION ROUTES

// Create question
app.post("/api/questions", authenticateToken, async (req, res) => {
  try {
    const { taskId, question } = req.body

    const task = await Task.findById(taskId)
    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    const newQuestion = new Question({
      taskId,
      askerId: req.user.userId,
      question,
    })

    await newQuestion.save()

    const populatedQuestion = await Question.findById(newQuestion._id).populate("askerId", "fullName")

    res.status(201).json({
      message: "Question posted successfully",
      question: populatedQuestion,
    })
  } catch (error) {
    console.error("Create question error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Answer question
app.put("/api/questions/:id/answer", authenticateToken, async (req, res) => {
  try {
    const { answer } = req.body

    const question = await Question.findById(req.params.id).populate("taskId")

    if (!question) {
      return res.status(404).json({ error: "Question not found" })
    }

    // Check if user owns the task
    if (question.taskId.customerId.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to answer this question" })
    }

    question.answer = answer
    question.answeredAt = new Date()
    await question.save()

    res.json({
      message: "Question answered successfully",
      question,
    })
  } catch (error) {
    console.error("Answer question error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// MESSAGE ROUTES

// Get messages for a task
app.get("/api/messages/:taskId", authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params

    // Verify user is part of this task
    const task = await Task.findById(taskId)
    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    if (task.customerId.toString() !== req.user.userId && task.assignedTaskerId?.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to view these messages" })
    }

    const messages = await Message.find({ taskId }).populate("senderId", "fullName").sort({ createdAt: 1 })

    res.json({ messages })
  } catch (error) {
    console.error("Get messages error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Send message
app.post("/api/messages", authenticateToken, async (req, res) => {
  try {
    const { taskId, receiverId, content, messageType = "text" } = req.body

    const task = await Task.findById(taskId)
    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Verify user is part of this task
    if (task.customerId.toString() !== req.user.userId && task.assignedTaskerId?.toString() !== req.user.userId) {
      return res.status(403).json({ error: "Not authorized to send messages for this task" })
    }

    const message = new Message({
      taskId,
      senderId: req.user.userId,
      receiverId,
      content,
      messageType,
    })

    await message.save()

    const populatedMessage = await Message.findById(message._id).populate("senderId", "fullName")

    res.status(201).json({
      message: "Message sent successfully",
      messageData: populatedMessage,
    })
  } catch (error) {
    console.error("Send message error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get conversations
app.get("/api/conversations", authenticateToken, async (req, res) => {
  try {
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: new mongoose.Types.ObjectId(req.user.userId) },
            { receiverId: new mongoose.Types.ObjectId(req.user.userId) },
          ],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: "$taskId",
          lastMessage: { $first: "$content" },
          lastMessageTime: { $first: "$createdAt" },
          participants: {
            $addToSet: {
              $cond: [{ $eq: ["$senderId", new mongoose.Types.ObjectId(req.user.userId)] }, "$receiverId", "$senderId"],
            },
          },
        },
      },
      {
        $lookup: {
          from: "tasks",
          localField: "_id",
          foreignField: "_id",
          as: "task",
        },
      },
      {
        $unwind: "$task",
      },
      {
        $lookup: {
          from: "users",
          localField: "participants",
          foreignField: "_id",
          as: "participantDetails",
        },
      },
    ])

    res.json({ conversations })
  } catch (error) {
    console.error("Get conversations error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

const PORT = 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
