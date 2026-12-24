const ADVICE = {
  rain: "Rainy today. We recommend rainwear and a hot drink.",
  wind: "Windy today. A good day to fly a kite.",
  cold: "Cold today. We recommend a blanket and a hot drink.",
  hot: "Hot today. We recommend shade and cold drinks.",
  mild: "Mild today. A good day for a picnic.",
};

// Personal greeting after login
const user = load("currentUser");
if (user) {
  const greeting = document.querySelector("#greeting");
  greeting.textContent = t("Welcome, {name}!", { name: user.name.split(" ")[0] });
  greeting.hidden = false;
}

showProducts("#featured", PRODUCTS.filter((product) => product.popular));

showRecent();

// Live weather in the chosen city decides which three products we recommend.
const citySelect = document.querySelector("#city");

async function showWeather() {
  const city = citySelect.value;
  const [latitude, longitude] = city.split(",");
  const temperatureText = document.querySelector("#temperature");
  const windText = document.querySelector("#wind");
  const advice = document.querySelector("#weather-advice");
  let type = "mild";
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,precipitation,wind_speed_10m`);
    if (!response.ok) throw new Error(`Weather API returned ${response.status}`);
    const { current } = await response.json();
    if (city !== citySelect.value) return; // another city was picked while we waited
    const temperature = Math.round(current.temperature_2m);
    const wind = Math.round(current.wind_speed_10m);
    type = weatherType({ temperature, wind, rain: current.precipitation });
    temperatureText.textContent = `${temperature}°`;
    windText.textContent = t("{wind} km/h wind", { wind });
    advice.textContent = t(ADVICE[type]);
  } catch (error) {
    console.error(error);
    temperatureText.textContent = "";
    windText.textContent = t("No weather report");
    advice.textContent = t("The weather service is not available right now. These are our general recommendations.");
  }
  showProducts("#weather-products", PRODUCTS.filter((product) => product.weather.includes(type)).slice(0, 3));
}
citySelect.value = load("city", citySelect.value);
citySelect.addEventListener("change", () => {
  save("city", citySelect.value);
  showWeather();
});
showWeather();
