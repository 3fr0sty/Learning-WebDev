// Workouts page: display and manage the user's workouts.

if (document.getElementById("workoutsApp")) {
    Vue.createApp({
        data() {
            return {
                workoutList: [
                    "Left day",
                    "Neck and eyelids",
                    "Glutes and right heel workout",
                    "Mega rest day"
                ],
                newWorkout: ""
            };
        },

        methods: {
            addWorkout() {
            }
        }
    }).mount("#workoutsApp");
}
