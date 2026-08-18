// ---------------------------------------------------------------------
// VENDORED COPY — do not hand-edit.
// Source of truth: frontend/quickbite/src/constants/mockMenuData.js
// Copied verbatim (data + logic unchanged) so the backend seed script
// (see src/seed/seed.js) can reuse the exact same menu template,
// customization groups, and per-restaurant "personalization" generator
// the frontend renders from, instead of hundreds of objects being
// retyped by hand. Re-copy this file if the frontend mock data changes.
// ---------------------------------------------------------------------

// Mock data only — no backend. Every restaurant shares this menu template;
// generateMenuForRestaurant() deterministically "personalizes" prices,
// best-seller / recommended tags per restaurant id so the UI has variety
// without needing a server. Swap for a real menu API later without
// touching any component — they only ever import getMenuForRestaurant /
// getRestaurantExtras from this file.

// ---------------------------------------------------------------------
// Seeded RNG so the same restaurant id always renders the same menu
// (no layout shift / flicker between re-renders, unlike Math.random()).
// ---------------------------------------------------------------------
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------
// Reusable customization option groups
// ---------------------------------------------------------------------
const PIZZA_CUSTOMIZATIONS = [
  {
    id: "size",
    label: "Choose size",
    type: "single",
    required: true,
    options: [
      { id: "reg", label: "Regular (8\")", price: 0 },
      { id: "med", label: "Medium (10\")", price: 80 },
      { id: "large", label: "Large (12\")", price: 150 },
    ],
  },
  {
    id: "toppings",
    label: "Extra toppings",
    type: "multiple",
    required: false,
    options: [
      { id: "cheese", label: "Extra cheese", price: 40 },
      { id: "olives", label: "Olives", price: 30 },
      { id: "jalapeno", label: "Jalapeños", price: 25 },
      { id: "mushroom", label: "Mushroom", price: 35 },
    ],
  },
];

const BURGER_CUSTOMIZATIONS = [
  {
    id: "patty",
    label: "Patty",
    type: "single",
    required: true,
    options: [
      { id: "single", label: "Single patty", price: 0 },
      { id: "double", label: "Double patty", price: 60 },
    ],
  },
  {
    id: "addons",
    label: "Add-ons",
    type: "multiple",
    required: false,
    options: [
      { id: "cheese", label: "Extra cheese slice", price: 20 },
      { id: "bacon", label: "Crispy bacon", price: 45 },
      { id: "egg", label: "Fried egg", price: 25 },
    ],
  },
];

const SPICE_CUSTOMIZATIONS = [
  {
    id: "spice",
    label: "Spice level",
    type: "single",
    required: true,
    options: [
      { id: "mild", label: "Mild", price: 0 },
      { id: "medium", label: "Medium", price: 0 },
      { id: "hot", label: "Extra hot", price: 0 },
    ],
  },
];

const DRINK_CUSTOMIZATIONS = [
  {
    id: "size",
    label: "Size",
    type: "single",
    required: true,
    options: [
      { id: "reg", label: "Regular", price: 0 },
      { id: "large", label: "Large", price: 40 },
    ],
  },
  {
    id: "ice",
    label: "Ice level",
    type: "single",
    required: false,
    options: [
      { id: "normal", label: "Normal ice", price: 0 },
      { id: "less", label: "Less ice", price: 0 },
      { id: "none", label: "No ice", price: 0 },
    ],
  },
];

