require("dotenv").config();

console.log("1. Program Started");

console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "Loaded" : "Missing");

const sendOTP = require("./services/emailService");

(async () => {
    try {
        console.log("2. Calling sendOTP...");
        await sendOTP("misterunknownking@gmail.com", "123456");
        console.log("3. Email sent successfully!");
    } catch (err) {
        console.error("4. Error:", err);
    }
})();