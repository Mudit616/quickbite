import { useEffect, useState } from "react";

/**
 * Rotates through a list of strings on an interval.
 * Used for the navbar's live-orders pulse — small social-proof
 * detail that gives the header a sense of real-time motion.
 */
export function useTicker(messages, intervalMs = 3200) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!messages || messages.length < 2) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [messages, intervalMs]);

  return messages?.[index] ?? "";
}
