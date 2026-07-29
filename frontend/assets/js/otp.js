// =============================
// SmartBank OTP Verification
// =============================

const otpBoxes = document.querySelectorAll(".otp-box");
const otpForm = document.getElementById("otpForm");
const resendBtn = document.getElementById("resendBtn");
const countdown = document.getElementById("countdown");
const message = document.getElementById("otpMessage");
const emailLabel = document.getElementById("userEmail");

// type = login | register | admin
const params = new URLSearchParams(window.location.search);
const type = params.get("type");

// Email stored by login/register/admin-login page
const email = sessionStorage.getItem("otpEmail");

if (!email) {
    alert("Session expired.");
    window.location.href = "login.html";
}

emailLabel.innerText = email;

// =============================
// OTP BOX AUTO MOVE
// =============================

otpBoxes.forEach((box, index) => {

    box.addEventListener("input", e => {

        e.target.value = e.target.value.replace(/[^0-9]/g, "");

        if (box.value.length === 1 && index < otpBoxes.length - 1) {
            otpBoxes[index + 1].focus();
        }

    });

    box.addEventListener("keydown", e => {

        if (
            e.key === "Backspace" &&
            box.value === "" &&
            index > 0
        ) {
            otpBoxes[index - 1].focus();
        }

    });

});

// =============================
// PASTE OTP
// =============================

otpBoxes[0].addEventListener("paste", e => {

    e.preventDefault();

    const text = e.clipboardData
        .getData("text")
        .trim();

    if (!/^\d{6}$/.test(text)) return;

    text.split("").forEach((digit, i) => {
        otpBoxes[i].value = digit;
    });

    otpBoxes[5].focus();

});

// =============================
// TIMER
// =============================

let seconds = 300;

const timer = setInterval(() => {

    seconds--;

    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");

    countdown.innerText = `${min}:${sec}`;

    if (seconds <= 0) {

        clearInterval(timer);

        resendBtn.disabled = false;

        countdown.innerText = "Expired";

    }

}, 1000);

resendBtn.disabled = true;

// =============================
// VERIFY OTP
// =============================

otpForm.addEventListener("submit", async e => {

    e.preventDefault();

    const otp = [...otpBoxes]
        .map(x => x.value)
        .join("");

    if (otp.length !== 6) {

        message.innerText = "Enter complete OTP.";

        return;

    }

    let url = "";

    switch (type) {

case "register":
    url = "/api/auth/register/verify";
    break;

case "login":
    url = "/api/auth/login/verify";
    break;

case "admin":
    url = "/api/auth/login/verify";
    break;

case "forgot-password":
    url = "/api/auth/forgot-password/verify";
    break;

default:
    message.innerText = "Invalid request.";
    return;

}

    try {

        const res = await fetch(url, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

    email,
    otp,
    loginType: type === "admin" ? "admin" : "user"

})

        });

        const data = await res.json();

        if (!res.ok) {

            message.innerText = data.message;

            return;

        }

        // Save token if provided

        if (data.token) {

            localStorage.setItem("sb_token", data.token);

        }
        if (data.user) {

    localStorage.setItem(
        "sb_user",
        JSON.stringify(data.user)
    );

}

        sessionStorage.removeItem("otpEmail");

        if (type === "register") {

    alert("Registration Successful");

    window.location.href = "login.html";

}

else if (type === "login") {

    window.location.href = "dashboard.html";

}

else if (type === "forgot-password") {

    window.location.href = "reset-password.html";

}

else {

    window.location.href = "admin-dashboard.html";

}

    }

    catch (err) {

        console.error(err);

        message.innerText = "Server Error";

    }

});

// =============================
// RESEND OTP
// =============================

resendBtn.addEventListener("click", async () => {

    resendBtn.disabled = true;

    seconds = 300;

    try {

        let url = "";

        switch (type) {

    case "register":
        url = "/api/auth/resend-register-otp";
        break;

    case "login":
        url = "/api/auth/resend-login-otp";
        break;

    case "admin":
        url = "/api/admin/resend-login-otp";
        break;

    case "forgot-password":
        url = "/api/auth/forgot-password";
        break;

}

        const res = await fetch(url, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                email

            })

        });

        const data = await res.json();

        message.style.color = "#00ffaa";
        message.innerText = data.message;

    }

    catch {

        message.style.color = "red";
        message.innerText = "Unable to resend OTP.";

    }

});