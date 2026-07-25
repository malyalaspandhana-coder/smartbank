const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendOTP = async (email, otp) => {
    try {
        await transporter.sendMail({
            from: `"SmartBank" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "SmartBank OTP Verification",
            html: `
                <div style="font-family: Arial, sans-serif;">
                    <h2>SmartBank</h2>
                    <p>Your OTP for verification is:</p>
                    <h1 style="color:#2e86de; letter-spacing:5px;">${otp}</h1>
                    <p>This OTP is valid for <strong>5 minutes</strong>.</p>
                    <p>If you did not request this OTP, please ignore this email.</p>
                </div>
            `,
        });

        console.log("OTP email sent successfully.");
    } catch (error) {
        console.error("Error sending OTP:", error);
        throw error;
    }
};
async function sendFraudAlert(alert) {

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.ADMIN_EMAIL,
        subject: "🚨 SmartBank Fraud Alert",
        html: `
            <h2>Fraud Alert</h2>

            <p><b>User:</b> ${alert.userName}</p>

            <p><b>Email:</b> ${alert.email}</p>

            <p><b>Amount:</b> ₹${alert.amount}</p>

            <p><b>Risk Score:</b> ${alert.riskScore}</p>

            <p><b>Risk Level:</b> ${alert.riskLevel}</p>

            <p><b>Transaction ID:</b> ${alert.txnId}</p>

            <p><b>Triggered Rules:</b></p>

            <ul>
                ${alert.rules.map(r => `<li>${r.ruleName}</li>`).join("")}
            </ul>
        `
    };

    await transporter.sendMail(mailOptions);
}
async function sendDebitEmail(data) {

    const mailOptions = {

        from: process.env.EMAIL_USER,

        to: data.email,

        subject: "💳 Debit Transaction Alert",

        html: `

            <h2>SmartBank</h2>

            <p>Dear <b>${data.userName}</b>,</p>

            <p>Your account has been <span style="color:red;"><b>DEBITED</b></span>.</p>

            <table cellpadding="8">

                <tr>
                    <td><b>Amount</b></td>
                    <td>₹${data.amount}</td>
                </tr>

                <tr>
                    <td><b>Transferred To</b></td>
                    <td>${data.recipientName}</td>
                </tr>

                <tr>
                    <td><b>Available Balance</b></td>
                    <td>₹${data.balance}</td>
                </tr>

                <tr>
                    <td><b>Transaction ID</b></td>
                    <td>${data.txnId}</td>
                </tr>

            </table>

            <br>

            <p>If you did not perform this transaction, contact SmartBank immediately.</p>

        `

    };

    await transporter.sendMail(mailOptions);

}
async function sendCreditEmail(data) {

    const mailOptions = {

        from: process.env.EMAIL_USER,

        to: data.email,

        subject: "💰 Credit Transaction Alert",

        html: `

            <h2>SmartBank</h2>

            <p>Dear <b>${data.userName}</b>,</p>

            <p>Your account has been <span style="color:green;"><b>CREDITED</b></span>.</p>

            <table cellpadding="8">

                <tr>
                    <td><b>Amount</b></td>
                    <td>₹${data.amount}</td>
                </tr>

                <tr>
                    <td><b>Received From</b></td>
                    <td>${data.senderName}</td>
                </tr>

                <tr>
                    <td><b>Available Balance</b></td>
                    <td>₹${data.balance}</td>
                </tr>

                <tr>
                    <td><b>Transaction ID</b></td>
                    <td>${data.txnId}</td>
                </tr>

            </table>

            <br>

            <p>Thank you for using SmartBank.</p>

        `

    };

    await transporter.sendMail(mailOptions);

}

module.exports = {
    sendOTP,
    sendFraudAlert,
    sendDebitEmail,
    sendCreditEmail
};