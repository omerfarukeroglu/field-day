const ADVICE = {
  rain: "It's raining. Go anyway, just cover up.",
  wind: "That's proper kite wind.",
  cold: "Cold enough for something hot in a mug.",
  hot: "Hot. Find some shade and keep the drinks cold.",
  mild: "Good weather for staying until dark.",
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
  const now = document.querySelector("#weather-now");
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
    now.textContent = t("{temperature}° and {wind} km/h wind", { temperature, wind });
    advice.textContent = t(ADVICE[type]);
  } catch (error) {
    console.error(error);
    now.textContent = t("No weather report");
    advice.textContent = t("We couldn't reach the weather service, so here is what we'd take on a normal day.");
  }
  showProducts("#weather-products", PRODUCTS.filter((product) => product.weather.includes(type)).slice(0, 3));
}
citySelect.value = load("city", citySelect.value);
citySelect.addEventListener("change", () => {
  save("city", citySelect.value);
  showWeather();
});
showWeather();
