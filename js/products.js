// Product data. "weather" lists the conditions each product suits (see weatherType below).
// "colours": the first one is on the main photo. "sizes": how much each size adds to the price.
// "mustChooseSize" is for clothes. Everything else starts with its first size.
const PRODUCTS = [
  { id: "picnic-blanket", name: "Picnic blanket", price: 890, category: "Sit", popular: true, weather: ["mild", "cold"],
    colours: ["Red", "Blue"], sizes: { "150 × 200 cm": 0, "200 × 200 cm": 260 },
    description: "Heavy striped cotton. Room for four people, or two people and a lot of food. Machine washable.",
    details: { Material: "100% cotton", Care: "Machine wash at 30°" } },
  { id: "folding-stool", name: "Folding stool", price: 640, category: "Sit", weather: ["mild", "wind"],
    colours: ["Natural", "Green"], sizes: { "42 cm": 0, "55 cm": 120 },
    description: "Beech legs and a canvas seat. Folds flat enough to carry under one arm.",
    details: { Material: "Beech wood, cotton canvas", Size: "Seat 35 × 30 cm", Care: "Wipe with a damp cloth" } },
  { id: "peshtemal", name: "Peshtemal", price: 420, category: "Sit", weather: ["hot"],
    colours: ["Blue", "Red"], sizes: { "90 × 170 cm": 0, "150 × 200 cm": 230 },
    description: "Flat-woven cotton towel that dries fast and packs small. Works as a towel, a wrap or something to sit on.",
    details: { Material: "100% cotton", Care: "Machine wash at 30°" } },
  { id: "thermos", name: "Steel thermos", price: 1150, category: "Eat & drink", popular: true, weather: ["cold", "rain", "wind"],
    colours: ["Steel", "Olive", "Navy"], sizes: { "1 L": 0, "2 L": 350 },
    description: "Double-walled steel that keeps tea hot through the evening. One litre is about eight glasses.",
    details: { Material: "Stainless steel", Care: "Wash by hand" } },
  { id: "enamel-mug", name: "Enamel mug", price: 260, category: "Eat & drink", weather: ["cold"],
    colours: ["White", "Green", "Red"], sizes: { "350 ml": 0, "500 ml": 60 },
    description: "Glossy enamel with a dark rim. Drop it and it chips, but it will not break.",
    details: { Material: "Enamelled steel", Care: "Dishwasher safe, not for microwaves" } },
  { id: "cooler-bag", name: "Cooler bag", price: 980, category: "Eat & drink", weather: ["hot"],
    colours: ["Navy", "Olive"], sizes: { "15 L": 0, "25 L": 270 },
    description: "Insulated bag with a wipe-clean lining. Even the small one fits drinks for four and half a watermelon.",
    details: { Material: "Polyester, foam insulation", Care: "Wipe with a damp cloth" } },
  { id: "backgammon", name: "Backgammon set", price: 1450, category: "Play", popular: true, weather: ["mild"],
    sizes: { "48 × 48 cm": 0, "58 × 58 cm": 450 },
    description: "Wooden folding board with pieces and dice inside. Closes with a brass catch, so nothing gets lost in the grass.",
    details: { Material: "Walnut veneer, brass catch", Care: "Keep dry, wipe with a dry cloth" } },
  { id: "kite", name: "Diamond kite", price: 380, category: "Play", popular: true, weather: ["wind"],
    colours: ["Blue", "Red"], sizes: { "90 × 70 cm": 0, "120 × 95 cm": 170 },
    description: "Light nylon on a fibreglass frame with 50 metres of line. Flies best in a steady wind above 20 km/h.",
    details: { Material: "Nylon, fibreglass frame", Care: "Dry before folding" } },
  { id: "frisbee", name: "Flying disc", price: 240, category: "Play", weather: ["mild", "hot"],
    colours: ["White", "Yellow", "Red"],
    description: "A plain 175 gram disc. Heavy enough to fly straight in a light breeze.",
    details: { Material: "Polyethylene", Size: "27 cm across, 175 g", Care: "Rinse with water" } },
  { id: "bucket-hat", name: "Bucket hat", price: 350, category: "Wear", weather: ["hot"],
    colours: ["Natural", "Olive", "Navy"], sizes: { "S/M": 0, "L/XL": 40 }, mustChooseSize: true,
    description: "Unlined cotton with a stitched brim. Rolls up into a pocket.",
    details: { Material: "100% cotton", Size: "S/M 56 cm, L/XL 59 cm", Care: "Wash by hand" } },
  { id: "windbreaker", name: "Windbreaker", price: 1690, category: "Wear", weather: ["wind", "rain"],
    colours: ["Yellow", "Navy", "Red"], sizes: { S: 0, M: 0, L: 100, XL: 200 }, mustChooseSize: true,
    description: "Thin, hooded and showerproof, with a two-way zip. Packs into its own pocket. Sizes run slightly large.",
    details: { Material: "Nylon with a showerproof finish", Care: "Machine wash at 30°" } },
  { id: "umbrella", name: "Umbrella", price: 720, category: "Wear", weather: ["rain"],
    colours: ["Green", "Navy"], sizes: { "105 cm": 0, "125 cm": 180 },
    description: "Eight fibreglass ribs that flex instead of snapping when the wind picks up. Wooden handle.",
    details: { Material: "Polyester, fibreglass, wood", Care: "Dry open after rain" } },
];

