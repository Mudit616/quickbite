import { HiOutlineExclamationCircle } from "react-icons/hi";
import Button from "./Button";

/**
 * ErrorState — shared "something went wrong" screen. Used by
 * ErrorBoundary as its fallback UI, and available to any page/section
 * that needs to show a failed-load state instead of silently showing
 * nothing (there wasn't a consistent error UI anywhere before this).
 *
 * Props:
 *  - title, description: strings
 *  - onRetry: optional fn — shows a "Try again" button when passed
 */
export default function ErrorState({
  title = "Something went wrong",
  description = "That didn't load right. Give it another try.",
  onRetry,
}) {
  return (
    <div role="alert" className="flex flex-col items-center px-4 py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-chili/10 text-chili">
        <HiOutlineExclamationCircle className="h-8 w-8" />
      </span>
      <h2 className="mt-4 font-display text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>
      {onRetry && (
        <Button variant="primary" size="md" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
