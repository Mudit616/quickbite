import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-32 text-center">
      <span className="font-display text-7xl font-semibold text-chili">404</span>
      <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
        This plate's empty.
      </h1>
      <p className="mt-2 text-sm text-muted">
        The page you're looking for isn't on the menu.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-chili px-6 py-2.5 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
      >
        Back to QuickBite
      </Link>
    </div>
  );
}