// The round colour buttons
const COLOURS = { Red: "#b8433f", Blue: "#3e639b", Natural: "#e4ddcf", Olive: "#6b7046", Navy: "#22304f", Yellow: "#f0b91d", Green: "#1f4d3a", Steel: "#b4b7b8", White: "#ffffff" };

// The same product in another colour or size is another line in the cart.
// So the cart uses keys like "windbreaker|Navy|M", always in the order product, colour, size.
const cartKey = (...parts) => parts.filter(Boolean).join("|");
const findProduct = (key) => PRODUCTS.find((product) => product.id === key?.split("|")[0]);

// "windbreaker|Navy|M" -> images/windbreaker-navy.jpg
function photoOf(key) {
  const { id, colours = [] } = findProduct(key);
  const colour = colours.slice(1).find((name) => key.split("|").includes(name));
  return `images/${id}${colour ? `-${colour.toLowerCase()}` : ""}.jpg`;
}

// Colours cost the same, bigger sizes cost more.
function priceOf(key) {
  const { price, sizes = {} } = findProduct(key);
  return price + (sizes[key.split("|").at(-1)] ?? 0);
}

// "Şemsiye" -> "semsiye", so a search works with or without Turkish letters and capitals.
const plainText = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i");

// Shop page: keep the products that match every active filter.
function filterProducts({ search = "", category = "All", maxPrice = Infinity, savedIds = null }) {
  return PRODUCTS.filter((product) =>
    plainText(product.name).includes(plainText(search.trim())) &&
    (category === "All" || product.category === category) &&
    product.price <= maxPrice &&
    (!savedIds || savedIds.includes(product.id)));
}

// The cart is an object of key -> quantity, e.g. { "umbrella|Navy|105 cm": 1 }.
function cartTotal(cart) {
  return Object.entries(cart).reduce((sum, [key, quantity]) => sum + priceOf(key) * quantity, 0);
}

const FREE_DELIVERY_FROM = 1500;
const DELIVERY_FEE = 79;
const deliveryFee = (subtotal) => (subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE);

// Turn the numbers from the weather API into one of our five conditions.
function weatherType({ temperature, wind, rain }) {
  if (rain > 0) return "rain";
  if (wind >= 25) return "wind";
  if (temperature < 15) return "cold";
  if (temperature >= 27) return "hot";
  return "mild";
}
