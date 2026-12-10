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
