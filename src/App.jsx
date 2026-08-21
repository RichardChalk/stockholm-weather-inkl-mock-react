import { useEffect, useState } from "react";
import { getStockholmWeather } from "./weatherApi.js";
import "./App.css";

// Open-Meteo returnerar inga färdiga väderbilder eller ikonadresser.
// API:t returnerar endast en numerisk weather_code,
// och appen måste själv koppla varje kod till en egen ikon, emoji eller bild
function getWeatherInformation(weatherCode) {
  if (weatherCode === 0) {
    return { icon: "☀️", description: "Klart" };
  }

  if (weatherCode === 1 || weatherCode === 2) {
    return { icon: "🌤️", description: "Mestadels klart" };
  }

  if (weatherCode === 3) {
    return { icon: "☁️", description: "Mulet" };
  }

  if (weatherCode === 45 || weatherCode === 48) {
    return { icon: "🌫️", description: "Dimma" };
  }

  if ([51, 53, 55, 56, 57].includes(weatherCode)) {
    return { icon: "🌦️", description: "Duggregn" };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) {
    return { icon: "🌧️", description: "Regn" };
  }

  if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
    return { icon: "🌨️", description: "Snö" };
  }

  if ([95, 96, 99].includes(weatherCode)) {
    return { icon: "⛈️", description: "Åska" };
  }

  return { icon: "🌡️", description: "Okänt väder" };
}

function App() {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getWeather() {
      try {
        const data = await getStockholmWeather();

        setWeather({
          temperature: data.current.temperature_2m,
          weatherCode: data.current.weather_code,
        });
      } catch (error) {
        setError(error.message);
      }
    }

    getWeather();
  }, []);

  if (error) {
    return (
      <main className="app">
        <p className="message error-message">{error}</p>
      </main>
    );
  }

  if (!weather) {
    return (
      <main className="app">
        <p className="message">Laddar väder...</p>
      </main>
    );
  }

  const weatherInformation = getWeatherInformation(weather.weatherCode);

  return (
    <main className="app">
      <section className="weather-card">
        <p className="country">Sverige</p>
        <h1>Stockholm</h1>

        <div
          className="weather-icon"
          role="img"
          aria-label={weatherInformation.description}
        >
          {weatherInformation.icon}
        </div>

        <p className="temperature">{weather.temperature}°C</p>
        <p className="description">{weatherInformation.description}</p>
      </section>
    </main>
  );
}

export default App;
