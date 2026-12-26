const params = new URLSearchParams(window.location.search);
const searchTerm = params.get("id");
const back = document.querySelector(".back");
const input = document.querySelector("#dest-search");
const clearSearch = document.querySelector(".clear-search")
const searchButton = document.querySelector(".search-btn");
const searchSuggestions = document.querySelector(".search-suggestions");
const suggestionList = document.querySelector(".suggestion-list");
const suggestionHeading = document.querySelector(".suggestion-heading");
const suggestionNoResults = document.querySelector(".suggestion-no-results");
const suggestionTemplate = document.querySelector("#suggestions-template");
const pageResults = document.querySelector(".page-results");
const resultsHeading = document.querySelector(".page-results .showingResultsFor");
const resultsContainer = document.querySelector(".results-container");
const pageNoResults = document.querySelector(".page-no-results");
const resultsTemplate = document.querySelector("#results-template");
let destinations = [];

function renderSearchSuggestions() {
    const query = input.value.trim();

    if (!query) {
        searchSuggestions.hidden = true;
        suggestionHeading.textContent = "";
        suggestionList.replaceChildren();
        suggestionNoResults.hidden = true;
        return;
    }

    searchSuggestions.hidden = false;
    suggestionHeading.textContent = `Showing results for "${query}"`;

    const normalizedQuery = query.toLowerCase().replace(/\s/g, "");
    const filteredDestinations = destinations.filter(destination => {
        const name = destination.name.toLowerCase().replace(/\s/g, "");
        const city = destination.location.city.toLowerCase().replace(/\s/g, "");

        return name.includes(normalizedQuery) || city.includes(normalizedQuery);
    });

    suggestionList.replaceChildren();

    filteredDestinations.forEach(destination => {
        const clone = suggestionTemplate.content.cloneNode(true);
        const card = clone.querySelector(".destination-item");
        const image = clone.querySelector(".destination-image");
        const name = clone.querySelector(".destination-name");
        const location = clone.querySelector(".destination-location span");

        image.src = destination.images.thumbnail;
        image.alt = destination.name;
        name.textContent = destination.name;
        location.textContent =
            `${destination.location.city}, ${destination.location.state}`;

        card.addEventListener("click", () => {
            window.location.href = `destination.html?id=${destination.id}`;
        });

        suggestionList.appendChild(clone);
    });

    suggestionNoResults.hidden = filteredDestinations.length > 0;
}

function renderPageResults() {
    const normalizedSearchTerm = (searchTerm || "")
        .toLowerCase()
        .replace(/\s/g, "");

    pageResults.hidden = normalizedSearchTerm === "";

    if (!normalizedSearchTerm) {
        return;
    }

    resultsHeading.textContent = `Showing results for "${searchTerm}"`;

    const filteredDestinations = destinations.filter(destination => {
        return destination.location.city
            .toLowerCase()
            .replace(/\s/g, "") === normalizedSearchTerm;
    });

    resultsContainer.querySelectorAll(".result-card").forEach(card => card.remove());

    filteredDestinations.forEach(destination => {
        const clone = resultsTemplate.content.cloneNode(true);
        const card = clone.querySelector(".result-card");
        const image = clone.querySelector(".result-image");
        const name = clone.querySelector(".result-name");
        const description = clone.querySelector(".result-para");

        image.src = destination.images.thumbnail;
        image.alt = destination.name;
        name.textContent = destination.name;
        description.textContent = destination.shortDesc;

        card.addEventListener("click", () => {
            window.location.href = `destination.html?id=${destination.id}`;
        });

        resultsContainer.appendChild(clone);
    });

    pageNoResults.hidden = filteredDestinations.length > 0;
}

async function loadDestinations() {
    try {
        const response = await fetch("../DataBase/destination.json");

        if (!response.ok) {
            throw new Error("Failed to load destination data");
        }

        destinations = await response.json();
        renderPageResults();
    } catch (error) {
        console.error("Error loading destinations:", error);
    }
}


back.addEventListener("click", () => {
    window.location.href = "homepage.html";
});

clearSearch.addEventListener("click", () => {
    input.value = "";
    renderSearchSuggestions();
});

input.addEventListener("input", renderSearchSuggestions);

searchButton.addEventListener("click", renderSearchSuggestions);

input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        renderSearchSuggestions();
    }
});

loadDestinations();