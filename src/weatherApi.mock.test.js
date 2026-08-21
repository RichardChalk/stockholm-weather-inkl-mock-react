import { describe, expect, test } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "./mocks/server.js";
import { API_ENDPOINT, getStockholmWeather } from "./weatherApi.js";

const validWeatherCodes = [
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77,
  80, 81, 82, 85, 86, 95, 96, 99,
];

describe("Open-Meteo med MSW", () => {
  test("returnerar ett objekt som inte är null", async () => {
    const data = await getStockholmWeather();

    expect(data).not.toBeNull();
    expect(typeof data).toBe("object");
  });

  test("innehåller current och current_units", async () => {
    const data = await getStockholmWeather();

    expect(data.current).not.toBeNull();
    expect(typeof data.current).toBe("object");
    expect(data.current_units).not.toBeNull();
    expect(typeof data.current_units).toBe("object");
  });

  test("returnerar en giltig temperatur", async () => {
    const data = await getStockholmWeather();

    expect(typeof data.current.temperature_2m).toBe("number");
    expect(Number.isFinite(data.current.temperature_2m)).toBe(true);
    expect(data.current.temperature_2m).toBe(14.1);
  });

  test("returnerar en giltig väderkod", async () => {
    const data = await getStockholmWeather();

    expect(Number.isInteger(data.current.weather_code)).toBe(true);
    expect(validWeatherCodes).toContain(data.current.weather_code);
    expect(data.current.weather_code).toBe(2);
  });
  test("returnerar rätt enheter", async () => {
    const data = await getStockholmWeather();

    expect(data.current_units.temperature_2m).toBe("°C");
    expect(data.current_units.weather_code).toBe("wmo code");
  });

  test("returnerar rätt tidszon", async () => {
    const data = await getStockholmWeather();

    expect(data.timezone).toBe("Europe/Stockholm");
  });

  test("returnerar koordinater nära Stockholm", async () => {
    const data = await getStockholmWeather();

    expect(typeof data.latitude).toBe("number");
    expect(typeof data.longitude).toBe("number");
    expect(data.latitude).toBeCloseTo(59.3293, 1);
    expect(data.longitude).toBeCloseTo(18.0686, 1);
  });

  test("returnerar tid i rätt format", async () => {
    const data = await getStockholmWeather();

    expect(typeof data.current.time).toBe("string");
    expect(data.current.time).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });

  test("returnerar ett positivt mätintervall", async () => {
    const data = await getStockholmWeather();

    expect(typeof data.current.interval).toBe("number");
    expect(data.current.interval).toBeGreaterThan(0);
  });
  test("kastar ett begripligt fel vid HTTP 500", async () => {
    server.use(
      http.get(API_ENDPOINT, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    await expect(getStockholmWeather()).rejects.toThrow(
      "Väderinformationen kunde inte hämtas.",
    );
  });

  test("kastar ett fel när nätverket bryts", async () => {
    server.use(
      http.get(API_ENDPOINT, () => {
        return HttpResponse.error();
      }),
    );

    await expect(getStockholmWeather()).rejects.toThrow();
  });

  test("kastar ett fel om svaret inte är giltig JSON", async () => {
    server.use(
      http.get(API_ENDPOINT, () => {
        return HttpResponse.text("inte json", {
          headers: { "Content-Type": "application/json" },
        });
      }),
    );

    await expect(getStockholmWeather()).rejects.toThrow();
  });
});
