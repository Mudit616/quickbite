export const NAV_LINKS = [
  { label: "Restaurants", path: "/restaurants" },
  { label: "Offers", path: "/#offers" },
  { label: "Help", path: "/#help" },
];

export const BRAND = {
  name: "QuickBite",
  tagline: "Hot food, quick route.",
};

/**
 * isNavItemActive(to, location) -> boolean
 *
 * Two of the three nav links are in-page hash links ("/#offers",
 * "/#help"). NavLink's built-in `isActive` only compares the *pathname*
 * of `to` against the current pathname — a hash is not part of route
 * matching — so both of those resolve to "/" and lit up together the
 * moment either one was clicked. (Both also received
 * aria-current="page", which misled screen readers the same way.)
 *
 * Matching on pathname *and* hash makes each link stand on its own:
 *   /restaurants -> only Restaurants (stays lit on /restaurants/:id too)
 *   /#offers     -> only Offers
 *   /#help       -> only Help
 *   /            -> none of them, which is correct: the user is at the
 *                   top of the homepage, not in either section
 */
export function isNavItemActive(to, location) {
  if (!to || !location) return false;

  const [rawPath, hash] = to.split("#");
  const targetPath = rawPath || "/";

  if (hash) {
    return location.pathname === targetPath && location.hash === `#${hash}`;
  }

  return (
    location.pathname === targetPath ||
    location.pathname.startsWith(`${targetPath}/`)
  );
}
