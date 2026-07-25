const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
{
    email: {
        type: String,
        required: true
    },

    otp: {
        type: String,
        required: true
    },

    purpose: {
        type: String,
        enum: ["register", "login"],
        required: true
    },

    verified: {
        type: Boolean,
        default: false
    },

    expiresAt: {
        type: Date,
        required: true,
        expires: 0
    },

    attempts: {
        type: Number,
        default: 0
    },
    registrationData: {
    firstName: String,
    lastName: String,
    phone: String,
    password: String,
    accountType: String
},

},
{
    timestamps: true
});

otpSchema.index({ email: 1, purpose: 1 });

module.exports = mongoose.model("Otp", otpSchema);