const itemList = document.querySelector("#cart-items");

function showCart() {
  const cart = load("cart", {});
  const keys = Object.keys(cart);
  itemList.innerHTML = keys.map((key) => {
    const product = findProduct(key);
    const options = optionText(key);
    const name = `${product.name} ${options}`.trim();
    return `<li>
      <img src="${photoOf(key)}" alt="" width="900" height="900">
      <div>
        <h2><a href="product-detail.html?id=${encodeURIComponent(key)}">${product.name}</a></h2>
        ${options && `<p>${options}</p>`}
        <p>${t("{price} each", { price: formatPrice(priceOf(key)) })}</p>
      </div>
      <div class="stepper">
        <button data-step="-1" data-key="${key}" aria-label="${t("One less {name}", { name })}" ${cart[key] === 1 ? "disabled" : ""}>−</button>
        <input type="number" data-key="${key}" value="${cart[key]}" min="1" max="99" aria-label="${t("Quantity")}: ${name}">
        <button data-step="1" data-key="${key}" aria-label="${t("One more {name}", { name })}" ${cart[key] === 99 ? "disabled" : ""}>+</button>
      </div>
      <p class="price">${formatPrice(priceOf(key) * cart[key])}</p>
      <button class="link" data-remove="${key}" aria-label="${t("Remove {name}", { name })}">${t("Remove")}</button>
    </li>`;
  }).join("");
  const subtotal = cartTotal(cart);
  const delivery = deliveryFee(subtotal);
  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#cart-delivery").textContent = delivery ? formatPrice(delivery) : t("Free");
  document.querySelector("#cart-total").textContent = formatPrice(subtotal + delivery);
  document.querySelector("#delivery-message").textContent = delivery
    ? t("Add {price} more for free delivery", { price: formatPrice(FREE_DELIVERY_FROM - subtotal) })
    : t("Your order has free delivery");
  const progress = document.querySelector("#delivery-progress");
  progress.max = FREE_DELIVERY_FROM;
  progress.value = Math.min(subtotal, FREE_DELIVERY_FROM);

  document.querySelector("#cart").hidden = keys.length === 0;
  document.querySelector("#cart-empty").hidden = keys.length > 0;
  updateHeader();
}

function setQuantity(key, quantity) {
  const cart = load("cart", {});
  const direction = quantity < cart[key] ? -1 : 1;
  cart[key] = validQuantity(quantity);
  save("cart", cart);
  showCart();
  // The new number slides in from below for "+" and from above for "−".
  const row = itemList.querySelector(`input[data-key="${key}"]`).closest("li");
  const slideIn = { translate: [`0 ${direction * 0.75}rem`, "0 0"], opacity: [0, 1] };
  [row.querySelector("input"), row.querySelector(".price"), document.querySelector("#cart-total")].forEach((number) => animate(number, slideIn, 200));
}

itemList.addEventListener("change", (event) => {
  const { key } = event.target.dataset;
  setQuantity(key, Number(event.target.value));
  itemList.querySelector(`input[data-key="${key}"]`).focus();
});

itemList.addEventListener("click", (event) => {
  const { key, step } = event.target.dataset;
  if (!step) return;
  setQuantity(key, load("cart", {})[key] + Number(step));
  // The list was drawn again, so put the keyboard focus back (on the number if the button is now disabled).
  const button = itemList.querySelector(`[data-step="${step}"][data-key="${key}"]`);
  (button.disabled ? itemList.querySelector(`input[data-key="${key}"]`) : button).focus();
});

itemList.addEventListener("click", async (event) => {
  const key = event.target.dataset.remove;
  if (!key) return;
  const cart = load("cart", {});
  const quantity = cart[key]; // for "Undo"
  delete cart[key];
  save("cart", cart);
  showMessage(t("{name} removed", findProduct(key)), `<button class="link" id="undo-button">${t("Undo")}</button>`);
  document.querySelector("#undo-button").addEventListener("click", () => {
    setQuantity(key, quantity);
    document.querySelector("#message").classList.remove("visible");
  });

  // The row slides away and closes, then the list is drawn without it.
  const row = event.target.closest("li");
  row.inert = true; // no more clicks on it
  row.style.overflow = "hidden";
  await animate(row, { height: [`${row.offsetHeight}px`, "0"], paddingBlock: [getComputedStyle(row).paddingTop, "0"], opacity: [1, 0], translate: ["0 0", "-2rem 0"] }, 300);
  showCart();
});

document.querySelector("#order-button").addEventListener("click", () => {
  const user = load("currentUser");
  if (!user) return location.assign("account.html?from=cart");
  const cart = load("cart", {});
  const subtotal = cartTotal(cart);
  const order = { number: Date.now(), email: user.email, items: cart, total: subtotal + deliveryFee(subtotal) };
  save("orders", [order, ...load("orders", [])]);
  save("cart", {});
  showCart();
  document.querySelector("#cart-empty").hidden = true;
  document.querySelector("#order-name").textContent = user.name.split(" ")[0];
  document.querySelector("#order-done").hidden = false;
});

window.addEventListener("storage", showCart); // the cart changed in another tab

if (exchange.currency !== "TRY") {
  const note = document.querySelector("#exchange-note");
  note.textContent = t("Exchange rate of {date}. Orders are charged in lira.", { date: new Date(exchange.date).toLocaleDateString(locale) });
  note.hidden = false;
}

// Suggestions for an empty cart. Adding one from here should show it in the cart straight away.
showProducts("#popular", PRODUCTS.filter((product) => product.popular));
document.querySelector("#popular").addEventListener("click", (event) => {
  if (event.target.dataset.add) setTimeout(showCart); // after main.js has added it
});

showCart();
