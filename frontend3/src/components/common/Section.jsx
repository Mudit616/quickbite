/**
 * Thin layout wrapper so every home-page section shares the same
 * max-width, horizontal padding, and vertical rhythm. Section content
 * itself is built out module-by-module in later steps.
 */
export default function Section({ id, className = "", children }) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </section>
  );
}
