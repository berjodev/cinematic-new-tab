const video = document.getElementById("backgroundVideo");

const clock = document.getElementById("clock");

const date = document.getElementById("date");

const searchForm = document.getElementById("searchForm");

const searchInput = document.getElementById("searchInput");

const temperature = document.getElementById("temperature");

const locationText = document.getElementById("location");

const weatherIcon = document.getElementById("weatherIcon");

const weatherDescription = document.getElementById("weatherDescription");

// =========================
// VIDEO
// =========================

video.play().catch(() => {
  // Autoplay is muted, so Chrome
  // should normally allow playback.
});

// =========================
// CLOCK
// =========================

function updateDateTime() {
  const now = new Date();

  clock.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  date.textContent = now.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

updateDateTime();

setInterval(updateDateTime, 1000);

// =========================
// SEARCH
// =========================

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();

  if (!query) {
    return;
  }

  window.location.href =
    "https://www.duckduckgo.com/search?q=" + encodeURIComponent(query);
});

// =========================
// WEATHER
// =========================

async function loadWeather() {
  try {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        const url =
          "https://api.open-meteo.com/v1/forecast" +
          `?latitude=${latitude}` +
          `&longitude=${longitude}` +
          "&current=temperature_2m,weather_code" +
          "&temperature_unit=fahrenheit";

        console.log("Weather URL:", url);

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Weather API error: ${response.status}`);
        }

        const data = await response.json();

        console.log("Weather data:", data);

        const current = data.current;

        document.getElementById("temperature").textContent =
          `${Math.round(current.temperature_2m)}°`;

        document.getElementById("location").textContent = "Current location";

        const weather = getWeather(current.weather_code);

        document.getElementById("weatherIcon").textContent = weather.icon;

        document.getElementById("weatherDescription").textContent =
          weather.description;
      },

      (error) => {
        console.error("Geolocation error:", error);

        document.getElementById("location").textContent =
          "Location unavailable";
      },
    );
  } catch (error) {
    console.error("Weather error:", error);
  }
}

// =========================
// GEOLOCATION
// =========================

function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation unavailable"));

      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,

      timeout: 5000,

      maximumAge: 600000,
    });
  });
}

// =========================
// WEATHER
// =========================

async function loadWeather() {
  try {
    // Try browser location first
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;

        const longitude = position.coords.longitude;

        await fetchWeather(latitude, longitude);
      },

      async (error) => {
        console.warn("Location unavailable. Using default location.", error);

        // Default location
        // Tulsa, Oklahoma
        await fetchWeather(36.154, -95.9928);
      },

      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 600000,
      },
    );
  } catch (error) {
    console.error("Weather error:", error);
  }
}

// =========================
// FETCH WEATHER
// =========================

async function fetchWeather(latitude, longitude) {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    "&current=temperature_2m,weather_code" +
    "&temperature_unit=fahrenheit";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data = await response.json();

  const current = data.current;

  document.getElementById("temperature").textContent = `${Math.round(
    current.temperature_2m,
  )}°`;

  document.getElementById("location").textContent = "Current weather";

  const weather = getWeather(current.weather_code);

  document.getElementById("weatherIcon").textContent = weather.icon;
}

// =========================
// WEATHER CODES
// =========================

function getWeather(code) {
  if (code === 0) {
    return {
      icon: "☀",
      description: "Clear sky",
    };
  }

  if ([1, 2, 3].includes(code)) {
    return {
      icon: "☁",
      description: "Partly cloudy",
    };
  }

  if ([45, 48].includes(code)) {
    return {
      icon: "≋",
      description: "Foggy",
    };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      icon: "☂",
      description: "Drizzle",
    };
  }

  if ([61, 63, 65, 66, 67].includes(code)) {
    return {
      icon: "☂",
      description: "Rain",
    };
  }

  if ([71, 73, 75, 77].includes(code)) {
    return {
      icon: "❄",
      description: "Snow",
    };
  }

  if ([80, 81, 82].includes(code)) {
    return {
      icon: "☂",
      description: "Rain showers",
    };
  }

  if ([95, 96, 99].includes(code)) {
    return {
      icon: "⚡",
      description: "Thunderstorm",
    };
  }

  return {
    icon: "•",
    description: "Unknown",
  };
}

loadWeather();
