// Search suggestions, on every page except the shop (there the product list itself filters while you type).
const searchForm = document.querySelector(".site-search");
const searchInput = searchForm.querySelector("input");
const suggestions = document.querySelector("#suggestions");

function showSuggestions() {
  const text = searchInput.value.trim();
  suggestions.hidden = text.length < 2;
  if (suggestions.hidden) return;

  // Match the beginning of any word: "ta" finds "Tavla takımı" but not "çanta".
  const found = PRODUCTS.filter((product) => ` ${plainText(product.name)}`.includes(` ${plainText(text)}`));
  suggestions.innerHTML = found.slice(0, 5).map((product) => `<li><a href="product-detail.html?id=${product.id}">
      <img src="images/${product.id}.jpg" alt="" width="900" height="900">
      <span>${product.name}</span> <strong>${formatPrice(product.price)}</strong>
    </a></li>`).join("") || `<li class="nothing">${t("No products found")}</li>`;
}

searchInput.addEventListener("input", showSuggestions);
searchInput.addEventListener("focus", showSuggestions);

// Arrow keys move through the list, Escape closes it.
searchForm.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchInput.focus();
    suggestions.hidden = true;
  }
  if (suggestions.hidden || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
  const stops = [searchInput, ...suggestions.querySelectorAll("a")];
  const next = stops.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
  event.preventDefault();
  stops[(next + stops.length) % stops.length].focus();
});

// Close when the visitor clicks or tabs away.
document.addEventListener("click", (event) => {
  if (!searchForm.contains(event.target)) suggestions.hidden = true;
});
searchForm.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !searchForm.contains(event.relatedTarget)) suggestions.hidden = true;
});
