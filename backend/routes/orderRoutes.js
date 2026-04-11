const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

const createOrder = async (req, res) => {
    try {
        const { userId, products, totalPrice } = req.body;

        if (!userId) {
            return res.status(400).json({ error: "User is required" });
        }

        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).json({ error: "Cart is empty" });
        }

        const newOrder = new Order({
            userId,
            products,
            totalPrice: Number(totalPrice) || 0
        });

        await newOrder.save();
        res.json({ message: "Order created successfully!" });

    } catch (err) {
        console.log("ORDER CREATE ERROR:", err);
        res.status(500).json({ error: "Order failed!" });
    }

};

router.post("/", createOrder);
router.post("/create", createOrder);

router.get("/:userId", async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.params.userId });
        res.json(orders);


    } catch (err) {
        res.status(500).json({ error: "Failed to fetch orders" });
    }

});
module.exports = router;