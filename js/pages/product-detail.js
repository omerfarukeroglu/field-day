// The product comes from the address: product-detail.html?id=kite. Links in the cart also have the colour and size.
const key = new URLSearchParams(location.search).get("id");
const product = findProduct(key);

// Radio buttons for colour and size options. They look like buttons, see .options in the CSS.
function colourButtons(colours = []) {
  if (!colours.length) return "";
  return `<fieldset class="options">
    <legend>${t("Colour")}: <span id="colour-name"></span></legend>
    ${colours.map((colour) => `<label class="swatch" style="background: ${COLOURS[colour]}">
      <input type="radio" name="colour" value="${colour}" aria-label="${t(colour)}" ${key.split("|").includes(colour) ? "checked" : ""}>
    </label>`).join("")}
  </fieldset>`;
}

function sizeButtons(title, sizes = []) {
  if (!sizes.length) return "";
  return `<fieldset class="options">
    <legend>${title}</legend>
    ${sizes.map((size) => `<label>
      <input type="radio" name="size" value="${size}" aria-label="${t(size)}" ${key.split("|").includes(size) ? "checked" : ""}>${size}
    </label>`).join("")}
  </fieldset>`;
}

if (product) {
  document.title = `${product.name} | Field Day`;
  const categoryLink = `shop.html?${new URLSearchParams({ category: product.category })}`;
  document.querySelector("#detail").innerHTML = `
    <nav class="breadcrumb" aria-label="${t("Breadcrumb")}">
      <a href="index.html">${t("Home")}</a> / <a href="${categoryLink}">${t(product.category)}</a> / <span aria-current="page">${product.name}</span>
    </nav>
    <div class="detail-photo">
      <div class="zoom" id="zoom"><img src="images/${product.id}.jpg" alt="${product.name}" width="900" height="900"></div>
      ${saveButton(product)}
    </div>
    <div>
      <h1>${product.name}</h1>
      <p class="price" id="price"></p>
      <p>${product.description}</p>
      <div id="options">
        ${colourButtons(product.colours)}
        ${sizeButtons(t(product.mustChooseSize ? "Your size" : "Size"), Object.keys(product.sizes ?? {}))}
      </div>
      <div class="actions">
        <strong class="bar-price" aria-hidden="true"></strong>
        <div class="stepper" id="stepper">
          <button data-step="-1" aria-label="${t("One less {name}", product)}" disabled>−</button>
          <input type="number" id="quantity" value="1" min="1" max="99" aria-label="${t("Quantity")}">
          <button data-step="1" aria-label="${t("One more {name}", product)}">+</button>
        </div>
        <button class="button" id="add-button">${t("Add to cart")}</button>
      </div>
      <p class="delivery" id="delivery"></p>
      <table class="specs">
        ${Object.entries(product.details).map(([label, text]) => `<tr><th scope="row">${t(label)}</th><td>${t(text)}</td></tr>`).join("")}
      </table>
      <fieldset class="stars" id="stars">
        <legend>${t("Your rating")}</legend>
        ${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="rating" value="${n}" aria-label="${t("{rating} out of 5", { rating: n })}">★</label>`).join("")}
      </fieldset>
    </div>`;

  // The chosen colour and size decide the photo, the price and what "Add to cart" adds.
  const options = document.querySelector("#options");
  const addButton = document.querySelector("#add-button");
  const chosenOption = (name) => options.querySelector(`[name=${name}]:checked`)?.value;
  function showChoice() {
    const colour = chosenOption("colour");
    const size = chosenOption("size");
    const chosen = cartKey(product.id, colour, size);
    document.querySelector("#zoom img").src = photoOf(chosen);
    const price = formatPrice(priceOf(chosen));
    document.querySelector("#price").textContent = price;
    document.querySelector(".bar-price").textContent = price;
    document.querySelector("#delivery").textContent = deliveryFee(priceOf(chosen))
      ? t("Delivery {fee}, free on orders over {limit}", { fee: formatPrice(DELIVERY_FEE), limit: formatPrice(FREE_DELIVERY_FROM) })
      : t("Free delivery on this product");
    if (colour) document.querySelector("#colour-name").textContent = t(colour);
    if (size || !product.mustChooseSize) addButton.dataset.add = chosen; // main.js listens for data-add
  }
  if (product.colours && !chosenOption("colour")) options.querySelector("[name=colour]").checked = true;
  if (product.sizes && !product.mustChooseSize && !chosenOption("size")) options.querySelector("[name=size]").checked = true;
  options.addEventListener("change", showChoice);
  showChoice();
  addButton.addEventListener("click", () => {
    if (addButton.dataset.add) return;
    showMessage(t("Choose a size first"));
    options.querySelector("[name=size]").focus();
  });

  // − and + change the number, which always stays between 1 and 99
  const stepper = document.querySelector("#stepper");
  const quantity = document.querySelector("#quantity");
  function setQuantity(number) {
    quantity.value = validQuantity(number);
    stepper.querySelector('[data-step="-1"]').disabled = quantity.value === "1";
    stepper.querySelector('[data-step="1"]').disabled = quantity.value === "99";
  }
  stepper.addEventListener("click", (event) => {
    if (event.target.dataset.step) setQuantity(Number(quantity.value) + Number(event.target.dataset.step));
  });
  quantity.addEventListener("change", () => setQuantity(Number(quantity.value)));

  // Zoom follows the mouse
  const zoom = document.querySelector("#zoom");
  zoom.addEventListener("mousemove", (event) => {
    zoom.style.setProperty("--x", `${(event.offsetX / zoom.clientWidth) * 100}%`);
    zoom.style.setProperty("--y", `${(event.offsetY / zoom.clientHeight) * 100}%`);
  });

  showRecent(product.id);
  save("recent", [product.id, ...load("recent", []).filter((id) => id !== product.id)].slice(0, 5));

  // Star rating, remembered per product. The CSS colours the stars.
  const stars = document.querySelector("#stars");
  const rating = load("ratings", {})[product.id];
  if (rating) stars.querySelector(`[value="${rating}"]`).checked = true;
  stars.addEventListener("change", (event) => {
    save("ratings", { ...load("ratings", {}), [product.id]: Number(event.target.value) });
    showMessage(t("You rated this {rating} out of 5", { rating: event.target.value }));
  });

  // Related products: same category first, then others to fill the row
  const sameCategory = (other) => other.category === product.category;
  const related = PRODUCTS.filter((other) => other !== product).sort((a, b) => sameCategory(b) - sameCategory(a));
  showProducts("#related", related.slice(0, 4));
} else {
  document.querySelector("#detail").innerHTML = `<div><h1>${t("Product not found")}</h1>
    <p>${t("The link may be wrong.")} <a href="shop.html">${t("See everything in the shop")}</a></p></div>`;
  document.querySelector("#related-section").hidden = true;
}
