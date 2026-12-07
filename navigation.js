
/* =================================
   NELIAN'S WORLD - SHARED NAVIGATION
================================= */

document.addEventListener("DOMContentLoaded", function () {

    const currentPage =
        window.location.pathname.split("/").pop().toLowerCase() ||
        "homepage.html";

    const navigationHTML = `
        <nav class="bottom-nav">

            <a href="homepage.html" data-page="homepage.html">
                <span>🏠</span>
                Home
            </a>

            <a href="games.html" data-page="games.html">
                <span>🎮</span>
                Games
            </a>

            <a href="memories.html" data-page="memories.html">
                <span>💌</span>
                Memories
            </a>

        </nav>
    `;

    // Prevent duplicate navigation
    if (document.querySelector(".bottom-nav")) {
        return;
    }

    // Add navigation to the page
    document.body.insertAdjacentHTML(
        "beforeend",
        navigationHTML
    );

    // Highlight the current page
    document.querySelectorAll(".bottom-nav a").forEach(link => {

        if (link.dataset.page === currentPage) {
            link.classList.add("active");
        }

    });

});