// ---------------------------------------------------------------------
// Menu template — 6 categories, ~4 items each. `basePrice` is jittered
// per-restaurant by the seeded RNG so every restaurant's menu feels
// distinct while staying deterministic across renders.
// ---------------------------------------------------------------------
export const MENU_TEMPLATE = [
  {
    id: "starters",
    name: "Starters",
    items: [
      {
        id: "s-paneer-tikka",
        name: "Paneer Tikka Skewers",
        description: "Char-grilled cottage cheese marinated in smoky yogurt spices, served with mint chutney.",
        image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
        basePrice: 219,
        calories: 310,
        prepTime: 15,
        rating: 4.4,
        veg: true,
        customizations: SPICE_CUSTOMIZATIONS,
      },
      {
        id: "s-chicken-65",
        name: "Chicken 65",
        description: "Deep-fried curry-leaf chicken bites tossed in a tangy red chilli glaze.",
        image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80",
        basePrice: 259,
        calories: 420,
        prepTime: 18,
        rating: 4.5,
        veg: false,
        customizations: SPICE_CUSTOMIZATIONS,
      },
      {
        id: "s-momos",
        name: "Steamed Veg Momos",
        description: "Hand-folded dumplings packed with cabbage and carrot, served with schezwan dip.",
        image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=600&q=80",
        basePrice: 179,
        calories: 260,
        prepTime: 14,
        rating: 4.3,
        veg: true,
      },
      {
        id: "s-fries",
        name: "Peri Peri Fries",
        description: "Crisp golden fries tossed in a smoky peri-peri seasoning.",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80",
        basePrice: 139,
        calories: 380,
        prepTime: 10,
        rating: 4.2,
        veg: true,
      },
    ],
  },
  {
    id: "pizza",
    name: "Pizza",
    items: [
      {
        id: "p-margherita",
        name: "Classic Margherita",
        description: "San Marzano tomato sauce, fresh mozzarella and basil on a hand-tossed base.",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
        basePrice: 249,
        calories: 780,
        prepTime: 20,
        rating: 4.6,
        veg: true,
        isBestSellerEligible: true,
        customizations: PIZZA_CUSTOMIZATIONS,
      },
      {
        id: "p-pepperoni",
        name: "Loaded Pepperoni",
        description: "Double pepperoni, mozzarella and oregano on a crisp thin crust.",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80",
        basePrice: 329,
        calories: 890,
        prepTime: 22,
        rating: 4.7,
        veg: false,
        isBestSellerEligible: true,
        customizations: PIZZA_CUSTOMIZATIONS,
      },
      {
        id: "p-veggie",
        name: "Farmhouse Veggie",
        description: "Bell peppers, onion, sweetcorn and olives over a garlic-butter base.",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
        basePrice: 289,
        calories: 720,
        prepTime: 20,
        rating: 4.3,
        veg: true,
        customizations: PIZZA_CUSTOMIZATIONS,
      },
    ],
  },
  {
    id: "burger",
    name: "Burger",
    items: [
      {
        id: "b-classic-cheese",
        name: "Classic Cheese Burger",
        description: "Grilled beef patty, cheddar, lettuce and house sauce in a toasted brioche bun.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
        basePrice: 199,
        calories: 640,
        prepTime: 16,
        rating: 4.5,
        veg: false,
        isBestSellerEligible: true,
        customizations: BURGER_CUSTOMIZATIONS,
      },
      {
        id: "b-crispy-paneer",
        name: "Crispy Paneer Burger",
        description: "Golden-fried paneer steak, slaw and mint mayo in a sesame bun.",
        image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=600&q=80",
        basePrice: 179,
        calories: 560,
        prepTime: 15,
        rating: 4.4,
        veg: true,
        customizations: BURGER_CUSTOMIZATIONS,
      },
      {
        id: "b-grilled-chicken",
        name: "Grilled Chicken Burger",
        description: "Flame-grilled chicken breast, lettuce and chipotle mayo.",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80",
        basePrice: 219,
        calories: 610,
        prepTime: 17,
        rating: 4.4,
        veg: false,
        customizations: BURGER_CUSTOMIZATIONS,
      },
    ],
  },
  {
    id: "mains",
    name: "Mains",
    items: [
      {
        id: "m-butter-chicken",
        name: "Butter Chicken",
        description: "Tandoori chicken simmered in a velvety tomato-butter gravy, finished with cream.",
        image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=600&q=80",
        basePrice: 349,
        calories: 520,
        prepTime: 24,
        rating: 4.7,
        veg: false,
        isBestSellerEligible: true,
        customizations: SPICE_CUSTOMIZATIONS,
      },
      {
        id: "m-paneer-lababdar",
        name: "Paneer Lababdar",
        description: "Cottage cheese cubes in a rich cashew-tomato gravy.",
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
        basePrice: 289,
        calories: 460,
        prepTime: 22,
        rating: 4.5,
        veg: true,
        customizations: SPICE_CUSTOMIZATIONS,
      },
      {
        id: "m-biryani",
        name: "Hyderabadi Biryani",
        description: "Long-grain basmati layered with slow-cooked masala and fried onions.",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
        basePrice: 299,
        calories: 680,
        prepTime: 28,
        rating: 4.6,
        veg: false,
        isBestSellerEligible: true,
        customizations: SPICE_CUSTOMIZATIONS,
      },
      {
        id: "m-noodles",
        name: "Wok-Tossed Noodles",
        description: "Hakka noodles stir-fried with crunchy vegetables in a garlic-soy glaze.",
        image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=600&q=80",
        basePrice: 229,
        calories: 490,
        prepTime: 18,
        rating: 4.3,
        veg: true,
      },
    ],
  },
  {
    id: "desserts",
    name: "Desserts",
    items: [
      {
        id: "d-chocolate-cake",
        name: "Molten Chocolate Cake",
        description: "Warm dark-chocolate cake with a gooey liquid centre, dusted with cocoa.",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
        basePrice: 159,
        calories: 450,
        prepTime: 12,
        rating: 4.8,
        veg: true,
        isBestSellerEligible: true,
      },
      {
        id: "d-cheesecake",
        name: "New York Cheesecake",
        description: "Classic baked cheesecake on a buttery biscuit crust.",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
        basePrice: 179,
        calories: 480,
        prepTime: 10,
        rating: 4.6,
        veg: true,
      },
      {
        id: "d-icecream",
        name: "Belgian Chocolate Ice Cream",
        description: "Two scoops of rich, slow-churned Belgian chocolate ice cream.",
        image: "https://images.unsplash.com/photo-1560008581-09826d1de69e?auto=format&fit=crop&w=600&q=80",
        basePrice: 99,
        calories: 320,
        prepTime: 5,
        rating: 4.5,
        veg: true,
      },
    ],
  },
  {
    id: "drinks",
    name: "Drinks",
    items: [
      {
        id: "dr-cola",
        name: "Chilled Cola",
        description: "Ice-cold classic cola, served straight from the bottle.",
        image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=600&q=80",
        basePrice: 60,
        calories: 140,
        prepTime: 3,
        rating: 4.2,
        veg: true,
        customizations: DRINK_CUSTOMIZATIONS,
      },
      {
        id: "dr-lemonade",
        name: "Fresh Mint Lemonade",
        description: "Muddled mint and lime juice over crushed ice.",
        image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80",
        basePrice: 89,
        calories: 90,
        prepTime: 5,
        rating: 4.5,
        veg: true,
        isBestSellerEligible: true,
        customizations: DRINK_CUSTOMIZATIONS,
      },
      {
        id: "dr-shake",
        name: "Belgian Chocolate Shake",
        description: "Thick milkshake blended with real chocolate and topped with cream.",
        image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=600&q=80",
        basePrice: 149,
        calories: 410,
        prepTime: 6,
        rating: 4.6,
        veg: true,
        customizations: DRINK_CUSTOMIZATIONS,
      },
    ],
  },
];

