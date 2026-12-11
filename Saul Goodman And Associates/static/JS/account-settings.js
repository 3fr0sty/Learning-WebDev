// Account Settings page: load and update personal info.

let accountForm = document.getElementById("accountForm");
if (accountForm) {
    let accountMessage = document.getElementById("accountMessage");

    fetch("/account-information")
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            if (data.success) {
                document.getElementById("firstName").value = data.first_name;
                document.getElementById("lastName").value = data.last_name;
                document.getElementById("email").value = data.email;
            }
        });

    accountForm.addEventListener("submit", function (event) {
        event.preventDefault();
        fetch("/account-information", {
            method: "POST",
            body: new FormData(accountForm)
        })
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                accountMessage.textContent = data.message;
                accountMessage.hidden = false;

                if (data.success) {
                    let loginLink = document.getElementById("loginLink");
                    if (loginLink) {
                        loginLink.textContent = "Logged in as " + document.getElementById("email").value.trim().toLowerCase();
                    }
                }
            });
    });
}
