// Checks the shop logic. Run with: node tests/test.js
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const code = fs.readFileSync(path.join(__dirname, "../js/products.js"), "utf8");
const { PRODUCTS, COLOURS, photoOf, cartKey, filterProducts, cartTotal, deliveryFee, weatherType } =
  new Function(`${code}; return { PRODUCTS, COLOURS, photoOf, cartKey, filterProducts, cartTotal, deliveryFee, weatherType };`)();

assert.equal(cartTotal({}), 0);
assert.equal(cartTotal({ kite: 2, thermos: 1 }), 1910);

assert.equal(cartTotal({ "windbreaker|Navy|M": 1, "windbreaker|Navy|L": 2 }), 5270);
assert.equal(cartTotal({ "umbrella|Green|125 cm": 1, "umbrella|Navy|125 cm": 1 }), 1800);
assert.equal(cartTotal({ "backgammon|58 × 58 cm": 1 }), 1900);
assert.equal(cartKey("kite", undefined, undefined), "kite");
assert.equal(photoOf("kite"), "images/kite.jpg");
assert.equal(photoOf("backgammon|58 × 58 cm"), "images/backgammon.jpg");
assert.equal(photoOf("windbreaker|Yellow|M"), "images/windbreaker.jpg");
assert.equal(photoOf("windbreaker|Navy|M"), "images/windbreaker-navy.jpg");

assert.equal(deliveryFee(1499), 79);
assert.equal(deliveryFee(1500), 0);

assert.equal(filterProducts({}).length, PRODUCTS.length);
assert.deepEqual(filterProducts({ search: " KITE " }).map((p) => p.id), ["kite"]);
assert.deepEqual(filterProducts({ search: "KİTE" }).map((p) => p.id), ["kite"]);
assert.ok(filterProducts({ category: "Play", maxPrice: 380 }).every((p) => p.category === "Play" && p.price <= 380));
assert.equal(filterProducts({ savedIds: [] }).length, 0);

assert.equal(weatherType({ temperature: 30, wind: 30, rain: 1 }), "rain");
assert.equal(weatherType({ temperature: 30, wind: 25, rain: 0 }), "wind");
assert.equal(weatherType({ temperature: 14, wind: 5, rain: 0 }), "cold");
assert.equal(weatherType({ temperature: 27, wind: 5, rain: 0 }), "hot");
assert.equal(weatherType({ temperature: 20, wind: 5, rain: 0 }), "mild");

// Every kind of weather needs three products to recommend, and every product needs its photo.
for (const type of ["rain", "wind", "cold", "hot", "mild"]) {
  assert.ok(PRODUCTS.filter((p) => p.weather.includes(type)).length >= 3, type);
}
for (const { id, colours = [""] } of PRODUCTS) {
  for (const colour of colours) {
    const photo = photoOf(cartKey(id, colour));
    assert.ok(fs.existsSync(path.join(__dirname, "..", photo)), `${photo} is missing`);
    assert.ok(!colour || COLOURS[colour], colour);
  }
}

// Prices: whole lira, but cents for the other currencies.
const currencyCode = fs.readFileSync(path.join(__dirname, "../js/currency.js"), "utf8").split("const currencySelect")[0];
const priceIn = (exchange, lira) =>
  new Function("localStorage", "locale", `${currencyCode}; return formatPrice;`)({ getItem: () => JSON.stringify(exchange) }, "en-US")(lira);
assert.equal(priceIn(null, 1450), "₺1,450");
assert.equal(priceIn({ currency: "USD", rate: 0.02 }, 1450), "$29.00");
assert.equal(priceIn({ currency: "EUR", rate: 0.0185 }, 89), "€1.65");

// Every sentence the scripts show, and every sentence in the HTML, needs a Turkish version.
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const i18n = read("js/i18n.js");
const TURKISH = new Function(`${i18n.slice(0, i18n.indexOf("const language"))}; return TURKISH;`)();
const sentences = new Set(PRODUCTS.flatMap((p) => [p.name, p.description, p.category, ...(p.colours ?? []), ...Object.entries(p.details).flat()]));
for (const file of fs.readdirSync(path.join(root, "js"), { recursive: true }).filter((name) => name.endsWith(".js"))) {
  for (const [, text] of read(`js/${file}`).matchAll(/\bt\("([^"]+)"/g)) if (file !== "i18n.js") sentences.add(text);
}
for (const [, text] of read("js/pages/home.js").matchAll(/^  \w+: "(.+)",$/gm)) sentences.add(text);
const NOT_TRANSLATED = ["ayse@example.com", "Field Day", "0", "₺ TRY", "$ USD", "€ EUR", "English", "Ankara", "Antalya", "Bursa", "İstanbul", "İzmir", "Trabzon"];
for (const file of fs.readdirSync(root).filter((name) => name.endsWith(".html"))) {
  const body = read(file).split("<body>")[1].replace(/<(script|svg)[\s\S]*?<\/\1>/g, "").replaceAll("&amp;", "&");
  for (const [, text] of body.matchAll(/>([^<>]+)</g)) if (text.trim()) sentences.add(text.trim());
  for (const [, text] of body.matchAll(/(?:placeholder|aria-label|alt|data-error)="([^"]+)"/g)) sentences.add(text);
}
for (const text of sentences) assert.ok(text in TURKISH || NOT_TRANSLATED.includes(text), `No Turkish for: ${text}`);

console.log("All tests passed");