// ---------------------------------------------------------------------
// Per-restaurant menu generator — deterministic "personalization"
// ---------------------------------------------------------------------
export function getMenuForRestaurant(restaurantId) {
  const rand = mulberry32(hashString(restaurantId || "default"));

  // Jitter price ±15%, round to nearest 9 for a menu-card feel.
  const jitterPrice = (base) => {
    const factor = 0.85 + rand() * 0.3;
    return Math.max(49, Math.round((base * factor) / 10) * 10 - 1);
  };

  const eligibleBestSellers = [];
  const allItemIds = [];

  const categories = MENU_TEMPLATE.map((cat) => ({
    ...cat,
    items: cat.items.map((item) => {
      const price = jitterPrice(item.basePrice);
      allItemIds.push(item.id);
      if (item.isBestSellerEligible) eligibleBestSellers.push(item.id);
      return { ...item, price, category: cat.name, categoryId: cat.id };
    }),
  }));

  // Pick 4 best sellers (from eligible pool) and 4 recommended (from the rest),
  // deterministically shuffled per restaurant.
  const shuffle = (arr) =>
    [...arr]
      .map((v) => ({ v, r: rand() }))
      .sort((a, b) => a.r - b.r)
      .map(({ v }) => v);

  const bestSellerIds = new Set(shuffle(eligibleBestSellers).slice(0, 4));
  const remaining = allItemIds.filter((id) => !bestSellerIds.has(id));
  const recommendedIds = new Set(shuffle(remaining).slice(0, 4));

  const flatItems = categories.flatMap((c) => c.items);
  const withFlags = flatItems.map((item) => ({
    ...item,
    isBestSeller: bestSellerIds.has(item.id),
    isRecommended: recommendedIds.has(item.id),
  }));

  const byId = Object.fromEntries(withFlags.map((i) => [i.id, i]));
  const categoriesWithFlags = categories.map((c) => ({
    ...c,
    items: c.items.map((i) => byId[i.id]),
  }));

  return {
    categories: categoriesWithFlags,
    bestSellers: withFlags.filter((i) => i.isBestSeller),
    recommended: withFlags.filter((i) => i.isRecommended),
  };
}

