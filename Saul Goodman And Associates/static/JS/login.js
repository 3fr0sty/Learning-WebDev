// Login page: submit email and password to /login.html.

const { createApp } = Vue;

createApp({
    data() {
        return {
            email: "",
            password: "",
            message: ""
        };
    },

    methods: {
        async login() {
            const formData = new FormData();
            formData.append("email", this.email);
            formData.append("password", this.password);

            const response = await fetch("/login.html", {
                method: "POST",
                body: formData
            });

            const data = await response.json();
            this.message = data.message;

            if (data.success) {
                window.location.href = "index.html";
            }
        }
    }
}).mount("#loginApp");
