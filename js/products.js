// Product data. "weather" lists the conditions each product suits (see weatherType below).
const PRODUCTS = [
  { id: "picnic-blanket", name: "Picnic blanket", price: 890, category: "Sit", popular: true, weather: ["mild", "cold"],
    description: "Heavy striped cotton, 150 × 200 cm. Room for four people, or two people and a lot of food. Machine washable.",
    details: { Material: "100% cotton", Size: "150 × 200 cm", Care: "Machine wash at 30°" } },
  { id: "folding-stool", name: "Folding stool", price: 640, category: "Sit", weather: ["mild", "wind"],
    description: "Beech legs and a canvas seat. Folds flat enough to carry under one arm.",
    details: { Material: "Beech wood, cotton canvas", Size: "Seat 35 × 30 cm, 42 cm high", Care: "Wipe with a damp cloth" } },
  { id: "peshtemal", name: "Peshtemal", price: 420, category: "Sit", weather: ["hot"],
    description: "Flat-woven cotton towel that dries fast and packs small. Works as a towel, a wrap or something to sit on.",
    details: { Material: "100% cotton", Size: "90 × 170 cm", Care: "Machine wash at 30°" } },
  { id: "thermos", name: "Steel thermos", price: 1150, category: "Eat & drink", popular: true, weather: ["cold", "rain", "wind"],
    description: "One litre, double-walled steel. Holds about eight glasses of tea and keeps them hot through the evening.",
    details: { Material: "Stainless steel", Size: "1 litre, 30 cm high", Care: "Wash by hand" } },
  { id: "enamel-mug", name: "Enamel mug", price: 260, category: "Eat & drink", weather: ["cold"],
    description: "White enamel with a blue rim. Drop it and it chips, but it will not break.",
    details: { Material: "Enamelled steel", Size: "350 ml, 8 cm high", Care: "Dishwasher safe, not for microwaves" } },
  { id: "cooler-bag", name: "Cooler bag", price: 980, category: "Eat & drink", weather: ["hot"],
    description: "Insulated 15 litre bag with a wipe-clean lining. Fits drinks for four and a half watermelon.",
    details: { Material: "Polyester, foam insulation", Size: "15 litres, 30 × 20 × 25 cm", Care: "Wipe with a damp cloth" } },
  { id: "backgammon", name: "Backgammon set", price: 1450, category: "Play", popular: true, weather: ["mild"],
    description: "Wooden folding board with pieces and dice inside. Closes with a brass catch, so nothing gets lost in the grass.",
    details: { Material: "Walnut veneer, brass catch", Size: "Open 48 × 48 cm", Care: "Keep dry, wipe with a dry cloth" } },
  { id: "kite", name: "Diamond kite", price: 380, category: "Play", popular: true, weather: ["wind"],
    description: "Light nylon on a fibreglass frame with 50 metres of line. Flies best in a steady wind above 20 km/h.",
    details: { Material: "Nylon, fibreglass frame", Size: "90 × 70 cm, 50 m line", Care: "Dry before folding" } },
  { id: "frisbee", name: "Flying disc", price: 240, category: "Play", weather: ["mild", "hot"],
    description: "A plain 175 gram disc. Heavy enough to fly straight in a light breeze.",
    details: { Material: "Polyethylene", Size: "27 cm across, 175 g", Care: "Rinse with water" } },
  { id: "bucket-hat", name: "Bucket hat", price: 350, category: "Wear", weather: ["hot"],
    description: "Unlined cotton with a stitched brim. Rolls up into a pocket. One size, 58 cm.",
    details: { Material: "100% cotton", Size: "One size, 58 cm", Care: "Wash by hand" } },
  { id: "windbreaker", name: "Windbreaker", price: 1690, category: "Wear", weather: ["wind", "rain"],
    description: "Thin, hooded and showerproof, with a two-way zip. Packs into its own pocket. Sizes run slightly large.",
    details: { Material: "Nylon with a showerproof finish", Size: "S, M, L and XL", Care: "Machine wash at 30°" } },
  { id: "umbrella", name: "Umbrella", price: 720, category: "Wear", weather: ["rain"],
    description: "Eight fibreglass ribs that flex instead of snapping when the wind picks up. Wooden handle, 105 cm across.",
    details: { Material: "Polyester, fibreglass, wood", Size: "105 cm across, 88 cm long", Care: "Dry open after rain" } },
];

const findProduct = (id) => PRODUCTS.find((product) => product.id === id);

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

// The cart is an object of product id -> quantity, e.g. { kite: 2 }.
function cartTotal(cart) {
  return Object.entries(cart).reduce((sum, [id, quantity]) => sum + findProduct(id).price * quantity, 0);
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
