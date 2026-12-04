const { createApp } = Vue;
const membershipFromURL = new URLSearchParams(window.location.search).get("membership");
const validMemberships = ["basic", "gold", "platinum"];

createApp({
    data() {
        return {
            membership: validMemberships.includes(membershipFromURL) ? membershipFromURL : ""
        };
    },
}).mount(".checkout-form")