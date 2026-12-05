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
var sampleWeather = {
    current: {
        temperature_2m: 28,
        apparent_temperature: 34,
        relative_humidity_2m: 87,
        wind_speed_10m: 7.6,
        visibility: 15700,
        weather_code: 0,
        uv_index: 6.9
    },

    daily: [
        { date: "2026-12-05", weather_code: 61, max: 31, min: 28 },
        { date: "2026-12-06", weather_code: 3, max: 30, min: 27 },
        { date: "2026-12-07", weather_code: 51, max: 30, min: 27 },
        { date: "2026-12-08", weather_code: 53, max: 30, min: 26 },
        { date: "2026-12-09", weather_code: 51, max: 31, min: 26 },
        { date: "2026-12-10", weather_code: 45, max: 32, min: 26 },
        { date: "2026-12-11", weather_code: 3, max: 32, min: 26 }
    ]
};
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
function toFahrenheit(c) {
    return (c * 9 / 5) + 32;
}
function toCelsius(f) {
    return (f - 32) * 5 / 9;
}
function getWeatherEmoji(condition) {
    if (condition === "sunny") return "☀️";
    if (condition === "cloudy") return "☁️";
    if (condition === "rain") return "🌧️";
    if (condition === "snow") return "❄️";
    if (condition === "foggy") return "🌫️";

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
  high.textContent = currentUnit === "C"
    ? maxTemp + "°C"
    : toFahrenheit(maxTemp) + "°F";  

    var low = document.createElement("span");
    low.textContent = currentUnit === "C"
        ? minTemp + "°C"
        : toFahrenheit(minTemp) + "°F";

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
function renderCurrent(data) {
    latestCurrent = data;

    document.getElementById("current-temp").textContent =
        currentUnit === "C"
        ? Math.round(data.temperature_2m) + "°C"
        : Math.round(toFahrenheit(data.temperature_2m)) + "°F";

    document.getElementById("feels-like").textContent =
        currentUnit === "C"
        ? Math.round(data.apparent_temperature) + "°C"
        : Math.round(toFahrenheit(data.apparent_temperature)) + "°F";

    document.getElementById("humidity").textContent =
        data.relative_humidity_2m + "%";

    document.getElementById("wind-speed").textContent =
        data.wind_speed_10m + " km/h";

    document.getElementById("visibility").textContent =
        (data.visibility / 1000).toFixed(1) + " km";
    document.getElementById("uv-index").textContent =
    data.uv_index !== undefined ? data.uv_index : "N/A";
    document.getElementById("weather-icon").textContent =
        getWeatherIcon(data.weather_code);

    document.getElementById("weather-description").textContent =
        getWeatherDescription(data.weather_code);
}
function renderForecast(days) {

    latestForecast = days;
    forecastGrid.innerHTML = "";

    days.forEach(function(day) {
        var date = new Date(day.date + "T00:00:00");

        var dayName = date.toLocaleDateString("en", {
            weekday: "short"
        });

        var card = createForecastCard(
            dayName,
            getWeatherIcon(day.weather_code),
            getWeatherDescription(day.weather_code),
            day.max,
            day.min
        );

        forecastGrid.appendChild(card);
    });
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
               "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,visibility,weather_code,uv_index"  +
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
    var weather = result.weather;

    document.getElementById("city-name").textContent =
        result.location.name;

    document.getElementById("country-name").textContent =
        result.location.country;

    renderCurrent(weather.current);

    var days = weather.daily.time.map(function(date, index) {
        return {
            date: date,
            weather_code: weather.daily.weather_code[index],
            max: Math.round(weather.daily.temperature_2m_max[index]),
            min: Math.round(weather.daily.temperature_2m_min[index])
        };
    });

    latestForecast = days;

    renderForecast(days);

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

    var unitToggle = document.getElementById("unit-toggle");
    var currentUnit = "C";
    var latestCurrent = sampleWeather.current;
    var latestForecast = sampleWeather.daily;

showDate();

renderCurrent(sampleWeather.current);
renderForecast(sampleWeather.daily);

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

    renderForecast(latestForecast);
});
