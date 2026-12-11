// Signup page: check passwords match, then submit the form to /signup.html.

let signupForm = document.getElementById("signupForm");
if (signupForm) {
    signupForm.addEventListener("submit", function (event) {
        event.preventDefault();
        let password = document.getElementById("password").value;
        let confPassword = document.getElementById("confPassword").value;
        let message = document.getElementById("signupMessage");

        if (password !== confPassword) {
            message.textContent = "Passwords do not match.";
            message.hidden = false;
            return;
        }

        fetch("/signup.html", {
            method: "POST",
            body: new FormData(signupForm)
        })
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                message.textContent = data.message;
                message.hidden = false;
            });
    });
}
