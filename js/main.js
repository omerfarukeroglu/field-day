// Shared by every page: storage, header, product cards, cart and form helpers.

const load = (key, fallback) => JSON.parse(localStorage.getItem(key)) ?? fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// Visitors who asked their computer for less motion skip straight to the end of every animation.
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const animate = (element, frames, duration) =>
  element.animate(frames, { duration: lessMotion.matches ? 0 : duration, easing: "ease-out" }).finished;

// ---------- Header ----------
document.querySelector("#delivery-notice").textContent = t("Free delivery on orders over {price}", { price: formatPrice(FREE_DELIVERY_FROM) });

function updateHeader() {
  const count = Object.values(load("cart", {})).reduce((sum, n) => sum + n, 0);
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#cart-count").hidden = count === 0;

  const user = load("currentUser");
  // textContent, not innerHTML: the name is typed by the user, so it must never run as HTML.
  document.querySelector("#account-link").textContent = user ? user.name.split(" ")[0] : t("Login");

  const avatar = document.querySelector("#header-avatar");
  avatar.hidden = !user;
  avatar.previousElementSibling.toggleAttribute("hidden", !avatar.hidden); // the plain user icon
  if (user) showAvatar(avatar, user);

  document.querySelector("#account-menu").innerHTML = user
    ? `<a href="account.html#orders">${t("Orders")}</a>
      <a href="account.html#saved">${t("Saved products")}</a>
      <a href="account.html#details">${t("Your details")}</a>
      <button data-logout>${t("Log out")}</button>`
    : `<a href="account.html">${t("Log in")}</a>
      <a href="account.html#register-form">${t("Create an account")}</a>`;
}

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-logout]")) return;
  localStorage.removeItem("currentUser");
  location.href = "account.html"; // google-login.js logs out of Firebase there
});

// Escape closes a menu that was opened with the keyboard.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && event.target.closest(".has-menu")) event.target.blur();
});

// Shows the first letter of the name, then the Google photo once it has loaded.
function showAvatar(box, user) {
  box.textContent = user.name[0].toUpperCase();
  if (!user.photo) return;
  const image = new Image();
  image.referrerPolicy = "no-referrer"; // Google can refuse photo requests that name another site
  image.alt = "";
  image.onload = () => box.replaceChildren(image);
  image.src = user.photo;
}

// Products open in new tabs. "storage" fires in the other tabs, so every open tab shows the same cart.
window.addEventListener("storage", updateHeader);

// A product that was taken off the list may still be in somebody's cart, so drop ids we no longer know.
save("cart", Object.fromEntries(Object.entries(load("cart", {})).filter(([id]) => findProduct(id))));

const themeSwitch = document.querySelector("#theme-switch");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute("aria-checked", theme === "dark");
}

themeSwitch.addEventListener("click", async () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", theme);

  // Older browsers, and people who asked for less motion, get an instant change.
  if (!document.startViewTransition || lessMotion.matches) {
    return setTheme(theme);
  }
  // The new theme spreads out as a circle from the switch.
  const { left, top, width, height } = themeSwitch.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  try {
    await document.startViewTransition(() => setTheme(theme)).ready;
  } catch {
    return; // pressed again before the animation could start
  }
  document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    { duration: 450, easing: "ease-in", pseudoElement: "::view-transition-new(root)" });
});

// ---------- Cart and wishlist ----------
// Whatever is typed, a quantity is a whole number from 1 to 99.
const validQuantity = (number) => Math.min(Math.max(Math.floor(number) || 1, 1), 99);

function addToCart(id, quantity = 1) {
  const cart = load("cart", {});
  cart[id] = validQuantity((cart[id] ?? 0) + quantity);
  save("cart", cart);
  updateHeader();
  showMessage(t("{name} added to cart", { name: findProduct(id).name }), `<a href="cart.html">${t("View cart")}</a>`);
}

// A copy of the product photo flies into the cart, then the number on the cart jumps.
async function flyToCart(photo) {
  const from = photo.getBoundingClientRect();
  const to = document.querySelector(".header-actions [href='cart.html'] .icon").getBoundingClientRect();
  const copy = photo.cloneNode();
  copy.className = "flying";
  copy.style.cssText = `left: ${from.left}px; top: ${from.top}px; width: ${from.width}px`;
  document.body.append(copy);
  await animate(copy, { translate: ["0 0", `${to.left - from.left}px ${to.top - from.top}px`], scale: [1, to.width / from.width], opacity: [1, 0.4] }, 600);
  copy.remove();
  animate(document.querySelector("#cart-count"), { scale: [1, 1.5, 1] }, 300);
}

// Every account has its own wishlist. Guests have none: they are asked to log in first.
const wishlistKey = () => `wishlist:${load("currentUser", {}).email}`;
const loadSaved = () => (load("currentUser") ? load(wishlistKey(), []).filter(findProduct) : []);

