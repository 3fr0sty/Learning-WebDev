// Shared navbar behavior: logged-in links, sign out, welcome message, and mobile menu.

// --- Show Workouts & Account Settings links when logged in ---
if (document.getElementById("navbar")) {
    Vue.createApp({
        data() {
            return {
                username: null
            };
        },

        async mounted() {
            const response = await fetch("/whoami");
            const data = await response.json();
            this.username = data.logged_in_as;
        }
    }).mount("#navbar");
}

// --- Show logged-in status in the navbar (and welcome message on the home page) ---
let loginLink = document.getElementById("loginLink");
let signupItem = document.getElementById("signupItem");
let signOutItem = document.getElementById("signOutItem");
let welcomeMessage = document.getElementById("welcomeMessage");

if (loginLink) {
    fetch("/whoami")
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            if (data.logged_in_as) {
                let user = data.logged_in_as;
                loginLink.textContent = "Logged in as " + user;

                if (signOutItem) {
                    signOutItem.hidden = false;
                }
                if (signupItem) {
                    signupItem.hidden = true;
                }
                if (welcomeMessage) {
                    welcomeMessage.textContent = "Welcome, " + (data.first_name || user);
                    welcomeMessage.hidden = false;
                }
            }
        });
}

// --- Sign out buttons: end the session and go back to the home page ---
let signOutButtons = document.querySelectorAll("#signOut, #signOutAlreadyLoggedIn");
signOutButtons.forEach(function (signOutButton) {
    signOutButton.addEventListener("click", function (event) {
        event.preventDefault();
        fetch("/signout")
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                if (data.sign_out_success) {
                    window.location.href = "index.html";
                }
            });
    });
});

// --- Mobile menu: open and close the nav from the menu button ---
// On phones the nav is hidden by CSS until the button adds the "open" class.
let menuButton = document.querySelector(".menu-toggle");
let nav = document.getElementById("navbar");

if (menuButton && nav) {
    function setMenuOpen(isOpen) {
        nav.classList.toggle("open", isOpen);
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    }

    menuButton.addEventListener("click", function () {
        setMenuOpen(!nav.classList.contains("open"));
    });

    // Close the menu with the Escape key, as keyboard users expect.
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            setMenuOpen(false);
        }
    });
}
