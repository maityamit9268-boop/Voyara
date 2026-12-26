let destinations = [];
let displayedDestinations = [];
let currentIndex = 0;

async function loadDestinations() {
    try {
        const response = await fetch("../DataBase/destination.json");

        if (!response.ok) {
            throw new Error("Failed to load destination data");
        }

        destinations = await response.json();

        console.log("Destinations loaded:", destinations);

        // Initialise homepage features
        renderCarousel();

        const popularDestinations = destinations.filter(
            destination => destination.isPopular
        );

        const shuffledPopular = shuffleDestinations(popularDestinations);

        displayedDestinations = shuffledPopular.slice(0, 5);

        renderDestinations(displayedDestinations);

    } catch (error) {
        console.error(error);
    }
}


let previousCard = document.getElementById("previous-card");
let activeCard = document.getElementById("active-card");
let nextCard = document.getElementById("next-card");
const cardsContainer = document.querySelector(".cards-container");




let isAnimating = false;

function updateCard(card, destination) {
    card.querySelector("h3").textContent = destination.name;
    card.querySelector("p").textContent = destination.shortDesc;
    card.querySelector("img").src = destination.images.thumbnail;

     card.dataset.destinationId = destination.id;
}

function renderCarousel() {
    const previousIndex =
        (currentIndex - 1 + destinations.length) % destinations.length;

    const nextIndex =
        (currentIndex + 1) % destinations.length;

    updateCard(previousCard, destinations[previousIndex]);
    updateCard(activeCard, destinations[currentIndex]);
    updateCard(nextCard, destinations[nextIndex]);
}



function animateCarousel(direction) {

    if (destinations.length < 2) return;

    if (isAnimating) return;

    isAnimating = true;

    // Store the original positions
    const firstPositions = new Map();

    [previousCard, activeCard, nextCard].forEach(card => {
        firstPositions.set(card, card.getBoundingClientRect());
    });

    // Keep track of the card that will enter the carousel
    let enteringCard;

    // Update the destination index
    if (direction === "next") {

        currentIndex = (currentIndex + 1) % destinations.length;

        enteringCard = previousCard;

        cardsContainer.appendChild(previousCard);

        const oldPrevious = previousCard;
        previousCard = activeCard;
        activeCard = nextCard;
        nextCard = oldPrevious;

    } else {

        currentIndex =
            (currentIndex - 1 + destinations.length) % destinations.length;

        enteringCard = nextCard;

        cardsContainer.insertBefore(nextCard, previousCard);

        const oldNext = nextCard;
        nextCard = activeCard;
        activeCard = previousCard;
        previousCard = oldNext;
    }

    // Update card classes
    previousCard.className = "cards previous-card";
    activeCard.className = "cards active-card";
    nextCard.className = "cards next-card";

    // Update destination content
    renderCarousel();

    if (window.matchMedia("(max-width: 767.98px)").matches) {
        [previousCard, activeCard, nextCard].forEach(card => {
            card.style.transition = "";
            card.style.transform = "";
        });

        const animationClass = direction === "next"
            ? "carousel-slide-next"
            : "carousel-slide-previous";

        activeCard.classList.remove("carousel-slide-next", "carousel-slide-previous");
        void activeCard.offsetWidth;
        activeCard.classList.add(animationClass);

        setTimeout(() => {
            activeCard.classList.remove(animationClass);
            isAnimating = false;
        }, 350);
        return;
    }

    // Capture the new positions
    const lastPositions = new Map();

    [previousCard, activeCard, nextCard].forEach(card => {
        lastPositions.set(card, card.getBoundingClientRect());
    });

    // Calculate the entering card's starting position
    const containerRect = cardsContainer.getBoundingClientRect();

    // Apply inverse transforms
    [previousCard, activeCard, nextCard].forEach(card => {

        const first = firstPositions.get(card);
        const last = lastPositions.get(card);

        let moveX = first.left - last.left;
        let moveY = first.top - last.top;

        // Give the recycled card a new entry position
        if (card === enteringCard) {

            if (direction === "next") {
                moveX = containerRect.right - last.left + 30;
            } else {
                moveX = containerRect.left - last.right - 30;
            }
        }

        card.style.transition = "none";
        card.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });

    // Start the animation
    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            [previousCard, activeCard, nextCard].forEach(card => {

                // card.style.transition =
                //     "transform 0.5s ease, width 0.5s ease, height 0.5s ease";
                card.style.transition =
                    "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), width 0.7s ease, height 0.7s ease";

                card.style.transform = "translate(0, 0)";
            });

        });

    });

    // Clean up after animation
    setTimeout(() => {

        [previousCard, activeCard, nextCard].forEach(card => {
            card.style.transition = "";
            card.style.transform = "";
        });

        isAnimating = false;

    }, 750);
}

function nextSlide() {
    animateCarousel("next");
}

function previousSlide() {
    animateCarousel("previous");
}

[previousCard, activeCard, nextCard].forEach(card => {

    card.addEventListener("click", () => {

        const destinationId = card.dataset.destinationId;

        if (!destinationId) return;

        window.location.href =
            `destination.html?id=${destinationId}`;

    });

});

const previousButton = document.getElementById("previous-image");
const nextButton = document.getElementById("next-image");

previousButton.addEventListener("click", previousSlide);

nextButton.addEventListener("click", nextSlide)

setInterval(() => {
    if (
        !isAnimating &&
        !document.querySelector(".explore-overlay.is-open, .about-overlay.is-open")
    ) {
        nextSlide();
    }
}, 5000);

const questions = document.querySelectorAll(".questions");

