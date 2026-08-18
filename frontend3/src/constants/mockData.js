// Static placeholder data for the Home page. Swapped for real API
// responses (services/restaurantService.js etc.) once the backend
// integration step happens — not part of this step's scope.

export const CATEGORIES = [
  { id: "biryani", name: "Biryani", image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=400&q=80" },
  { id: "pizza", name: "Pizza", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80" },
  { id: "burgers", name: "Burgers", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80" },
  { id: "sushi", name: "Sushi", image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=400&q=80" },
  { id: "desserts", name: "Desserts", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=400&q=80" },
  { id: "noodles", name: "Noodles", image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=400&q=80" },
  { id: "tacos", name: "Tacos", image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=400&q=80" },
  { id: "coffee", name: "Coffee", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80" },
];

export const FEATURED_RESTAURANTS = [
  {
    id: "r1",
    name: "Spice Route Kitchen",
    cuisine: "North Indian · Mughlai",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    time: "25–30 min",
    priceForTwo: "₹450 for two",
    promoted: true,
  },
  {
    id: "r2",
    name: "Napoli Slice Co.",
    cuisine: "Italian · Pizza",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=800&q=80",
    rating: 4.4,
    time: "20–25 min",
    priceForTwo: "₹500 for two",
    promoted: false,
  },
  {
    id: "r3",
    name: "Umami House",
    cuisine: "Japanese · Sushi",
    image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    time: "30–35 min",
    priceForTwo: "₹700 for two",
    promoted: true,
  },
  {
    id: "r4",
    name: "The Burger Bureau",
    cuisine: "American · Fast Food",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80",
    rating: 4.3,
    time: "15–20 min",
    priceForTwo: "₹350 for two",
    promoted: false,
  },
  {
    id: "r5",
    name: "Green Bowl Co.",
    cuisine: "Healthy · Salads",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    time: "20–25 min",
    priceForTwo: "₹400 for two",
    promoted: false,
  },
  {
    id: "r6",
    name: "Wok This Way",
    cuisine: "Chinese · Thai",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    time: "25–30 min",
    priceForTwo: "₹420 for two",
    promoted: true,
  },
];

export const POPULAR_DISHES = [
  {
    id: "d1",
    name: "Hyderabadi Chicken Biryani",
    restaurant: "Spice Route Kitchen",
    price: 289,
    rating: 4.7,
    veg: false,
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d2",
    name: "Margherita Pizza",
    restaurant: "Napoli Slice Co.",
    price: 249,
    rating: 4.5,
    veg: true,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d3",
    name: "Classic Cheeseburger",
    restaurant: "The Burger Bureau",
    price: 199,
    rating: 4.4,
    veg: false,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d4",
    name: "Salmon Nigiri Platter",
    restaurant: "Umami House",
    price: 449,
    rating: 4.8,
    veg: false,
    image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d5",
    name: "Paneer Tikka Wrap",
    restaurant: "Green Bowl Co.",
    price: 179,
    rating: 4.3,
    veg: true,
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d6",
    name: "Molten Chocolate Cake",
    restaurant: "Sweet Theory",
    price: 149,
    rating: 4.9,
    veg: true,
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d7",
    name: "Pad Thai Noodles",
    restaurant: "Wok This Way",
    price: 229,
    rating: 4.5,
    veg: true,
    image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "d8",
    name: "Street-Style Tacos",
    restaurant: "Casa Verde",
    price: 219,
    rating: 4.4,
    veg: false,
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80",
  },
];

// Kept in sync with the backend's real, hardcoded coupon set
// (backend/src/services/coupon.service.js) — these are the only codes
// POST /cart/coupon will ever accept, so what's advertised here must
// match exactly (code, and the threshold/effect in the subtitle).
export const OFFERS = [
  {
    id: "o1",
    code: "WELCOME50",
    title: "50% off your order",
    subtitle: "Up to ₹100 · Min. order ₹199",
    accent: "chili",
  },
  {
    id: "o2",
    code: "FREEDEL",
    title: "Free delivery",
    subtitle: "On orders above ₹149",
    accent: "basil",
  },
  {
    id: "o3",
    code: "FLAT100",
    title: "Flat ₹100 off",
    subtitle: "Min. order ₹499",
    accent: "mango",
  },
];

export const TESTIMONIALS = [
  {
    id: "t1",
    name: "Ananya Rao",
    role: "Bengaluru",
    quote:
      "Food shows up hot, on time, every single time. The live tracking actually matches reality — rare for a delivery app.",
    avatar: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=100&q=80",
    rating: 5,
  },
  {
    id: "t2",
    name: "Kabir Mehta",
    role: "Delhi",
    quote:
      "Switched from two other apps because QuickBite's checkout is faster and the offers actually apply without a fight.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
    rating: 5,
  },
  {
    id: "t3",
    name: "Priya Nair",
    role: "Mumbai",
    quote:
      "The veg filter and portion notes save me from guessing every time. Small detail, huge difference for my routine.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80",
    rating: 4,
  },
];

export const WHY_CHOOSE_US = [
  {
    id: "w1",
    title: "27-min average delivery",
    description: "Route-optimized dispatch gets your order out the door the moment it's plated.",
    icon: "clock",
  },
  {
    id: "w2",
    title: "Live order tracking",
    description: "Watch your rider move on the map in real time — no vague 'preparing' status forever.",
    icon: "map",
  },
  {
    id: "w3",
    title: "Verified kitchens only",
    description: "Every partner restaurant is hygiene-audited before it goes live on QuickBite.",
    icon: "shield",
  },
  {
    id: "w4",
    title: "Easy refunds",
    description: "Order issues resolved in-app, usually within the hour — no call centers.",
    icon: "wallet",
  },
];
