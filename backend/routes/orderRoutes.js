const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

router.post("/create", async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.json({ message: "Order created successfully!" });

    } catch (err) {
        res.status(500).json({ error: "Order failed!" });
    }

});

router.get("/:userId", async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.params.userId });
        res.json(orders);


    } catch (err) {
        res.status(500).json({ error: "Failed to fetch orders" });
    }

});
module.exports = router;