// Contact page: show a thank-you message on submit (no backend call yet).

let form = document.getElementById("contactForm");
if (form) {
    let message = document.getElementById("formMessage");

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        fetch("/whoami")
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                let typedName = document.getElementById("name").value;
                let displayName;

                if (data.logged_in_as) {
                    displayName = data.logged_in_as;
                } else {
                    displayName = typedName;
                }

                message.textContent = "Thank you " + displayName;
                message.hidden = false;
            });
    });
}