// ---------------------------------------------------------------------
// Extra restaurant profile data (description, address, hours, contact)
// not present on the lightweight listing-page mock — deterministic
// per restaurant id so it's stable across renders/navigations.
// ---------------------------------------------------------------------
const AREA_POOL = [
  "Connaught Place, New Delhi",
  "Hauz Khas Village, New Delhi",
  "Khan Market, New Delhi",
  "Cyber Hub, Gurugram",
  "Saket District Centre, New Delhi",
  "Greater Kailash I, New Delhi",
  "Vasant Kunj, New Delhi",
  "Rajouri Garden, New Delhi",
  "Lajpat Nagar, New Delhi",
  "Karol Bagh, New Delhi",
  "Nehru Place, New Delhi",
  "Malviya Nagar, New Delhi",
  "Pitampura, New Delhi",
  "Dwarka Sector 12, New Delhi",
  "Green Park, New Delhi",
  "Janakpuri District Centre, New Delhi",
  "Chandni Chowk, New Delhi",
  "Rohini Sector 7, New Delhi",
];

const HOUR_PATTERNS = [
  { open: 10, close: 23 },
  { open: 11, close: 23.5 },
  { open: 9, close: 22 },
  { open: 8, close: 21 },
  { open: 12, close: 0 },
];

function formatHour(h) {
  const hour = Math.floor(h % 24);
  const mins = h % 1 === 0.5 ? "30" : "00";
  const period = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${mins} ${period}`;
}

export function getRestaurantExtras(restaurant) {
  const rand = mulberry32(hashString(restaurant.id));
  const area = AREA_POOL[Math.floor(rand() * AREA_POOL.length)];
  const hours = HOUR_PATTERNS[Math.floor(rand() * HOUR_PATTERNS.length)];
  const phone = `+91 98${Math.floor(10000000 + rand() * 89999999)}`;

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const closeHour = hours.close === 0 ? 24 : hours.close;
  const isOpenNow = currentHour >= hours.open && currentHour < closeHour;

  const priceRange =
    restaurant.priceForTwo < 300 ? "₹" : restaurant.priceForTwo < 550 ? "₹₹" : "₹₹₹";

  const cuisineText = restaurant.cuisines.join(" & ");

  const logo = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    restaurant.name
  )}&background=FF4B36&color=FFF6EA&bold=true&size=128&font-size=0.38`;

  const genericOffers = [
    "Flat 10% OFF on orders above ₹499",
    "Free cutlery & extra sauces on request",
  ];

  return {
    logo,
    description: `${restaurant.name} serves up authentic ${cuisineText} in a warm, casual setting — made fresh to order and packed for delivery within minutes of leaving the kitchen.`,
    address: `${Math.floor(1 + rand() * 200)}, ${area}`,
    hoursLabel: `${formatHour(hours.open)} – ${formatHour(hours.close === 0 ? 24 : hours.close)}`,
    contact: phone,
    isOpenNow,
    priceRange,
    offers: restaurant.offer ? [restaurant.offer, ...genericOffers] : genericOffers,
  };
}
