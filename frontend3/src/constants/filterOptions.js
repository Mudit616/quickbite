export const RATING_FILTERS = [
  { id: "any", label: "Any rating", min: 0 },
  { id: "4.5", label: "4.5+", min: 4.5 },
  { id: "4.0", label: "4.0+", min: 4.0 },
  { id: "3.5", label: "3.5+", min: 3.5 },
];

export const DELIVERY_TIME_FILTERS = [
  { id: "any", label: "Any time", max: Infinity },
  { id: "20", label: "Under 20 min", max: 20 },
  { id: "30", label: "Under 30 min", max: 30 },
  { id: "45", label: "Under 45 min", max: 45 },
];

export const PRICE_FILTERS = [
  { id: "any", label: "Any price", max: Infinity },
  { id: "budget", label: "Under ₹300", max: 300 },
  { id: "mid", label: "₹300 – ₹600", min: 300, max: 600 },
  { id: "premium", label: "Above ₹600", min: 600, max: Infinity },
];

export const SORT_OPTIONS = [
  { id: "popularity", label: "Popularity" },
  { id: "rating", label: "Rating" },
  { id: "deliveryTime", label: "Delivery time" },
  { id: "priceLowHigh", label: "Price: Low to High" },
  { id: "priceHighLow", label: "Price: High to Low" },
];

export const PAGE_SIZE = 6;
