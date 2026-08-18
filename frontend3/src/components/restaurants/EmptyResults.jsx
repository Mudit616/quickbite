import { HiOutlineEmojiSad } from "react-icons/hi";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";

export default function EmptyResults({ onReset }) {
  return (
    <EmptyState
      icon={HiOutlineEmojiSad}
      title="No restaurants match that"
      description="Try loosening a filter or searching a different cuisine or name."
      bordered
      action={
        <Button variant="outline" size="sm" onClick={onReset}>
          Clear all filters
        </Button>
      }
    />
  );
}
