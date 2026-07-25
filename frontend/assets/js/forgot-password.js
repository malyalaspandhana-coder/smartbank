const API_BASE = "http://localhost:5000/api";

const form = document.getElementById("forgotPasswordForm");
const errorBox = document.getElementById("forgotError");
const successBox = document.getElementById("forgotSuccess");
const btn = document.getElementById("sendOtpBtn");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    errorBox.style.display = "none";
    successBox.style.display = "none";

    const email = document.getElementById("email").value.trim();

    if (!email) {
        errorBox.textContent = "Please enter your email.";
        errorBox.style.display = "block";
        return;
    }

    btn.disabled = true;
    btn.textContent = "Sending OTP...";

    try {

        const res = await fetch(`${API_BASE}/auth/forgot-password`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email
            })

        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message);
        }

        successBox.textContent = data.message;
        successBox.style.display = "block";

        sessionStorage.setItem("otpEmail", email);
        sessionStorage.setItem("otpType", "forgot-password");

        setTimeout(() => {

            window.location.href =
                "otp.html?type=forgot-password";

        }, 1000);

    }

    catch (err) {

        errorBox.textContent =
            err.message || "Something went wrong.";

        errorBox.style.display = "block";

    }

    finally {

        btn.disabled = false;
        btn.textContent = "Send OTP";

    }

});