function toggleSaved(id) {
  if (!load("currentUser")) {
    showMessage(t("Log in to save products"), `<a href="account.html#saved">${t("Log in")}</a>`);
    return;
  }
  const saved = loadSaved();
  const isSaved = saved.includes(id);
  save(wishlistKey(), isSaved ? saved.filter((savedId) => savedId !== id) : [...saved, id]);
  document.querySelectorAll(`[data-save="${id}"]`).forEach((button) => {
    button.setAttribute("aria-pressed", !isSaved);
    animate(button.firstElementChild, { scale: [1, 1.35, 1] }, 300);
  });
}

// One listener for all buttons, so it also works for cards that are created later.
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add], [data-save]");
  if (!button) return;
  if (button.dataset.save) return toggleSaved(button.dataset.save);
  // Only the product page has a quantity box.
  addToCart(button.dataset.add, button.matches("#detail *") ? Number(document.querySelector("#quantity").value) : 1);
  flyToCart(button.closest(".product, #detail").querySelector("img"));
  button.textContent = t("Added ✓");
  setTimeout(() => (button.textContent = t("Add to cart")), 1500);
});

// "windbreaker|Navy|M" -> "Navy, M"
const optionText = (key) => key.split("|").slice(1).map((option) => t(option)).join(", ");

let messageTimer;
// "action" is an optional link or button shown after the text.
function showMessage(text, action = "") {
  const box = document.querySelector("#message");
  box.innerHTML = `${text} ${action}`;
  box.classList.add("visible");
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => box.classList.remove("visible"), 4000);
}

// ---------- Product cards ----------
function saveButton(product) {
  const pressed = loadSaved().includes(product.id);
  return `<button class="save" data-save="${product.id}" aria-pressed="${pressed}" aria-label="${t("Save {name}", product)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4 12.6A5 5 0 0 1 12 6.7a5 5 0 0 1 8 5.9Z"/></svg>
  </button>`;
}

// Products open in a new tab on bigger screens. On phones, switching tabs is a nuisance.
const newTab = matchMedia("(min-width: 700px)").matches ? 'target="_blank"' : "";

// Small dots that show which colours a product comes in
function colourDots(colours) {
  if (!colours) return "";
  return `<span class="dots" role="img" aria-label="${colours.map((colour) => t(colour)).join(", ")}">
    ${colours.map((colour) => `<span style="background: ${COLOURS[colour]}"></span>`).join("")}
  </span>`;
}

function productCard(product) {
  const rating = load("ratings", {})[product.id];
  return `<li class="product">
    <a href="product-detail.html?id=${product.id}" ${newTab}>
      <span class="photo"><img src="images/${product.id}.jpg" alt="" width="900" height="900" loading="lazy"></span>
      <h3>${product.name}</h3>
    </a>
    ${saveButton(product)}
    <p class="category">${t(product.category)}${rating ? ` <span class="rating" aria-label="${t("Your rating")}: ${rating}">★ ${rating}</span>` : ""}${colourDots(product.colours)}</p>
    <p class="price">${formatPrice(product.price)}</p>
    ${deliveryFee(product.price) ? "" : `<p class="free">${t("Free delivery")}</p>`}
    ${product.mustChooseSize
      ? `<a class="button secondary" href="product-detail.html?id=${product.id}" ${newTab}>${t("Choose a size")}</a>`
      : `<button class="button secondary" data-add="${cartKey(product.id, product.colours?.[0], Object.keys(product.sizes ?? {})[0])}" aria-label="${t("Add {name} to cart", product)}">${t("Add to cart")}</button>`}
  </li>`;
}

function showProducts(selector, products) {
  document.querySelector(selector).innerHTML = products.map(productCard).join("");
}

// The last products this visitor opened, newest first
function showRecent(currentId) {
  const ids = load("recent", []).filter((id) => id !== currentId && findProduct(id)).slice(0, 4);
  document.querySelector("#recent-section").hidden = ids.length === 0;
  showProducts("#recent", ids.map(findProduct));
}

// ---------- Forms ----------
// Writes a message under an invalid field. The rules (required, pattern...) are in the HTML.
function validateField(field) {
  const message = field.validity.valid ? "" : field.validity.valueMissing ? t("Please fill this in.") : field.dataset.error;
  document.querySelector(`#${field.id}-error`).textContent = message;
  field.setAttribute("aria-invalid", !field.validity.valid);
}

// A field that was wrong is checked again on every key, so the message goes away as soon as it is fixed.
document.addEventListener("input", (event) => {
  if (event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
});

// Leaving a half-typed field shows what is wrong with it. An empty one can wait for the button.
document.addEventListener("focusout", (event) => {
  if (event.target.dataset.error && event.target.value) validateField(event.target);
});

function validateForm(form) {
  const fields = [...form.querySelectorAll("input[required], textarea[required]")];
  fields.forEach(validateField);
  const firstInvalid = fields.find((field) => !field.validity.valid);
  firstInvalid?.focus();
  return !firstInvalid;
}

setTheme(document.documentElement.dataset.theme);
updateHeader();
