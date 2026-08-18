import { useNavigate } from "react-router-dom";
import { HiOutlineShoppingBag } from "react-icons/hi";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";

/**
 * EmptyCart — shown on /cart (and inside the mini cart drawer) when
 * there are no lines. Points people back to browsing restaurants.
 */
export default function EmptyCart({ compact = false }) {
  const navigate = useNavigate();

  return (
    <EmptyState
      icon={HiOutlineShoppingBag}
      title="Your cart is empty"
      description="Looks like you haven't added anything yet. Go find something delicious."
      compact={compact}
      action={
        <Button variant="primary" size={compact ? "sm" : "md"} onClick={() => navigate("/restaurants")}>
          Browse restaurants
        </Button>
      }
    />
  );
}
