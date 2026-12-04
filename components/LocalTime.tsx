"use client";

import { useEffect, useState } from "react";

/** Live local time in Hyderabad (IST). Renders a stable placeholder until mounted to avoid a hydration mismatch. */
export default function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const update = () => setTime(fmt.format(new Date()).toUpperCase());
    update();
    const id = window.setInterval(update, 20_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <span className="ct-time-dot" />
      {time ?? "--:--"} <span className="ct-tz">IST</span>
    </>
  );
}
