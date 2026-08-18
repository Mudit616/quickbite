/**
 * formatCustomizations
 * A cart line stores `selectedOptions` as { groupId: optionId | optionId[] }.
 * This resolves those ids back against the item's `customizations`
 * definition to build short display strings like:
 *   "Size: Large (12")" / "Extra toppings: Extra cheese, Olives"
 */
export function formatCustomizations(item, selectedOptions) {
  if (!item?.customizations?.length || !selectedOptions) return [];

  const lines = [];
  for (const group of item.customizations) {
    const selection = selectedOptions[group.id];
    if (!selection || (Array.isArray(selection) && selection.length === 0)) continue;

    const ids = Array.isArray(selection) ? selection : [selection];
    const labels = ids
      .map((id) => group.options.find((o) => o.id === id)?.label)
      .filter(Boolean);

    if (labels.length > 0) lines.push(`${group.label}: ${labels.join(", ")}`);
  }
  return lines;
}

/**
 * formatSelectedOptions
 * A backend-sourced cart line's `selectedOptions` is already a flat,
 * resolved array — [{ customizationId, customizationLabel, optionId,
 * optionLabel, price }] (see cart.service.js#resolveSelectedOptions on
 * the backend) — rather than the { groupId: optionId } map
 * formatCustomizations() resolves against a menu item's own
 * definitions. This groups that array back into the same short display
 * strings ("Size: Large (12")" / "Extra toppings: Extra cheese,
 * Olives") without needing the original MenuItem at all.
 */
export function formatSelectedOptions(selectedOptions) {
  if (!Array.isArray(selectedOptions) || selectedOptions.length === 0) return [];

  const order = [];
  const byLabel = new Map();
  for (const opt of selectedOptions) {
    const label = opt.customizationLabel || "";
    if (!byLabel.has(label)) {
      byLabel.set(label, []);
      order.push(label);
    }
    if (opt.optionLabel) byLabel.get(label).push(opt.optionLabel);
  }

  return order
    .filter((label) => byLabel.get(label).length > 0)
    .map((label) => (label ? `${label}: ${byLabel.get(label).join(", ")}` : byLabel.get(label).join(", ")));
}
