/**
 * AuthSubmitButton
 * Full-width primary submit button used across all auth forms. Shows a
 * spinner + swapped label while `loading` is true and disables itself so
 * a slow mock request can't be double-submitted.
 */
export default function AuthSubmitButton({ loading, children, loadingText = "Please wait…", ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="relative flex w-full items-center justify-center gap-2 rounded-full bg-chili px-6 py-3.5 text-sm font-semibold text-paper shadow-soft transition-all duration-200 hover:scale-[1.01] hover:bg-chili-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80 disabled:hover:scale-100"
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/40 border-t-paper" />
      )}
      {loading ? loadingText : children}
    </button>
  );
}
