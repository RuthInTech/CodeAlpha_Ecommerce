const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");

// REGISTER
router.post("/register", async (req, res) => {
    try {
        console.log("Register request:", req.body); // debug

        const username = (req.body.username || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const { password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: "All fields required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Email already registered!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.json({ message: "User registered successfully!" });

    } catch (error) {
        console.log("REGISTER ERROR:", error);
        if (error && error.code === 11000) {
            return res.status(400).json({ error: "Email already registered!" });
        }
        res.status(500).json({ error: "Registration failed!" });
    }
});


// LOGIN
router.post("/login", async (req, res) => {
    try {
        console.log("Login request:", req.body); // debug

        const email = (req.body.email || "").trim().toLowerCase();
        const { password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password required" });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ error: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ error: "Invalid password" });
        }

        res.json({
            message: "Login successful!",
            userId: user._id
        });

    } catch (error) {
        console.log("LOGIN ERROR:", error);
        res.status(500).json({ error: "Login failed!" });
    }
});

module.exports = router;
