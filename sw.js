
<script>

// =====================================
// 1. WEATHER API CONFIGURATION
// =====================================

const API_KEY = "YOUR_NEW_WEATHERAPI_KEY";

const BASE_URL =
  "https://api.weatherapi.com/v1/forecast.json";

const statusBox = document.getElementById("status");
const weatherArea = document.getElementById("weatherArea");
const searchButton = document.getElementById("searchButton");
const locationButton = document.getElementById("locationButton");

let lastRequest = 0;


// =====================================
// 2. STATUS MESSAGE
// =====================================

function showStatus(message, isError = false) {

  statusBox.textContent = message;

  statusBox.className =
    isError ? "status error" : "status";

}


// =====================================
// 3. WEATHER ICON URL
// =====================================

function iconUrl(path) {

  return path.startsWith("//")
    ? "https:" + path
    : path;

}


// =====================================
// 4. TIME FORMAT
// =====================================

function formatHour(timeText) {

  return timeText.split(" ")[1] || timeText;

}


// =====================================
// 5. LOAD WEATHER DATA
// =====================================

async function loadWeather(query) {

  if (
    !API_KEY ||
    API_KEY === "YOUR_NEW_WEATHERAPI_KEY"
  ) {

    showStatus(
      "Please enter your WeatherAPI key in the code.",
      true
    );

    return;
  }

  const requestId = ++lastRequest;

  searchButton.disabled = true;
  locationButton.disabled = true;

  showStatus("Loading weather...");

  try {

    const url =
      `${BASE_URL}?key=${encodeURIComponent(API_KEY)}` +
      `&q=${encodeURIComponent(query)}` +
      `&days=3&aqi=no&alerts=no`;

    const response = await fetch(url);

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.error?.message ||
        "Weather data could not be loaded."
      );

    }

    if (requestId !== lastRequest) {
      return;
    }

    showWeather(data);

    weatherArea.classList.remove("hidden");

    showStatus("Weather updated successfully.");

  }

  catch (error) {

    if (requestId === lastRequest) {

      showStatus(
        error.message || "Something went wrong. Please try again.",
        true
      );

    }

  }

  finally {

    if (requestId === lastRequest) {

      searchButton.disabled = false;
      locationButton.disabled = false;

    }

  }

}


// =====================================
// 6. DISPLAY CURRENT WEATHER
// =====================================

function showWeather(data) {

  const current = data.current;
  const location = data.location;

  document.getElementById("place").textContent =
    `${location.name}, ${location.country}`;

  document.getElementById("localtime").textContent =
    `Local time: ${location.localtime}`;

  const conditionIcon =
    document.getElementById("conditionIcon");

  conditionIcon.src =
    iconUrl(current.condition.icon);

  conditionIcon.alt =
    current.condition.text;

  document.getElementById("temperature").textContent =
    `${Math.round(current.temp_c)}°C`;

  document.getElementById("condition").textContent =
    current.condition.text;

  document.getElementById("feels").textContent =
    `${Math.round(current.feelslike_c)}°C`;

  document.getElementById("humidity").textContent =
    `${current.humidity}%`;

  document.getElementById("wind").textContent =
    `${current.wind_kph} km/h`;

  document.getElementById("uv").textContent =
    current.uv;


  // =====================================
  // 7. HOURLY FORECAST
  // =====================================

  const hours =
    data.forecast.forecastday.flatMap(
      day => day.hour
    );

  const now =
    location.localtime_epoch;

  const nextHours = hours
    .filter(item => item.time_epoch >= now)
    .slice(0, 8);

  document.getElementById("hourly").innerHTML =
    nextHours.map(item => `

      <div class="hour">

        <small>${formatHour(item.time)}</small>

        <img
          src="${iconUrl(item.condition.icon)}"
          alt="${item.condition.text}"
        >

        <strong>${Math.round(item.temp_c)}°C</strong>

        <small>${item.chance_of_rain}% rain</small>

      </div>

    `).join("");


  // =====================================
  // 8. THREE DAY FORECAST
  // =====================================

  document.getElementById("forecast").innerHTML =
    data.forecast.forecastday.map(day => {

      const date = new Date(day.date + "T12:00:00Z");

      const dayName = date.toLocaleDateString(
        "en",
        {
          weekday: "short",
          timeZone: "UTC"
        }
      );

      return `

        <div class="day">

          <div class="dayname">
            ${dayName}
          </div>

          <img
            src="${iconUrl(day.day.condition.icon)}"
            alt="${day.day.condition.text}"
          >

          <strong>
            ${Math.round(day.day.maxtemp_c)}° /
            ${Math.round(day.day.mintemp_c)}°
          </strong>

          <span>
            ${day.day.daily_chance_of_rain}% rain
          </span>

        </div>

      `;

    }).join("");

}
</script>
