const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const User = require("../models/User");

router.post("/", async (req, res) => {
    try {
        const { userId, name, price, description, image } = req.body;

        if (!userId) {
            return res.status(401).json({ error: "Login required" });
        }

        if (!name || price === undefined || price === null || Number(price) < 0) {
            return res.status(400).json({ error: "Name and valid price are required" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({ error: "Invalid user" });
        }

        const product = new Product({
            name: String(name).trim(),
            price: Number(price),
            description: description ? String(description).trim() : "",
            image: image ? String(image).trim() : "",
            createdBy: userId
        });

        await product.save();

        res.status(201).json({
            message: "Product uploaded successfully",
            product
        });
    } catch (err) {
        console.log("PRODUCT CREATE ERROR:", err);
        res.status(500).json({ error: "Error uploading product" });
    }
});

router.delete("/:productId", async (req, res) => {
    try {
        const { userId } = req.body;
        const { productId } = req.params;

        if (!userId) {
            return res.status(401).json({ error: "Login required" });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        if (product.createdBy !== userId) {
            return res.status(403).json({ error: "You can only delete your own products" });
        }

        await Product.findByIdAndDelete(productId);

        res.json({ message: "Product deleted successfully" });
    } catch (err) {
        console.log("PRODUCT DELETE ERROR:", err);
        res.status(500).json({ error: "Error deleting product" });
    }
});

router.delete("/", async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(401).json({ error: "Login required" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({ error: "Invalid user" });
        }

        const result = await Product.deleteMany({});

        res.json({
            message: "All products deleted successfully",
            deletedCount: result.deletedCount || 0
        });
    } catch (err) {
        console.log("PRODUCT BULK DELETE ERROR:", err);
        res.status(500).json({ error: "Error deleting products" });
    }
});

router.get("/", async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        console.log("ERROR:", err);   // 👈 VERY IMPORTANT
        res.status(500).json({ error: "Error fetching products" });
    }
});




module.exports = router;