const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    products: [{ productId: String, quantity: Number }],
    totalPrice: Number,
    createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Order", orderSchema);