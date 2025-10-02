document.addEventListener('DOMContentLoaded', () => {
  const cityInput = document.getElementById("city-input");
  const getWeatherBtn = document.getElementById("get-weather-btn");
  const weatherInfo = document.getElementById("weather-info");
  const cityNameDisplay = document.getElementById("city-name");
  const dateTimeDisplay = document.getElementById("date-time");
  const weatherIcon = document.getElementById("weather-icon");
  const temperatureDisplay = document.getElementById("temperature");
  const descriptionDisplay = document.getElementById("description");
  const feelsLikeDisplay = document.getElementById("feels-like");
  const humidityDisplay = document.getElementById("humidity");
  const windDisplay = document.getElementById("wind");
  const errorMessage = document.getElementById("error-message");
  const forecastContainer = document.getElementById("forecast");
  const loader = document.getElementById("loader");
  const body = document.body;

  const API_KEY = "735a266923179094a9033e8e91fa1ff8";

  getWeatherBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
      fetchWeather(city);
      localStorage.setItem("lastCity", city);
    }
  });

  cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") getWeatherBtn.click();
  });

  async function fetchWeather(city) {
    try {
      showLoader();

      // Current weather
      const urlCurrent = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
      const response = await fetch(urlCurrent);
      if (!response.ok) throw new Error("City not found");
      const data = await response.json();

      // Forecast (5 days / every 3h)
      const urlForecast = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
      const forecastRes = await fetch(urlForecast);
      const forecastData = await forecastRes.json();

      displayWeatherData(data);
      displayForecast(forecastData);
      setDynamicBackground(data.weather[0].main);
    } catch (error) {
      console.error(error);
      showError();
    } finally {
      hideLoader();
    }
  }

  function displayWeatherData(data) {
    const { name, sys, main, weather, wind } = data;

    cityNameDisplay.textContent = `${name}, ${sys.country} ${getFlagEmoji(sys.country)}`;
    dateTimeDisplay.textContent = `Local Time: ${new Date().toLocaleTimeString()}`;
    weatherIcon.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
    weatherIcon.classList.remove("hidden");

    temperatureDisplay.textContent = `Temperature: ${main.temp} °C`;
    descriptionDisplay.textContent = `Weather: ${weather[0].description}`;
    feelsLikeDisplay.textContent = `Feels Like: ${main.feels_like} °C`;
    humidityDisplay.textContent = `Humidity: ${main.humidity}%`;
    windDisplay.textContent = `Wind: ${wind.speed} m/s`;

    weatherInfo.classList.remove('hidden');
    forecastContainer.classList.remove('hidden');
    errorMessage.classList.add('hidden');
  }

  function displayForecast(data) {
    forecastContainer.innerHTML = "";
    const daily = {};

    data.list.forEach(item => {
      if (item.dt_txt.includes("12:00:00")) {
        const date = new Date(item.dt * 1000);
        daily[date.toDateString()] = item;
      }
    });

    const days = Object.values(daily).slice(0, 4); // ✅ only 4 days

    days.forEach(day => {
      const date = new Date(day.dt * 1000);
      const div = document.createElement("div");
      div.classList.add("forecast-day");
      div.innerHTML = `
        <p>${date.toLocaleDateString('en-US', { weekday: 'short' })}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="icon"/>
        <p>${Math.round(day.main.temp)} °C</p>
      `;
      forecastContainer.appendChild(div);
    });
  }

  function showError() {
    weatherInfo.classList.add('hidden');
    forecastContainer.classList.add('hidden');
    errorMessage.classList.remove('hidden');
  }

  function showLoader() {
    loader.classList.remove("hidden");
    weatherInfo.classList.add("hidden");
    errorMessage.classList.add("hidden");
  }

  function hideLoader() {
    loader.classList.add("hidden");
  }

  // 🌈 Dynamic background
  function setDynamicBackground(condition) {
    body.classList.remove("clear-bg", "rain-bg", "snow-bg", "clouds-bg", "default-bg");

    switch (condition.toLowerCase()) {
      case "clear":
        body.classList.add("clear-bg");
        break;
      case "rain":
      case "drizzle":
      case "thunderstorm":
        body.classList.add("rain-bg");
        break;
      case "snow":
        body.classList.add("snow-bg");
        break;
      case "clouds":
        body.classList.add("clouds-bg");
        break;
      default:
        body.classList.add("default-bg");
        break;
    }
  }

  function getFlagEmoji(countryCode) {
    return countryCode
      .toUpperCase()
      .replace(/./g, char => String.fromCodePoint(127397 + char.charCodeAt()));
  }
});
