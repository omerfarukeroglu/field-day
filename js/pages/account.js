const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const loginError = document.querySelector("#login-error");
const googleButton = document.querySelector("#google-button");
const googleError = document.querySelector("#google-error");

// Show the account panel when logged in, otherwise the forms.
function showAccount() {
  const user = load("currentUser");
  document.querySelector("#profile").hidden = !user;
  document.querySelector("#guest").hidden = Boolean(user);
  updateHeader();
  if (!user) {
    showLoginReason();
    return;
  }

  showAvatar(document.querySelector("#avatar"), user);
  document.querySelector("#profile-name").textContent = user.name;
  document.querySelector("#profile-email").textContent = user.email;
  document.querySelector("#profile-provider").textContent = t(user.provider);
  document.querySelector("#details-name").value = user.name;

  const orders = load("orders", []).filter((order) => order.email === user.email);
  const saved = loadSaved().map(findProduct);
  document.querySelector("#order-count").textContent = orders.length;
  document.querySelector("#saved-count").textContent = saved.length;
  document.querySelector("#in-cart-count").textContent = document.querySelector("#cart-count").textContent;

  document.querySelector("#order-list").innerHTML = orders.map(orderCard).join("");
  document.querySelector("#no-orders").hidden = orders.length > 0;
  showProducts("#saved-list", saved);
  document.querySelector("#no-saved").hidden = saved.length > 0;
  showRecent();
}

// Tell visitors why they landed on the login page.
function showLoginReason() {
  const fromCart = new URLSearchParams(location.search).get("from") === "cart";
  let text = "";
  if (fromCart) text = t("Log in or create an account to complete your order. Your cart will be kept.");
  else if (location.hash === "#saved") text = t("Log in to see and save your favourite products.");
  document.querySelector("#login-reason").textContent = text;
}

// One form at a time: account.html#register-form opens the registration form.
function showForm() {
  const isNew = location.hash === "#register-form";
  loginForm.hidden = isNew;
  registerForm.hidden = !isNew;
  document.querySelector("#guest-title").textContent = isNew ? t("Create an account") : t("Log in");
}

// The order number is the time it was placed, so it also gives us the date.
function orderCard(order) {
  const date = new Date(order.number).toLocaleDateString(locale, { dateStyle: "long" });
  const photos = Object.entries(order.items).filter(([key]) => findProduct(key)).map(([key, quantity]) => `<li>
    <a href="product-detail.html?id=${encodeURIComponent(key)}" target="_blank"><img src="${photoOf(key)}" alt="${findProduct(key).name}" width="900" height="900"></a> ${optionText(key)} × ${quantity}
  </li>`);
  return `<li>
    <div><strong>${date}</strong><p>${t("Order {number}", order)}</p></div>
    <ul>${photos.join("")}</ul>
    <strong>${formatPrice(order.total)}</strong>
    <button class="button secondary" data-reorder="${order.number}">${t("Buy again")}</button>
  </li>`;
}

document.querySelector("#order-list").addEventListener("click", (event) => {
  const number = Number(event.target.dataset.reorder);
  if (!number) return;
  const order = load("orders", []).find((order) => order.number === number);
  Object.entries(order.items).forEach(([key, quantity]) => {
    if (findProduct(key)) addToCart(key, quantity);
  });
  location.href = "cart.html";
});

// The part after # in the address decides which section is open.
function showSection() {
  const wanted = document.querySelector(`.account-menu [href="${location.hash}"]`) ?? document.querySelector(".account-menu a");
  document.querySelectorAll(".account-menu a").forEach((link) => {
    link.ariaCurrent = link === wanted ? "true" : null; // null removes the attribute
    document.querySelector(link.hash).hidden = link !== wanted;
  });
}
window.addEventListener("hashchange", () => {
  showSection();
  showForm();
  showLoginReason();
});
window.addEventListener("storage", showAccount);
// Hearts and cart buttons on this page change the panel. main.js has already stored the change.
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-save]")) showAccount();
  if (event.target.closest("[data-add]")) document.querySelector("#in-cart-count").textContent = document.querySelector("#cart-count").textContent;
});

const detailsForm = document.querySelector("#details-form");
detailsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm(detailsForm)) return;
  const user = load("currentUser");
  const name = detailsForm.elements.name.value.trim();
  save("currentUser", { ...user, name });
  // Email accounts keep the new name for the next login. Google accounts get theirs from Google.
  if (user.provider !== "Google") {
    save("users", load("users", []).map((saved) => (saved.email === user.email ? { ...saved, name } : saved)));
  }
  showAccount();
  showMessage(t("Name saved"));
});

function logIn(user) {
  save("currentUser", user);
  if (new URLSearchParams(location.search).get("from") === "cart") location.href = "cart.html";
  else showAccount();
}

// ---------- Normal registration and login ----------
// We store a hash, so the password itself is never readable in localStorage.
// shortcut: SHA-256 in the browser is fine for a demo; a real shop must check passwords on a server.
async function hashPassword(email, password) {
  const bytes = new TextEncoder().encode(`${email}:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// The eye in every password field. The CSS draws or removes the line through it.
document.querySelectorAll(".password").forEach((box) => {
  box.insertAdjacentHTML("beforeend", `<button type="button" aria-label="${t("Show password")}">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4 20 20"/></svg>
  </button>`);
  const [field, eye] = box.children;
  eye.addEventListener("click", () => {
    const show = field.type === "password";
    field.type = show ? "text" : "password";
    eye.ariaLabel = show ? t("Hide password") : t("Show password");
    animate(eye.firstElementChild, { scale: ["1 1", "1 0.1", "1 1"] }, 250); // a blink
  });
});

registerForm.addEventListener("input", () => {
  const { password, confirm } = registerForm.elements;
  confirm.setCustomValidity(confirm.value === password.value ? "" : "mismatch");
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const { name, email, password } = registerForm.elements;
  if (!validateForm(registerForm)) return;

  const users = load("users", []);
  const address = email.value.trim().toLowerCase();
  if (users.some((user) => user.email === address)) {
    document.querySelector("#register-email-error").textContent = t("This email already has an account. Log in instead.");
    email.focus();
    return;
  }
  const newUser = { name: name.value.trim(), email: address };
  save("users", [...users, { ...newUser, passwordHash: await hashPassword(address, password.value) }]);
  registerForm.reset();
  logIn({ ...newUser, provider: "Email and password" });
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginError.textContent = "";
  if (!validateForm(loginForm)) return;

  const address = loginForm.elements.email.value.trim().toLowerCase();
  const passwordHash = await hashPassword(address, loginForm.elements.password.value);
  const user = load("users", []).find((user) => user.email === address && user.passwordHash === passwordHash);
  if (!user) {
    loginError.textContent = t("Wrong email or password.");
    animate(loginForm, { translate: ["0", "-0.5rem", "0.5rem", "-0.25rem", "0"] }, 300);
    return;
  }
  loginForm.reset();
  logIn({ name: user.name, email: user.email, provider: "Email and password" });
});

// google-login.js replaces this as soon as Firebase has loaded.
googleButton.onclick = () => {
  googleError.textContent = t("Google login isn't ready. Try again in a moment, or use an email and password instead.");
};

showAccount();
showSection();
showForm();
