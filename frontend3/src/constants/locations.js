// Curated list of localities QuickBite "serves" — the backend has no
// geocoding/maps integration, so the Hero location box autocompletes
// against this static list rather than a live places API. Selecting one
// filters real restaurants by matching it against each restaurant's
// address (?location= on GET /restaurants — see restaurant.service.js).
export const SERVICEABLE_LOCATIONS = [
  "Connaught Place, Delhi",
  "Hauz Khas, Delhi",
  "Saket, Delhi",
  "Karol Bagh, Delhi",
  "Dwarka, Delhi",
  "Rohini, Delhi",
  "Indiranagar, Bengaluru",
  "Koramangala, Bengaluru",
  "Whitefield, Bengaluru",
  "Bandra, Mumbai",
  "Andheri, Mumbai",
  "Powai, Mumbai",
  "Salt Lake, Kolkata",
  "Park Street, Kolkata",
  "T Nagar, Chennai",
  "Anna Nagar, Chennai",
  "Banjara Hills, Hyderabad",
  "Gachibowli, Hyderabad",
  "Koregaon Park, Pune",
  "Viman Nagar, Pune",
];
