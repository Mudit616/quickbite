import { HiOutlineSearchCircle } from "react-icons/hi";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";

export default function EmptyMenuState({
  onReset,
  title = "No dishes match that",
  description = 'Try a different search term, or turn off "Veg only" to see more of the menu.',
  hideAction = false,
}) {
  return (
    <EmptyState
      icon={HiOutlineSearchCircle}
      title={title}
      description={description}
      bordered
      action={
        !hideAction && (
          <Button variant="outline" size="sm" onClick={onReset}>
            Clear search & filters
          </Button>
        )
      }
    />
  );
}
