const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

router.get("/add", async (req, res) => {
    try {
        const product = new Product({
            name: "Laptop",
            price: 2000,
            description: "10 Generation cori 7",
            image: "https://i.pinimg.com/1200x/0f/04/b2/0f04b2445c93f14a817e5b53d54d7e7a.jpg"

        });
        await product.save();
        res.send("Product added✅");
    } catch (err) {
        res.status(500).send("Error adding products");
    }

});

router.get("/", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        console.log("ERROR:", err);   // 👈 VERY IMPORTANT
        res.status(500).send("Error fetching products");
    }
});




module.exports = router;