let map;
let marker;

function updateMap(lat, lon, city){

    if(!map){

        map = L.map("map").setView(
            [lat, lon],
            10
        );

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:
                "&copy; OpenStreetMap contributors"
            }
        ).addTo(map);

    }else{

        map.setView([lat, lon], 10);

        if(marker){
            map.removeLayer(marker);
        }

    }

    marker = L.marker([lat, lon])
        .addTo(map)
        .bindPopup(city)
        .openPopup();
}

const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");

searchBtn.addEventListener("click", async () => {

    const city = cityInput.value.trim();

    if(city === ""){
        alert("Masukkan nama kota");
        return;
    }

    try{

        const data = await getWeather(city);

        displayWeather(data);
        updateMap(
            data.coord.lat,
            data.coord.lon,
            data.name
        );

    }catch(error){

        weatherCard.innerHTML = `
            <p>${error.message}</p>
        `;

    }

});

resetBtn.addEventListener("click", () => {
    location.reload();
});

function displayWeather(data){

    const icon = data.weather[0].icon;

    weatherCard.innerHTML = `
        <div class="weather-result">

            <h2 class="city-name">
                ${data.name}
            </h2>

            <img
                class="weather-icon"
                src="https://openweathermap.org/img/wn/${icon}@4x.png"
                alt="weather">

            <div class="temp">
                ${Math.round(data.main.temp)}°C
            </div>

            <div class="desc">
                ${data.weather[0].description}
            </div>

            <div class="weather-details">

                <div class="detail-item">
                    <i class="fa-solid fa-droplet"></i> ${data.main.humidity}%
                </div>

                <div class="detail-item">
                    <i class="fa-solid fa-wind"></i> ${data.wind.speed} m/s
                </div>

                <div class="detail-item">
                    <i class="fa-solid fa-temperature-three-quarters"></i> ${Math.round(data.main.feels_like)}°C
                </div>

            </div>

        </div>
        `;
}

document.addEventListener("DOMContentLoaded", () => {
    loadCityCards();
});

async function loadCityCards() {

    try {

        const jakarta = await getCityWeather("Jakarta");
        const bogor = await getCityWeather("Bogor");

        const jakartaForecast = await getForecast("Jakarta");
        const bogorForecast = await getForecast("Bogor");

        renderCityCard(
            jakarta,
            jakartaForecast,
            "jakartaCard"
        );

        renderCityCard(
            bogor,
            bogorForecast,
            "bogorCard"
        );

    } catch (err) {
        console.error(err);
    }

}

function extractForecastDays(forecastData) {

    const result = [];

    const noonData = forecastData.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    noonData.slice(0, 4).forEach(item => {

        const date = new Date(item.dt_txt);

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        }).toUpperCase();

        result.push({
            day: dayName,
            icon: item.weather[0].icon
        });

    });

    return result;
}

function renderCityCard(
    data,
    forecastData,
    elementId
){

    const now = new Date();

    const forecastDays =
    extractForecastDays(forecastData);

    const time = now.toLocaleTimeString("id-ID",{
        hour:"2-digit",
        minute:"2-digit"
    });

    const date = now.toLocaleDateString("id-ID",{
        weekday:"short",
        month:"2-digit",
        day:"2-digit"
    });

    document.getElementById(elementId).innerHTML = `

    <div class="city-weather-card">

        <section class="info-section">

            <div class="background-design">
                <div class="circle"></div>
                <div class="circle"></div>
                <div class="circle"></div>
            </div>

            <div class="left-side">

                <div class="weather">
                    <img
                        src="https://openweathermap.org/img/wn/${data.weather[0].icon}.png"
                        width="40"
                    >
                    <div>${data.weather[0].main}</div>
                </div>

                <div class="temperature">
                    ${Math.round(data.main.temp)}°
                </div>

                <div class="range">
                    ${Math.round(data.main.temp_max)}° /
                    ${Math.round(data.main.temp_min)}°
                </div>

            </div>

            <div class="right-side">

                <div>
                    <div class="hour">${time}</div>
                    <div class="date">${date}</div>
                </div>

                <div class="city">
                    ${data.name}
                </div>

            </div>

        </section>

        <section class="days-section">

            ${forecastDays.map(day => `
            
                <button>

                    <span class="day">
                        ${day.day}
                    </span>

                    <span class="icon-weather-day">

                        <img
                            src="https://openweathermap.org/img/wn/${day.icon}.png"
                            width="20"
                            height="20"
                        >

                    </span>

                </button>

            `).join('')}

        </section>

    </div>
    `;
}