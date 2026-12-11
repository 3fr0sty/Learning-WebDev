// About page: toggle the hidden video when the button is clicked.

let button = document.getElementById("testButton");
if (button) {
    button.addEventListener("click", function () {
        let video = document.getElementById("goodison");
        video.hidden = !video.hidden;
        if (video.hidden) {
            video.pause();
        }
    });
}
