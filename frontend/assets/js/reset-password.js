const form = document.getElementById("resetPasswordForm");

const error = document.getElementById("resetError");

const success = document.getElementById("resetSuccess");

const btn = document.getElementById("resetBtn");

const email = sessionStorage.getItem("otpEmail");

if (!email) {

    alert("Session expired.");

    window.location.href = "login.html";

}

form.addEventListener("submit", async e => {

    e.preventDefault();

    error.style.display = "none";

    success.style.display = "none";

    const password =
        document.getElementById("password").value;

    const confirm =
        document.getElementById("confirmPassword").value;

    if (password !== confirm) {

        error.innerText =
            "Passwords do not match.";

        error.style.display = "block";

        return;

    }

    btn.disabled = true;

    btn.innerText = "Updating...";

    try {

        const res = await fetch(

            "/api/auth/reset-password",

            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    email,

                    password

                })

            }

        );

        const data = await res.json();

        if (!res.ok) {

            error.innerText = data.message;

            error.style.display = "block";

            return;

        }

        success.innerText =
            "Password updated successfully.";

        success.style.display = "block";

        sessionStorage.removeItem("otpEmail");

        setTimeout(() => {

            window.location.href =
                "login.html";

        }, 1500);

    }

    catch {

        error.innerText =
            "Server Error";

        error.style.display = "block";

    }

    finally {

        btn.disabled = false;

        btn.innerText =
            "Update Password";

    }

});