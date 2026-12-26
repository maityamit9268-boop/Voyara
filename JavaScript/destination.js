async function loadDestination() {
    try {
        const response = await fetch("../DataBase/destination.json");

        if (!response.ok) {
            throw new Error("Failed to load destination data");
        }

        const destinations = await response.json();

        console.log(destinations);

        const params = new URLSearchParams(window.location.search);

        const destinationId = params.get("id");

        const destination = destinations.find(item => {
            return item.id === destinationId;
        });

        console.log(destination);

        const destImg = document.querySelector(".dest-img");
        const destName = document.querySelector(".dest-name");
        const locationHighlights = document.querySelector(".location-highlights");

        destImg.src = destination.images.hero;
        destImg.alt = destination.name;

        destName.innerHTML = `
    <h1 class= "location-name">${destination.name}</h1>

    <p class="location">
        <img class="location-icon" src="../Assets/Icons/map-pin.svg" alt="">
        <span>${destination.location.city}, ${destination.location.state}, ${destination.location.country}</span>
    </p>

    <p class = "para">${destination.shortDesc}</p>
`;

        locationHighlights.innerHTML = `
    <h2 class="heading">Location Highlights</h2>

    <ul>
        ${destination.highlights.map(highlight => `
            <li>${highlight}</li>
        `).join("")}
    </ul>
`;

        document.querySelector(".overview").innerHTML = `
    <h2 class="heading">Overview</h2>
    <p class = "para">${destination.overview}</p>
`;

        const keyFeatures = document.querySelector(".key-features");

        keyFeatures.innerHTML = `
    <h2 class="heading">Key Features</h2>

    <ul>
        ${destination.keyfeatures.map(feature => `
            <li>${feature}</li>
        `).join("")}
    </ul>
`;

        const entryFees = document.querySelector(".entry-fees");

        entryFees.innerHTML = `
    <h2 class="heading">Entry Fees</h2>

    <ul>
       ${destination.entryFees.map(fees => `
            <li>${fees}</li>
        `).join("")}
    </ul>
`;

        const timings = document.querySelector(".timings");

        timings.innerHTML = `
    <h2 class="heading">Timings</h2>

    <ul>
        ${destination.timings.map(time => `
            <li>${time}</li>
        `).join("")}
    </ul>
`;

        const attractions = document.querySelector(".attractions");

        attractions.innerHTML = `
    <h2 class="heading">Nearby Attractions</h2>

    ${destination.nearbyAttractions.map(attraction => `
        <div class="attraction-item" data-destination-id="${attraction.id}">
            <img src="${attraction.image}" alt="${attraction.name}">
            
            <div>
                <h3 class = "heading">${attraction.name}</h3>
                <p class = "para">${attraction.description}</p>
            </div>
        </div>
    `).join("")}
`;

        const nearbyAttractions = document.querySelectorAll(".attraction-item");

        nearbyAttractions.forEach(attraction => {

            attraction.addEventListener("click", () => {

                window.location.href =
                    `destination.html?id=${attraction.dataset.destinationId}`;

            });

        });

        const travelTips = document.querySelector(".travel-tips");

        travelTips.innerHTML = `
    <h2 class="heading">Travel Tips</h2>

    <ul>
        ${destination.travelTips.map(tip => `
            <li>${tip}</li>
        `).join("")}
    </ul>
`;

        const funFacts = document.querySelector(".funfacts");

        funFacts.innerHTML = `
<h2 class="heading">Fun Facts </h2>

     <ul>
          ${destination.funFacts.map(fact => `
              <li>${fact}</li>
          `).join("")}
    </ul>
    `;
        const bestTime = document.querySelector(".best-time");

        bestTime.innerHTML = `
    <h2 class="heading">Best Time to Visit</h2>
    <p class = "para">${destination.bestTimeToVisit}</p>
`;

    } catch (error) {
        console.error(error);
    }
}

loadDestination();