const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
    });

    console.log("Connected to MongoDB");
};

module.exports = connectDB;
