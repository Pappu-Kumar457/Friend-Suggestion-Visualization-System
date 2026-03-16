require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const ejs = require("ejs");
const fs = require("fs");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());

// Database connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Models
const User = require("./models/User");

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const uploadsDir = path.join(__dirname, "public/uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({ storage });

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req.headers.authorization?.split(" ")[1] ||
      req.query.token;

    if (!token) {
      if (req.path.startsWith("/api")) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: No token provided",
        });
      }
      return res.redirect("/?error=unauthorized");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      res.clearCookie("token");
      if (req.path.startsWith("/api")) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }
      return res.redirect("/?error=user_not_found");
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Authentication error:", err);
    res.clearCookie("token");
    if (req.path.startsWith("/api")) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
    return res.redirect("/?error=invalid_token");
  }
};

// Routes
app.get("/", (req, res) => {
  if (req.cookies?.token) return res.redirect("/home");

  const error = req.query.error;
  let errorMessage = "";

  if (error === "unauthorized") errorMessage = "Please login to continue";
  else if (error === "invalid_token")
    errorMessage = "Session expired, please login again";

  res.render("index", { error: errorMessage });
});

// Auth routes
app.post("/api/signup", upload.single("profilePic"), async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already in use",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      profilePicture: req.file
        ? `/uploads/${req.file.filename}`
        : "https://api.dicebear.com/7.x/personas/svg",
    });

    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 86400000,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      redirect: "/home",
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        profilePicture: newUser.profilePicture,
      },
    });
  } catch (err) {
    console.error("Signup error:", err);
    if (req.file) fs.unlink(path.join(uploadsDir, req.file.filename), () => {});
    res.status(500).json({
      success: false,
      message: "Server error during signup",
    });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 86400000,
    });

    res.json({
      success: true,
      redirect: "/home",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePicture: user.profilePicture,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
});

app.get("/api/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.json({ success: true });
});

// Add this route to server.js
app.get("/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "friends",
        select: "firstName lastName profilePicture email",
      })
      .exec();

    const processedUser = {
      ...user.toObject(),
      profilePicture: user.profilePicture
        ? user.profilePicture.startsWith("http")
          ? user.profilePicture
          : `${req.protocol}://${req.get("host")}${user.profilePicture}`
        : `https://api.dicebear.com/7.x/personas/svg?seed=${user._id}`,
      friends: user.friends.map((friend) => ({
        ...friend.toObject(),
        profilePicture: friend.profilePicture
          ? friend.profilePicture.startsWith("http")
            ? friend.profilePicture
            : `${req.protocol}://${req.get("host")}${friend.profilePicture}`
          : `https://api.dicebear.com/7.x/personas/svg?seed=${friend._id}`,
      })),
    };

    res.render("profile", {
      user: processedUser,
    });
  } catch (err) {
    console.error("Profile route error:", err);
    res.clearCookie("token");
    res.redirect("/?error=server_error");
  }
});

// Add this route to server.js
app.delete("/api/remove-friend/:friendId", authenticate, async (req, res) => {
  try {
    const { friendId } = req.params;
    const userId = req.user._id;

    // Remove friend from both users
    await User.findByIdAndUpdate(userId, {
      $pull: { friends: friendId },
    });

    await User.findByIdAndUpdate(friendId, {
      $pull: { friends: userId },
    });

    res.json({ success: true, message: "Friend removed successfully" });
  } catch (err) {
    console.error("Error removing friend:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to remove friend" });
  }
});

// Protected routes
app.get("/home", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "friends",
        select: "firstName lastName profilePicture email",
      })
      .populate({
        path: "receivedRequests",
        select: "firstName lastName profilePicture email",
      })
      .exec();

    const processedUser = {
      ...user.toObject(),
      profilePicture: user.profilePicture
        ? user.profilePicture.startsWith("http")
          ? user.profilePicture
          : `${req.protocol}://${req.get("host")}${user.profilePicture}`
        : `https://api.dicebear.com/7.x/personas/svg?seed=${user._id}`,
      friends: user.friends.map((friend) => ({
        ...friend.toObject(),
        profilePicture: friend.profilePicture
          ? friend.profilePicture.startsWith("http")
            ? friend.profilePicture
            : `${req.protocol}://${req.get("host")}${friend.profilePicture}`
          : `https://api.dicebear.com/7.x/personas/svg?seed=${friend._id}`,
      })),
      receivedRequests: user.receivedRequests.map((request) => ({
        ...request.toObject(),
        profilePicture: request.profilePicture
          ? request.profilePicture.startsWith("http")
            ? request.profilePicture
            : `${req.protocol}://${req.get("host")}${request.profilePicture}`
          : `https://api.dicebear.com/7.x/personas/svg?seed=${request._id}`,
      })),
    };

    const { mutualConnections, generalRecommendations } =
      await getRecommendedFriends(req.user._id);

    res.render("home", {
      user: processedUser,
      mutualConnections: mutualConnections || [],
      generalRecommendations: generalRecommendations || [],
      receivedRequests: processedUser.receivedRequests || [],
    });
  } catch (err) {
    console.error("Home route error:", err);
    res.clearCookie("token");
    res.redirect("/?error=server_error");
  }
});

