import { useEffect, useRef, useState } from "react";
import { subscribeToast } from "../lib/toast";

/** Small message bubble shown at the bottom of the screen. */
export default function Toaster() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number>();

  useEffect(
    () =>
      subscribeToast((text) => {
        setMessage(text);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setMessage(null), 4500);
      }),
    [],
  );

  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-24 xl:bottom-6 left-1/2 z-50 w-[min(92vw,440px)] animate-toast-in rounded-2xl bg-brand-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-2xl"
    >
      {message}
    </div>
  );
}
