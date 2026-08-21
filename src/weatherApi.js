export const API_ENDPOINT = "https://api.open-meteo.com/v1/forecast";

export const API_URL = `${API_ENDPOINT}?latitude=59.3293&longitude=18.0686&current=temperature_2m,weather_code&temperature_unit=celsius&timezone=Europe%2FStockholm`;

export async function getStockholmWeather() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Väderinformationen kunde inte hämtas.");
  }

  return response.json();
}
