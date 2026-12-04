var searchForm = document.getElementById("search-form");
var cityInput = document.getElementById("city-input");
var searchButton = document.getElementById("search-button");
var searchMessage = document.getElementById("search-message");

var cityName = document.getElementById("city-name");
var countryName = document.getElementById("country-name");
var currentTemp = document.getElementById("current-temp");
var weatherDescription = document.getElementById("weather-description");
var weatherIcon = document.getElementById("weather-icon");
var feelsLike = document.getElementById("feels-like");
var humidity = document.getElementById("humidity");
var windSpeed = document.getElementById("wind-speed");
var visibility = document.getElementById("visibility");
var uvIndex = document.getElementById("uv-index");
var updatedTime = document.getElementById("updated-time");
var forecastGrid = document.getElementById("forecast-grid");

var weatherTypes = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],
    56: ["Freezing drizzle", "🌧️"],
    57: ["Heavy freezing drizzle", "🌧️"],
    61: ["Light rain", "🌦️"],
    63: ["Moderate rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    66: ["Freezing rain", "🌧️"],
    67: ["Heavy freezing rain", "🌧️"],
    71: ["Light snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy snow", "❄️"],
    77: ["Snow grains", "❄️"],
    80: ["Rain showers", "🌦️"],
    81: ["Moderate showers", "🌧️"],
    82: ["Heavy showers", "⛈️"],
    85: ["Snow showers", "🌨️"],
    86: ["Heavy snow showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with hail", "⛈️"],
    99: ["Heavy thunderstorm", "⛈️"]
};function getWeatherDescription(code) {
    if (weatherTypes[code]) {
        return weatherTypes[code][0];
    }
    return "Unknown weather";
}

function getWeatherIcon(code) {
    if (weatherTypes[code]) {
        return weatherTypes[code][1];
    }
    return "🌤️";
}

function createForecastCard(day, icon, description, maxTemp, minTemp) {
    var card = document.createElement("article");
    card.className = "forecast-card";

    var dayText = document.createElement("p");
    dayText.className = "forecast-day";
    dayText.textContent = day;

    var iconText = document.createElement("span");
    iconText.className = "forecast-icon";
    iconText.textContent = icon;

    var descriptionText = document.createElement("p");
    descriptionText.className = "forecast-description";
    descriptionText.textContent = description;

    var temperatures = document.createElement("div");
    temperatures.className = "forecast-temperatures";

    var high = document.createElement("span");
    high.textContent = maxTemp + "°";

    var low = document.createElement("span");
    low.textContent = minTemp + "°";

    temperatures.appendChild(high);
    temperatures.appendChild(low);

    card.appendChild(dayText);
    card.appendChild(iconText);
    card.appendChild(descriptionText);
    card.appendChild(temperatures);

    return card;
}

function showDate() {
    var today = new Date();
    updatedTime.textContent = "Updated " + today.toLocaleDateString("en", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });
}
function displayWeather(location, weather) {
    var current = weather.current;
    latestCurrent = current;
    var daily = weather.daily;

    document.getElementById("city-name").textContent = location.name;
    document.getElementById("country-name").textContent = location.country;
    document.getElementById("current-temp").textContent = currentUnit === "C"
    ? Math.round(current.temperature_2m) + "°C"
    : Math.round((current.temperature_2m * 9 / 5) + 32) + "°F";

document.getElementById("feels-like").textContent = currentUnit === "C"
    ? Math.round(current.apparent_temperature) + "°C"
    : Math.round((current.apparent_temperature * 9 / 5) + 32) + "°F";
    document.getElementById("humidity").textContent = current.relative_humidity_2m + "%";
    document.getElementById("wind-speed").textContent = current.wind_speed_10m + " km/h";
    document.getElementById("visibility").textContent = (current.visibility / 1000).toFixed(1) + " km";
    document.getElementById("uv-index").textContent = daily.uv_index_max[0];

    var code = current.weather_code;
    var description = getWeatherDescription(code);
    var icon = getWeatherIcon(code);

    document.getElementById("weather-description").textContent = description;
    document.getElementById("weather-icon").textContent = icon;
    document.getElementById("updated-time").textContent = "Weather updated just now";

    var forecastGrid = document.getElementById("forecast-grid");
    forecastGrid.innerHTML = "";

    for (var i = 0; i < daily.time.length; i++) {
        var forecastDate = new Date(daily.time[i] + "T00:00:00");
        var day = new Intl.DateTimeFormat("en", {
            weekday: "short"
        }).format(forecastDate);

        var card = createForecastCard(
            day,
            getWeatherIcon(daily.weather_code[i]),
            getWeatherDescription(daily.weather_code[i]),
            Math.round(daily.temperature_2m_max[i]),
            Math.round(daily.temperature_2m_min[i])
        );

        forecastGrid.appendChild(card);
    }
}
function getWeather(city) {
    searchButton.disabled = true;
    searchMessage.textContent = "Finding your location...";

    var geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(city) + "&count=10&language=en&format=json";

    fetch(geoUrl)
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Unable to find this location.");
            }
            return response.json();
        })
        .then(function(geoData) {
            if (!geoData.results || geoData.results.length === 0) {
                throw new Error("City not found. Please check the spelling.");
            }

            var location = geoData.results[0];

            searchMessage.textContent = "Getting weather information...";

            var weatherUrl = "https://api.open-meteo.com/v1/forecast" +
                "?latitude=" + location.latitude +
                "&longitude=" + location.longitude +
                "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility" +
                "&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max" +
                "&timezone=auto&forecast_days=7";

            return fetch(weatherUrl).then(function(response) {
                if (!response.ok) {
                    throw new Error("Weather information is unavailable.");
                }
                return response.json().then(function(data) {
                    return {
                        location: location,
                        weather: data
                    };
                });
            });
        })
        .then(function(result) {
            displayWeather(result.location, result.weather);
            searchMessage.textContent = "";
            cityInput.value = "";
        })
        .catch(function(error) {
            searchMessage.textContent = error.message;
        })
        .then(function() {
            searchButton.disabled = false;
        });
}

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    var city = cityInput.value.trim();

    if (city === "") {
        searchMessage.textContent = "Please enter a city name.";
        return;
    }

    getWeather(city);
});

showDate();
getWeather("Lagos");
var unitToggle = document.getElementById("unit-toggle");
var currentUnit = "C";
var latestCurrent = null;
unitToggle.addEventListener("click", function() {
    if (!latestCurrent) {
        return;
    }

    currentUnit = currentUnit === "C" ? "F" : "C";

    if (currentUnit === "F") {
        document.getElementById("current-temp").textContent =
            Math.round((latestCurrent.temperature_2m * 9 / 5) + 32) + "°F";

        document.getElementById("feels-like").textContent =
            Math.round((latestCurrent.apparent_temperature * 9 / 5) + 32) + "°F";

        unitToggle.textContent = "Switch to °C";
    } else {
        document.getElementById("current-temp").textContent =
            Math.round(latestCurrent.temperature_2m) + "°C";

        document.getElementById("feels-like").textContent =
            Math.round(latestCurrent.apparent_temperature) + "°C";

        unitToggle.textContent = "Switch to °F";
    }
});
