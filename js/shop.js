const filters = document.querySelector("#filters");

const searchBox = document.querySelector(".site-search input");

// The filters live in the address (?category=Play&price=500), so links, refresh and "back" keep them.
const address = new URLSearchParams(location.search);
searchBox.value = address.get("search") ?? "";
filters.elements.category.value = address.get("category") ?? "All"; // an unknown category changes nothing
filters.elements.price.value = address.get("price") ?? filters.elements.price.max;
filters.elements.sort.value = address.get("sort") ?? "popular";
if (!filters.elements.sort.value) filters.elements.sort.value = "popular";
filters.elements.saved.checked = address.has("saved");
filters.elements.saved.closest("label").hidden = !load("currentUser"); // guests have no wishlist

function updateAddress() {
  const { category, price, saved, sort } = filters.elements;
  const active = new URLSearchParams();
  if (searchBox.value.trim()) active.set("search", searchBox.value.trim());
  if (category.value !== "All") active.set("category", category.value);
  if (price.value !== price.max) active.set("price", price.value);
  if (saved.checked) active.set("saved", "1");
  if (sort.value !== "popular") active.set("sort", sort.value);
  history.replaceState(null, "", String(active) ? `?${active}` : location.pathname);
}

const SORT = {
  popular: (a, b) => Boolean(b.popular) - Boolean(a.popular),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

// One small button per active filter. Pressing it switches that filter off.
function showActiveFilters() {
  const { category, price, saved } = filters.elements;
  const active = [];
  if (searchBox.value.trim()) active.push([`"${searchBox.value.trim()}"`, () => (searchBox.value = "")]);
  if (category.value !== "All") active.push([t(category.value), () => (category.value = "All")]);
  if (price.value !== price.max) active.push([t("Up to {price}", { price: formatPrice(Number(price.value)) }), () => (price.value = price.max)]);
  if (saved.checked) active.push([t("Saved"), () => (saved.checked = false)]);

  document.querySelector("#active-filters").replaceChildren(...active.map(([label, switchOff]) => {
    const button = document.createElement("button");
    button.textContent = `${label} ×`; // textContent, because the search text is typed by the visitor
    button.setAttribute("aria-label", t("Remove filter {label}", { label }));
    button.addEventListener("click", () => {
      switchOff();
      updateShop();
    });
    const item = document.createElement("li");
    item.append(button);
    return item;
  }));
}

function updateShop() {
  const { category, price, saved, sort } = filters.elements;
  const results = filterProducts({
    search: searchBox.value,
    category: category.value,
    maxPrice: Number(price.value),
    savedIds: saved.checked ? loadSaved() : null,
  }).sort(SORT[sort.value]);
  document.querySelector("h1").textContent = t(category.value === "All" ? "All products" : category.value);
  document.querySelectorAll(".site-header nav a").forEach((link) => {
    const linkCategory = new URL(link.href).searchParams.get("category") ?? "All";
    link.ariaCurrent = link.pathname === location.pathname && linkCategory === category.value ? "page" : null; // null removes it
  });
  price.style.setProperty("--fill", `${((price.value - price.min) / (price.max - price.min)) * 100}%`);
  document.querySelector("#price-label").textContent = formatPrice(Number(price.value));
  document.querySelector("#result-count").textContent = results.length === 1 ? t("1 product") : t("{count} products", { count: results.length });
  document.querySelector("#no-results").hidden = results.length > 0;
  showProducts("#products", results);
  showActiveFilters();
  updateAddress();
}

// Phones only: the filters stay closed until this button is pressed.
const filterButton = document.querySelector("#filter-button");
filterButton.addEventListener("click", () => {
  filterButton.setAttribute("aria-expanded", filters.classList.toggle("open"));
});

filters.addEventListener("input", updateShop);
filters.elements.sort.addEventListener("change", updateShop); // sits outside the form, so its events do not reach it
// On this page the search box filters while you type, so there is nothing to submit.
searchBox.addEventListener("input", updateShop);
searchBox.form.addEventListener("submit", (event) => event.preventDefault());
// "reset" fires before the fields are cleared, so wait one tick.
filters.addEventListener("reset", () => {
  searchBox.value = "";
  setTimeout(updateShop);
});

showProducts("#popular", PRODUCTS.filter((product) => product.popular));
updateShop();
