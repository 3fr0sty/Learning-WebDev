// Checkout page: pre-select the membership from the URL and check login before checkout.

const { createApp } = Vue;
const membershipFromURL = new URLSearchParams(window.location.search).get("membership");
const validMemberships = ["basic", "gold", "platinum"];

createApp({
    data() {
        return {
            membership: validMemberships.includes(membershipFromURL) ? membershipFromURL : ""
        };
    },

    methods: {
        handleCheckout() {
            fetch("/whoami")
                .then((response) => {
                    return response.json();
                })
                .then((data) => {
                    if (data.logged_in_as) {
                        let user = data.logged_in_as;
                        alert(
                            "Thank you for your purchase, " +
                            (data.first_name || user) +
                            "! You have successfully checked out the " +
                            this.membership +
                            " membership."
                        );
                    } else {
                        alert("You must be logged in to proceed with the checkout.");
                        window.location.href = "login.html";
                    }
                });
        }
    }
}).mount(".checkout-form");
