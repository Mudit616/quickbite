import FiltersPanel from "./FiltersPanel";

export default function FilterSidebar(props) {
  return (
    <aside className="hidden w-72 shrink-0 lg:block">
      <div className="sticky top-24 rounded-2xl border border-line bg-paper p-5 shadow-soft">
        <FiltersPanel {...props} />
      </div>
    </aside>
  );
}
