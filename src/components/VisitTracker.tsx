"use client";

import { useEffect } from "react";

interface VisitTrackerProps {
  origin: string;
}

export function VisitTracker({ origin }: VisitTrackerProps) {
  useEffect(() => {
    const key = `encruza_visit_${origin}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // ignora em navegação privada restrita
    }

    fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin }),
      keepalive: true,
    }).catch(() => undefined);
  }, [origin]);

  return null;
}