questions.forEach(question => {
    question.addEventListener("click", () => {
        const answer = question.nextElementSibling;
        document.querySelectorAll(".answers").forEach(item => {
            if (item !== answer) {
                item.classList.remove("active");
            }
        });

        answer.classList.toggle("active");
    });
});

const exploreButton = document.querySelector(".explore-btn");
const exploreOverlay = document.querySelector(".explore-overlay");
const explorePopup = document.querySelector(".explore-popup");
const popupBackButton = document.querySelector(".popup-back");
const aboutButton = document.querySelector(".about-btn");
const aboutOverlay = document.querySelector(".about-overlay");
const aboutCloseButton = document.querySelector(".about-close");
const footerExploreLink = document.querySelector(".footer-explore");
const footerAboutLink = document.querySelector(".footer-about");
const heroSection = document.querySelector("#hero");
let aboutReturnFocus = aboutButton;

function openExplorePopup() {
    exploreOverlay.classList.add("is-open");
}

function closeExplorePopup() {
    exploreOverlay.classList.remove("is-open");
}

document.querySelectorAll('.redirect a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const target = document.querySelector(link.getAttribute("href"));

        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
    });
});

exploreButton.addEventListener("click", () => {
    openExplorePopup();
});

popupBackButton.addEventListener("click", () => {
    closeExplorePopup();
});

footerExploreLink.addEventListener("click", event => {
    event.preventDefault();
    heroSection.scrollIntoView({ behavior: "smooth" });
    openExplorePopup();
});

function closeAboutDialog() {
    aboutOverlay.classList.remove("is-open");
    aboutReturnFocus.focus();
}

function openAboutDialog(trigger) {
    aboutReturnFocus = trigger;
    aboutOverlay.classList.add("is-open");
    aboutCloseButton.focus();
}

aboutButton.addEventListener("click", () => {
    openAboutDialog(aboutButton);
});

footerAboutLink.addEventListener("click", event => {
    event.preventDefault();
    openAboutDialog(footerAboutLink);
});

aboutCloseButton.addEventListener("click", closeAboutDialog);

document.addEventListener("click", (event) => {
    if (event.target === exploreOverlay) {
        closeExplorePopup();
    }

    if (event.target === aboutOverlay) {
        closeAboutDialog();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeExplorePopup();
        if (aboutOverlay.classList.contains("is-open")) {
            closeAboutDialog();
        }
    }
})

const requestedDialog = new URLSearchParams(window.location.search).get("dialog");

if (requestedDialog === "explore") {
    heroSection.scrollIntoView({ behavior: "smooth" });
    openExplorePopup();
} else if (requestedDialog === "about") {
    openAboutDialog(footerAboutLink);
}

const destinationList = document.querySelector(".destination-list");
const destinationTemplate = document.querySelector("#destination-template");
const noResultsMessage = document.querySelector(".no-results");
const popularSpotsHeading = document.querySelector(".popular-spots h2");



function shuffleDestinations(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const randomIndex = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[randomIndex]] =
            [shuffled[randomIndex], shuffled[i]];
    }

    return shuffled;
}

function renderDestinations(destinationArray) {

    // Remove previously generated cards
    destinationList.querySelectorAll(".destination-item").forEach(card => {
        card.remove();
    });

    // Generate cards for the new array
    destinationArray.forEach(destination => {

        const card = destinationTemplate.content.cloneNode(true);

        const image = card.querySelector(".destination-image");
        const name = card.querySelector(".destination-name");
        const location = card.querySelector(".destination-location");

        image.src = destination.images.thumbnail;
        image.alt = destination.name;

        name.textContent = destination.name;

        location.querySelector("span").textContent =
            `${destination.location.city}, ${destination.location.state}`;

        const destinationItem = card.querySelector(".destination-item");
        destinationItem.addEventListener("click", () => {
            window.location.href = `destination.html?id=${destination.id}`;


        });

        destinationList.appendChild(card);

    });

    noResultsMessage.hidden = destinationArray.length > 0;
}

const searchInput = document.querySelector(".search-input input");

function updateDestinationSearch() {

    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm === "") {
        popularSpotsHeading.textContent = "Popular spots";
        renderDestinations(displayedDestinations);
        return;
    }

    popularSpotsHeading.textContent =
        `Showing results for "${searchInput.value.trim()}"`;

    const matchingDestinations = destinations.filter(destination => {
        return destination.name.toLowerCase().includes(searchTerm) ||
            destination.location.city.toLowerCase().includes(searchTerm);
    });

    renderDestinations(matchingDestinations);

}

searchInput.addEventListener("input", updateDestinationSearch);

const searchBtn = document.querySelector(".search-btn");

searchBtn.addEventListener("click", () => {

    const searchTerm = searchInput.value
        .toLowerCase()
        .replace(/\s/g, "");

    if (searchTerm === "") return;

    const destination = destinations.find(destination => {
        return destination.name
            .toLowerCase()
            .replace(/\s/g, "") === searchTerm;
    });

    const city = destinations.find(destination => {
        return destination.location.city
            .toLowerCase()
            .replace(/\s/g, "") === searchTerm;
    });

    if (destination) {
        window.location.href =
            `destination.html?id=${destination.id}`;
    }

    if (city) {
        window.location.href = `search.html?id=${encodeURIComponent(searchTerm)}`;
    }

});

searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
         event.preventDefault(); 
         searchBtn.click();
    }
});

const clear = document.querySelector(".clear");

clear.addEventListener("click", () => {
    searchInput.value = "";
    updateDestinationSearch();
});


loadDestinations();

const scrollButton = document.querySelector(".scroll");
const popularDestinations = document.querySelector(".popular-destinations");

scrollButton.addEventListener("click", () => {
    popularDestinations.scrollIntoView({ behavior: "smooth" });
});