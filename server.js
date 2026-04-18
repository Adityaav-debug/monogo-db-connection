const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

/* ------------------ DB CONNECTION ------------------ */
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log("✅ MongoDB Connected Successfully");
})
.catch((err) => {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
});

/* ------------------ SCHEMA ------------------ */
const userSchema = new mongoose.Schema({
    name: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const User = mongoose.model("User", userSchema);

/* ------------------ TEST ENDPOINT ------------------ */
app.get("/test", async (req, res) => {
    try {
        // Insert
        const newUser = await User.create({ name: "Test User" });

        // Fetch
        const users = await User.find();

        res.json({
            message: "Database working ✅",
            inserted: newUser,
            allUsers: users,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ------------------ SERVER ------------------ */
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

/* ------------------ GRACEFUL SHUTDOWN ------------------ */
process.on("SIGINT", async () => {
    console.log("🔻 Closing MongoDB connection...");
    await mongoose.connection.close();
    console.log("✅ MongoDB disconnected");
    process.exit(0);
});