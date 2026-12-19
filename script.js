var searchForm = document.getElementById("search-form");
var cityInput = document.getElementById("city-input");
var searchButton = document.getElementById("search-button");
var locationButton = document.getElementById("location-button");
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
var unitToggle = document.getElementById("unit-toggle");
var currentUnit = localStorage.getItem("atmos-unit") || "C";
if (currentUnit !== "C" && currentUnit !== "F") {
    currentUnit = "C";
}
var latestCurrent = null;
var latestForecast = [];
var currentLocation = null;
var savedCities = [];
try {
    savedCities = JSON.parse(
        localStorage.getItem("atmos-saved-cities")
    ) || [];
    if (!Array.isArray(savedCities)) {
        savedCities = [];
    }
} catch (error) {
    savedCities = [];
}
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
};
function getWeatherDescription(code) {
    return weatherTypes[code]
        ? weatherTypes[code][0]
        : "Unknown weather";
}
function getWeatherIcon(code) {
    return weatherTypes[code]
        ? weatherTypes[code][1]
        : "🌤️";
}
function toFahrenheit(c) {
    return (c * 9 / 5) + 32;
}
function setInitialDisplay() {
    cityName.textContent = "Search for a city";
    countryName.textContent = "";
    currentTemp.textContent = "--°";
    weatherDescription.textContent = "Waiting for weather data...";
    weatherIcon.textContent = "🌤️";
    feelsLike.textContent = "--°C";
    humidity.textContent = "--";
    windSpeed.textContent = "--";
    visibility.textContent = "--";
    uvIndex.textContent = "--";
    updatedTime.textContent = "Weather data will appear here.";
    forecastGrid.innerHTML = "";
    unitToggle.textContent =
        currentUnit === "C" ? "Switch to °F" : "Switch to °C";
    searchMessage.textContent = "";
}
function setLoadingState(message, location) {
    cityName.textContent = location || "Loading...";
    countryName.textContent = "";
    currentTemp.textContent = "--°";
    weatherDescription.textContent = "Loading weather...";
    weatherIcon.textContent = "⏳";
    feelsLike.textContent = "--";
    humidity.textContent = "--";
    windSpeed.textContent = "--";
    visibility.textContent = "--";
    uvIndex.textContent = "--";
    updatedTime.textContent = "Please wait...";
    forecastGrid.innerHTML = "";
    searchMessage.textContent = message;
    latestCurrent = null;
    latestForecast = [];
    saveCityButton.disabled = true;
}
function showError(message) {
    currentTemp.textContent = "--°";
    weatherDescription.textContent = "Weather unavailable";
    weatherIcon.textContent = "🌤️";
    feelsLike.textContent = "--";
    humidity.textContent = "--";
    windSpeed.textContent = "--";
    visibility.textContent = "--";
    uvIndex.textContent = "--";
    updatedTime.textContent = "Unable to update weather.";
    forecastGrid.innerHTML = "";
    searchMessage.textContent = message;
    latestCurrent = null;
    latestForecast = [];
    currentLocation = null;
    saveCityButton.disabled = true;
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
    var low = document.createElement("span");
    if (currentUnit === "C") {
        high.textContent = Math.round(maxTemp) + "°C";
        low.textContent = Math.round(minTemp) + "°C";
    } else {
        high.textContent = Math.round(toFahrenheit(maxTemp)) + "°F";
        low.textContent = Math.round(toFahrenheit(minTemp)) + "°F";
    }
    temperatures.appendChild(high);
    temperatures.appendChild(low);
    card.appendChild(dayText);
    card.appendChild(iconText);
    card.appendChild(descriptionText);
    card.appendChild(temperatures);
    return card;
}
function renderCurrent(data) {
    latestCurrent = data;
    if (currentUnit === "C") {
        currentTemp.textContent =
            Math.round(data.temperature_2m) + "°C";
        feelsLike.textContent =
            Math.round(data.apparent_temperature) + "°C";
    } else {
        currentTemp.textContent =
            Math.round(toFahrenheit(data.temperature_2m)) + "°F";
        feelsLike.textContent =
            Math.round(toFahrenheit(data.apparent_temperature)) + "°F";
    }
    humidity.textContent = data.relative_humidity_2m + "%";
    windSpeed.textContent = data.wind_speed_10m + " km/h";
    visibility.textContent = data.visibility != null
        ? (data.visibility / 1000).toFixed(1) + " km"
        : "N/A";
    uvIndex.textContent =
        data.uv_index != null ? data.uv_index : "N/A";
    weatherIcon.textContent = getWeatherIcon(data.weather_code);
    weatherDescription.textContent =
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
function showUpdatedTime() {
    updatedTime.textContent =
        "Updated " + new Date().toLocaleString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
}
function updateWeatherDisplay(data, name, country) {
    cityName.textContent = name;
    countryName.textContent = country || "";
    renderCurrent(data.current);
    var days = data.daily.time.map(function(date, index) {
        return {
            date: date,
            weather_code: data.daily.weather_code[index],
            max: data.daily.temperature_2m_max[index],
            min: data.daily.temperature_2m_min[index]
        };
    });
    renderForecast(days);
    showUpdatedTime();
}
function storeLastCity(city) {
    try {
        localStorage.setItem("atmos-last-city", city);
    } catch (error) {
        console.error(error);
    }
}
function storeSavedCities() {
    try {
        localStorage.setItem(
            "atmos-saved-cities",
            JSON.stringify(savedCities)
        );
    } catch (error) {
        console.error(error);
        searchMessage.textContent = "Unable to save cities.";
    }
}
function renderSavedCities() {
    savedCitiesContainer.innerHTML = "";
    if (savedCities.length === 0) {
        var emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-saved-cities";
        emptyMessage.textContent = "No saved cities yet.";
        savedCitiesContainer.appendChild(emptyMessage);
        return;
    }
    savedCities.forEach(function(city, index) {
        var wrapper = document.createElement("div");
        wrapper.className = "saved-city-item";
        var cityButton = document.createElement("button");
        cityButton.type = "button";
        cityButton.className = "saved-city-button";
        cityButton.textContent = city.name;
        cityButton.setAttribute(
            "aria-label",
            "Load weather for " + city.name
        );
        cityButton.addEventListener("click", function() {
            getWeatherByCoordinates(
                city.latitude,
                city.longitude,
                city.name,
                city.country
            );
        });
        var removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-city-button";
        removeButton.textContent = "×";
        removeButton.setAttribute(
            "aria-label",
            "Remove " + city.name
        );
        removeButton.addEventListener("click", function() {
            savedCities.splice(index, 1);
            storeSavedCities();
            renderSavedCities();
        });
        wrapper.appendChild(cityButton);
        wrapper.appendChild(removeButton);
        savedCitiesContainer.appendChild(wrapper);
    });
}
function updateSavedCityState(location) {
    currentLocation = location;
    saveCityButton.disabled = false;
}
var savedCitiesSection = document.createElement("section");
savedCitiesSection.id = "saved-cities-section";
savedCitiesSection.className = "saved-cities-section";
var savedCitiesHeading = document.createElement("h3");
savedCitiesHeading.textContent = "Saved Cities";
var savedCitiesContainer = document.createElement("div");
savedCitiesContainer.id = "saved-cities-container";
savedCitiesContainer.className = "saved-cities-container";
var saveCityButton = document.createElement("button");
saveCityButton.id = "save-city-button";
saveCityButton.type = "button";
saveCityButton.textContent = "Save Current City";
saveCityButton.disabled = true;
savedCitiesSection.appendChild(savedCitiesHeading);
savedCitiesSection.appendChild(savedCitiesContainer);
savedCitiesSection.appendChild(saveCityButton);
locationButton.insertAdjacentElement("afterend", savedCitiesSection);
saveCityButton.addEventListener("click", function() {
    if (!currentLocation) return;
    var alreadySaved = savedCities.some(function(city) {
        return city.latitude === currentLocation.latitude &&
            city.longitude === currentLocation.longitude;
    });
    if (alreadySaved) {
        searchMessage.textContent = "This city is already saved.";
        return;
    }
    savedCities.push({
        name: currentLocation.name,
        country: currentLocation.country,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude
    });
    storeSavedCities();
    renderSavedCities();
    searchMessage.textContent = "City saved successfully.";
});
async function getWeather(city) {
    searchButton.disabled = true;
    locationButton.disabled = true;
    setLoadingState("Searching for " + city + "...", city);
    try {
        var geoUrl =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=10&language=en&format=json";
        var geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) {
            throw new Error("Unable to find this location.");
        }
        var geoData = await geoResponse.json();
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Check the spelling.");
        }
        var location = geoData.results[0];
        searchMessage.textContent = "Getting weather information...";
        var weatherUrl =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude=" + location.latitude +
            "&longitude=" + location.longitude +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,visibility,weather_code,uv_index" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max" +
            "&timezone=auto&forecast_days=7";
        var weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) {
            throw new Error("Weather information is unavailable.");
        }
        var weatherData = await weatherResponse.json();
        updateWeatherDisplay(
            weatherData,
            location.name,
            location.country
        );
        updateSavedCityState({
            name: location.name,
            country: location.country,
            latitude: location.latitude,
            longitude: location.longitude
        });
        storeLastCity(city);
        searchMessage.textContent = "";
        cityInput.value = "";
    } catch (error) {
        console.error(error);
        showError(
            error instanceof TypeError
                ? "Network error. Check your internet connection."
                : error.message
        );
    } finally {
        searchButton.disabled = false;
        locationButton.disabled = false;
    }
}
async function getWeatherByCoordinates(
    latitude,
    longitude,
    name,
    country
) {
    searchButton.disabled = true;
    locationButton.disabled = true;
    setLoadingState(
        "Getting your local weather...",
        name || "Your Location"
    );
    try {
        var weatherUrl =
            "https://api.open-meteo.com/v1/forecast" +
            "?latitude=" + latitude +
            "&longitude=" + longitude +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,visibility,weather_code,uv_index" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max" +
            "&timezone=auto&forecast_days=7";
        var response = await fetch(weatherUrl);
        if (!response.ok) {
            throw new Error("Unable to retrieve your local weather.");
        }
        var data = await response.json();
        updateWeatherDisplay(
            data,
            name || "Your Location",
            country || ""
        );
        updateSavedCityState({
            name: name || "Your Location",
            country: country || "",
            latitude: latitude,
            longitude: longitude
        });
        searchMessage.textContent = "";
    } catch (error) {
        console.error(error);
        showError(
            error instanceof TypeError
                ? "Network error. Check your internet connection."
                : error.message
        );
    } finally {
        searchButton.disabled = false;
        locationButton.disabled = false;
    }
}
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    var city = cityInput.value.trim();
    if (!city) {
        searchMessage.textContent = "Please enter a city name.";
        return;
    }
    getWeather(city);
});
locationButton.addEventListener("click", function() {
    if (!navigator.geolocation) {
        searchMessage.textContent =
            "Location is not supported by your browser.";
        return;
    }
    locationButton.disabled = true;
    searchMessage.textContent =
        "Requesting location permission...";
    navigator.geolocation.getCurrentPosition(
        function(position) {
            getWeatherByCoordinates(
                position.coords.latitude,
                position.coords.longitude
            );
        },
        function(error) {
            locationButton.disabled = false;
            if (error.code === 1) {
                searchMessage.textContent =
                    "Please allow location access in your browser.";
            } else if (error.code === 2) {
                searchMessage.textContent =
                    "Your location is unavailable.";
            } else {
                searchMessage.textContent =
                    "Location request timed out. Try again.";
            }
        },
        {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 300000
        }
    );
});
unitToggle.addEventListener("click", function() {
    if (!latestCurrent) return;
    currentUnit = currentUnit === "C" ? "F" : "C";
    localStorage.setItem("atmos-unit", currentUnit);
    unitToggle.textContent =
        currentUnit === "C" ? "Switch to °F" : "Switch to °C";
    renderCurrent(latestCurrent);
    renderForecast(latestForecast);
});
cityInput.setAttribute("aria-label", "Enter city name");
searchButton.setAttribute("aria-label", "Search for weather");
locationButton.setAttribute(
    "aria-label",
    "Get weather for my current location"
);
unitToggle.setAttribute("aria-label", "Switch temperature unit");
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        cityInput.blur();
    }
});
setInitialDisplay();
renderSavedCities();
