const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

// Weather code → icon mapping (simple set)
const weatherIcons = {
  0: "☀️", // Clear sky
  1: "🌤️", // Mainly clear
  2: "⛅", // Partly cloudy
  3: "☁️", // Overcast
  45: "🌫️", // Fog
  48: "🌫️",
  51: "🌦️", // Light drizzle
  53: "🌦️",
  55: "🌧️", // Heavy drizzle
  61: "🌧️", // Rain
  63: "🌧️",
  65: "🌧️",
  71: "❄️", // Snow fall
  73: "❄️",
  75: "❄️",
  80: "🌦️", // Rain showers
  81: "🌧️",
  82: "⛈️", // Thunderstorm
  95: "⛈️",
  99: "⛈️",
};

// Geocoding API (Nominatim OpenStreetMap)
async function getCoordinates(city) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${city}`
  );
  const data = await res.json();
  if (data.length === 0) return null;
  return {
    lat: data[0].lat,
    lon: data[0].lon,
    displayName: data[0].display_name,
  };
}

searchBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (city) {
    const coords = await getCoordinates(city);
    if (!coords) {
      alert("City not found!");
      return;
    }
    fetchWeather(coords);
  }
});

async function fetchWeather({ lat, lon, displayName }) {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,precipitation,relative_humidity_2m,windspeed_10m,weathercode&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto`
    );
    const data = await res.json();

    // Current weather
    const current = data.current_weather;
    document.getElementById("location").innerText = displayName;
    document.getElementById("date").innerText = new Date().toDateString();
    document.getElementById("temp").innerText = `${Math.round(
      current.temperature
    )}°`;
    document.getElementById("feelsLike").innerText = `${Math.round(
      current.temperature
    )}°`; // Open-Meteo doesn’t provide feels_like
    document.getElementById("humidity").innerText =
      data.hourly.relative_humidity_2m[0] + "%";
    document.getElementById("wind").innerText = `${current.windspeed} km/h`;
    document.getElementById(
      "precip"
    ).innerText = `${data.hourly.precipitation[0]} mm`;

    // Weather icon
    document.getElementById("icon").innerText =
      weatherIcons[current.weathercode] || "❓";

    renderDailyForecast(data.daily);
    renderHourlyForecast(data.hourly);
  } catch (err) {
    console.error("Weather fetch failed:", err);
  }
}

function renderDailyForecast(daily) {
  const container = document.getElementById("dailyForecast");
  container.innerHTML = "";

  daily.time.forEach((day, i) => {
    const card = document.createElement("div");
    card.classList.add("forecast-card");
    card.innerHTML = `
      <p>${new Date(day).toLocaleDateString("en-US", { weekday: "short" })}</p>
      <p>${daily.temperature_2m_max[i]}° / ${daily.temperature_2m_min[i]}°</p>
      <p>${weatherIcons[daily.weathercode[i]] || "❓"}</p>
      <p>${daily.precipitation_sum[i]} mm</p>
    `;
    container.appendChild(card);
  });
}

function renderHourlyForecast(hourly) {
  const container = document.getElementById("hourlyForecast");
  container.innerHTML = "";

  const now = new Date();
  const today = now.getDate();

  hourly.time.forEach((time, i) => {
    const date = new Date(time);
    if (date.getDate() === today) {
      const card = document.createElement("div");
      card.classList.add("forecast-card");
      card.innerHTML = `
        <p>${date.getHours()}:00</p>
        <p>${hourly.temperature_2m[i]}°</p>
        <p>${weatherIcons[hourly.weathercode[i]] || "❓"}</p>
        <p>${hourly.precipitation[i]} mm</p>
      `;
      container.appendChild(card);
    }
  });
}
