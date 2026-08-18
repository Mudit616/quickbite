import { HiOutlineCash } from "react-icons/hi";

/** CodInfo — small note shown when Cash on Delivery is selected. */
export default function CodInfo() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper-dim p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper text-basil-dark shadow-soft">
        <HiOutlineCash className="h-5 w-5" />
      </span>
      <p className="text-sm text-ink-soft">
        Keep exact change ready — your delivery partner will collect payment on arrival.
      </p>
    </div>
  );
}
