
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected Successfully"))
.catch(err => console.log(err));

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const User = mongoose.model("User", userSchema);

// Study Session Schema
const studySessionSchema = new mongoose.Schema({
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    studyDate: { type: Date, required: true },
    duration: { type: Number, required: true, min: 1 },
    reminderTime: { type: String, required: true },
    status: {
        type: String,
        enum: ["Pending", "Completed"],
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
});

const StudySession = mongoose.model("StudySession", studySessionSchema);

// Register API
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Login API
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// JWT Authentication
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Please login."
        });
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// Add Study Session
app.post("/sessions", verifyToken, async (req, res) => {
    try {
        const session = new StudySession({
            ...req.body,
            user: req.user.id
        });

        await session.save();

        res.status(201).json({
            message: "Study session added successfully",
            session
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get All Study Sessions
app.get("/sessions", verifyToken, async (req, res) => {
    try {
        const sessions = await StudySession.find({
            user: req.user.id
        });

        res.json(sessions);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get Single Study Session
app.get("/sessions/:id", verifyToken, async (req, res) => {
    try {
        const session = await StudySession.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.json(session);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update Study Session
app.put("/sessions/:id", verifyToken, async (req, res) => {
    try {
        const session = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!session) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.json({
            message: "Study session updated successfully",
            session
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete Study Session
app.delete("/sessions/:id", verifyToken, async (req, res) => {
    try {
        const session = await StudySession.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                message: "Study session not found"
            });
        }

        res.json({
            message: "Study session deleted successfully"
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Home Route
app.get("/", (req, res) => {
    res.send("Smart Study Planner Backend Running!");
});

// Server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
