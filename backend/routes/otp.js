const express = require("express");
const router = express.Router();

const Otp = require("../models/Otp");
const sendOTP = require("../services/emailService");
console.log("✅ OTP Route Loaded");
// Send OTP
router.post("/send", async (req, res) => {
    try {

        const { email, purpose } = req.body;

        if (!email)
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });

        // Delete old OTP
        await Otp.deleteMany({ email, purpose });

        // Generate 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP
        await Otp.create({
            email,
            otp,
            purpose,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        // Send Email
        await sendOTP(email, otp);

        res.json({
            success: true,
            message: "OTP sent successfully."
        });

    } catch (err) {

    console.error("OTP Error:", err);

    res.status(500).json({
        success: false,
        message: err.message
    });

}
});


// Verify OTP
router.post("/verify", async (req, res) => {

    try {

        const { email, otp, purpose } = req.body;

        const record = await Otp.findOne({
            email,
            purpose
        });

        if (!record)
            return res.status(400).json({
                success: false,
                message: "OTP not found."
            });

        if (record.expiresAt < new Date()) {

            await record.deleteOne();

            return res.status(400).json({
                success: false,
                message: "OTP expired."
            });

        }

        if (record.otp !== otp) {

            record.attempts++;

            await record.save();

            return res.status(400).json({
                success: false,
                message: "Invalid OTP."
            });

        }

        await record.deleteOne();

        res.json({
            success: true,
            message: "OTP verified successfully."
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Verification failed."
        });

    }

});

module.exports = router;