// Friend system routes
app.post("/api/send-friend-request/:userId", authenticate, async (req, res) => {
  try {
    console.log(
      "Received friend request from:",
      req.user._id,
      "to:",
      req.params.userId
    );

    const { userId } = req.params;
    const currentUserId = req.user._id;

    // Validate target user exists
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      console.log("Target user not found:", userId);
      return res.status(404).json({ message: "User not found" });
    }

    // Check if already friends
    if (req.user.friends.includes(userId)) {
      console.log("Users are already friends");
      return res.status(400).json({ message: "Already friends" });
    }

    // Check if request already sent
    if (req.user.sentRequests.includes(userId)) {
      console.log("Request already sent");
      return res.status(400).json({ message: "Request already sent" });
    }

    // Check if request already received
    if (req.user.receivedRequests.includes(userId)) {
      console.log("Request already received from this user");
      return res.status(400).json({
        message: "This user has already sent you a request",
      });
    }

    // Update both users
    await User.findByIdAndUpdate(currentUserId, {
      $addToSet: { sentRequests: userId },
    });

    await User.findByIdAndUpdate(userId, {
      $addToSet: { receivedRequests: currentUserId },
    });

    console.log("Friend request successfully processed");
    res.json({
      success: true,
      message: "Friend request sent",
      sentRequestId: userId,
    });
  } catch (err) {
    console.error("Friend request processing error:", err);
    res.status(500).json({
      success: false,
      message: "Server error while sending friend request",
      error: err.message,
    });
  }
});

app.post(
  "/api/accept-friend-request/:userId",
  authenticate,
  async (req, res) => {
    try {
      const { userId } = req.params;

      if (!req.user.receivedRequests.includes(userId)) {
        return res
          .status(400)
          .json({ message: "No pending request from this user" });
      }

      await User.findByIdAndUpdate(req.user._id, {
        $pull: { receivedRequests: userId },
        $addToSet: { friends: userId },
      });

      await User.findByIdAndUpdate(userId, {
        $pull: { sentRequests: req.user._id },
        $addToSet: { friends: req.user._id },
      });

      res.json({ message: "Friend request accepted" });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }
);

app.post(
  "/api/reject-friend-request/:userId",
  authenticate,
  async (req, res) => {
    try {
      const { userId } = req.params;

      if (!req.user.receivedRequests.includes(userId)) {
        return res
          .status(400)
          .json({ message: "No pending request from this user" });
      }

      await User.findByIdAndUpdate(req.user._id, {
        $pull: { receivedRequests: userId },
      });

      await User.findByIdAndUpdate(userId, {
        $pull: { sentRequests: req.user._id },
      });

      res.json({ message: "Friend request rejected" });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }
);

// Search and recommendations
app.get("/api/users/search", authenticate, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.status(400).json({ message: "Search query too short" });
    }

    const users = await User.find({
      $or: [
        { firstName: { $regex: q, $options: "i" } },
        { lastName: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ],
      _id: { $ne: req.user._id },
    }).limit(10);

    const results = users.map((user) => ({
      ...user.toObject(),
      isFriend: req.user.friends.includes(user._id),
    }));

    res.json(results);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ message: "Server error during search" });
  }
});

app.get("/api/users/recommended", authenticate, async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const limit = 10;
    const skip = (page - 1) * limit;

    const users = await User.find({
      _id: {
        $ne: req.user._id,
        $nin: req.user.friends,
      },
    })
      .skip(skip)
      .limit(limit);

    res.json(users);
  } catch (err) {
    console.error("Recommended users error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Helper functions
async function getRecommendedFriends(userId) {
  try {
    const currentUser = await User.findById(userId)
      .populate({
        path: "friends",
        select: "_id friends",
      })
      .exec();

    // If user has no friends, return empty array for mutual connections
    if (currentUser.friends.length === 0) {
      return {
        mutualConnections: [],
        generalRecommendations: await User.find({
          _id: { $ne: userId },
        })
          .select("firstName lastName profilePicture friends")
          .limit(10)
          .lean(),
      };
    }

    // Get friends of friends (mutual connections)
    const friendIds = currentUser.friends.map((f) => f._id);
    const friendsOfFriends = await User.find({
      _id: { $ne: userId, $nin: friendIds },
      friends: { $in: friendIds },
    })
      .select("firstName lastName profilePicture friends")
      .lean();

    // Calculate mutual friends count
    const mutualConnections = friendsOfFriends.map((otherUser) => {
      const mutualFriends = currentUser.friends.filter((friend) =>
        otherUser.friends.some((f) => f.equals(friend._id))
      ).length;

      return {
        ...otherUser,
        mutualFriends,
        profilePicture:
          otherUser.profilePicture ||
          `https://api.dicebear.com/7.x/personas/svg?seed=${otherUser._id}`,
      };
    });

    // Get general recommendations (not mutual connections)
    const generalRecommendations = await User.find({
      _id: {
        $ne: userId,
        $nin: [...friendIds, ...mutualConnections.map((m) => m._id)],
      },
    })
      .select("firstName lastName profilePicture friends")
      .limit(10)
      .lean();

    return {
      mutualConnections,
      generalRecommendations: generalRecommendations.map((user) => ({
        ...user,
        profilePicture:
          user.profilePicture ||
          `https://api.dicebear.com/7.x/personas/svg?seed=${user._id}`,
      })),
    };
  } catch (err) {
    console.error("Error getting recommended friends:", err);
    return { mutualConnections: [], generalRecommendations: [] };
  }
}

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(
    `Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:5000"}`
  );
});
