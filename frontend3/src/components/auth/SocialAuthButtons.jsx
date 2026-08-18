import { FcGoogle } from "react-icons/fc";
import { HiOutlineExclamationCircle } from "react-icons/hi";

/**
 * SocialAuthButtons
 * UI-only — there is no OAuth wired up. Clicking either button just tells
 * the user why nothing happened, via the `onUnavailable` callback the
 * parent page uses to surface a toast. Kept as its own component so both
 * Login and Register render identical buttons.
 */
export default function SocialAuthButtons({ onUnavailable }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => onUnavailable?.("Google")}
        className="flex items-center justify-center gap-2 rounded-full border border-white/50 bg-paper/60 px-4 py-2.5 text-sm font-medium text-ink-soft backdrop-blur-sm transition-all duration-200 hover:scale-[1.02] hover:bg-paper active:scale-[0.98]"
      >
        <FcGoogle className="h-4.5 w-4.5" />
        Google
      </button>
      <button
        type="button"
        onClick={() => onUnavailable?.("GitHub")}
        className="flex items-center justify-center gap-2 rounded-full border border-white/50 bg-paper/60 px-4 py-2.5 text-sm font-medium text-ink-soft backdrop-blur-sm transition-all duration-200 hover:scale-[1.02] hover:bg-paper active:scale-[0.98]"
      >
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="currentColor" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.64 1.59.24 2.77.12 3.06.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .3.2.66.79.55A10.52 10.52 0 0 0 23.5 12c0-6.35-5.15-11.5-11.5-11.5Z" />
        </svg>
        GitHub
      </button>
      <p className="col-span-2 flex items-center justify-center gap-1 text-center text-[11px] text-muted">
        <HiOutlineExclamationCircle className="h-3.5 w-3.5 shrink-0" />
        Social login is a UI preview — no provider is connected yet.
      </p>
    </div>
  );
}
