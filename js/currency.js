// Prices are in Turkish lira. Visitors can also see them in dollars or euros, at today's exchange rate.
const RATES_URL = "https://api.frankfurter.dev/v1/latest?base=TRY&symbols=USD,EUR";
const SYMBOLS = { TRY: "₺", USD: "$", EUR: "€" };

// Saved like { currency: "USD", rate: 0.0194, date: "2026-12-21", checked: "Mon Dec 21 2026" }.
const exchange = JSON.parse(localStorage.getItem("exchange")) ?? { currency: "TRY", rate: 1 };

// Every price on the site goes through this function.
function formatPrice(lira) {
  const digits = exchange.currency === "TRY" ? 0 : 2;
  return SYMBOLS[exchange.currency] + (lira * exchange.rate).toLocaleString(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

const currencySelect = document.querySelector("#currency");
currencySelect.value = exchange.currency;

// With a mouse, the same choices open as a menu. Phones use the list itself.
const currencyMenu = document.querySelector("#currency-menu");
currencyMenu.innerHTML = [...currencySelect.options].map(({ value, text }) =>
  `<button data-currency="${value}" aria-pressed="${value === exchange.currency}">${text}</button>`).join("");

async function changeCurrency(currency) {
  if (currency === "TRY") {
    localStorage.removeItem("exchange");
    location.reload();
    return;
  }
  showMessage(t("Getting today's exchange rate…"));
  try {
    const response = await fetch(RATES_URL);
    if (!response.ok) throw new Error(`Exchange rate API returned ${response.status}`);
    const { date, rates } = await response.json();
    localStorage.setItem("exchange", JSON.stringify({ currency, rate: rates[currency], date, checked: new Date().toDateString() }));
    location.reload(); // draws every price again
  } catch (error) {
    console.error(error);
    currencySelect.value = exchange.currency;
    showMessage(t("We couldn't get the exchange rate. Please try again later."));
  }
}

currencySelect.addEventListener("change", () => changeCurrency(currencySelect.value));
currencyMenu.addEventListener("click", (event) => {
  if (event.target.dataset.currency) changeCurrency(event.target.dataset.currency);
});

// A saved rate is used for one day, then we ask for a new one. "load": main.js must be ready first.
window.addEventListener("load", () => {
  if (exchange.currency !== "TRY" && exchange.checked !== new Date().toDateString()) changeCurrency(exchange.currency);
});
