import { Link } from "react-router-dom";
import { HiStar } from "react-icons/hi";
import { FaInstagram, FaTwitter, FaLinkedin, FaApple, FaGooglePlay } from "react-icons/fa";
import { BRAND } from "../../constants/navigation";

const TRUST_STATS = [
  { label: "App rating", value: "4.8", icon: true },
  { label: "Partner kitchens", value: "3,200+" },
  { label: "Cities served", value: "40+" },
];

const FOOTER_COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About us", path: "/#why-us" },
      { label: "Careers", href: "mailto:careers@quickbite.example" },
      { label: "Press", href: "mailto:press@quickbite.example" },
    ],
  },
  {
    title: "For you",
    links: [
      { label: "Restaurants", path: "/restaurants" },
      { label: "Offers", path: "/#offers" },
      { label: "Order history", path: "/orders" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", path: "/#help" },
      { label: "Safety", path: "/#safety" },
      { label: "Contact us", path: "/#contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative bg-ink text-paper">
      {/* Perforated tear edge — echoes a food-order receipt */}
      <div className="perforated-top h-3 w-full" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 lg:px-8">
        {/* Trust strip */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-dashed border-paper/15 pb-8">
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            {TRUST_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-ticket text-[11px] uppercase tracking-wide text-paper/45">
                  {stat.label}
                </dt>
                <dd className="mt-1 flex items-center gap-1 font-display text-xl font-semibold text-paper">
                  {stat.icon && <HiStar className="h-4 w-4 text-mango" />}
                  {stat.value}
                </dd>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button className="flex items-center gap-2 rounded-xl border border-paper/15 bg-paper/5 px-4 py-2.5 text-paper transition-colors hover:border-mango">
              <FaApple className="h-4 w-4" />
              <span className="text-xs font-medium">App Store</span>
            </button>
            <button className="flex items-center gap-2 rounded-xl border border-paper/15 bg-paper/5 px-4 py-2.5 text-paper transition-colors hover:border-mango">
              <FaGooglePlay className="h-4 w-4" />
              <span className="text-xs font-medium">Google Play</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 pt-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          {/* Brand block */}
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-chili text-paper">
                <span className="text-lg font-display">Q</span>
              </span>
              <span className="font-display text-xl font-semibold">{BRAND.name}</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-paper/60">{BRAND.tagline}</p>
          </div>

          {/* Link columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="font-ticket text-xs uppercase tracking-widest text-paper/45">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.path ? (
                      <Link
                        to={link.path}
                        className="text-sm text-paper/75 transition-colors hover:text-mango"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm text-paper/75 transition-colors hover:text-mango"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-dashed border-paper/15 pt-6 sm:flex-row">
          <p className="font-ticket text-xs text-paper/40">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-paper/50">
            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-mango"><FaInstagram className="h-4 w-4" /></a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="hover:text-mango"><FaTwitter className="h-4 w-4" /></a>
            <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-mango"><FaLinkedin className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
