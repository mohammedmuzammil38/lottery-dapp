"use client";

import { useEffect, useState } from "react";
import { formatTimeRemaining } from "@/lib/utils";

interface TimerProps {
  targetTimestamp: number;
  onComplete?: () => void;
}

export function Timer({ targetTimestamp, onComplete }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(0);

  useEffect(() => {
    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = targetTimestamp - now;
      
      if (remaining <= 0) {
        setTimeRemaining(0);
        onComplete?.();
      } else {
        setTimeRemaining(remaining);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [targetTimestamp, onComplete]);

  return (
    <div className="text-center">
      <div className="text-5xl font-bold gradient-text mb-3 font-mono pulse">
        {formatTimeRemaining(timeRemaining)}
      </div>
      <div className="text-sm text-muted flex items-center justify-center gap-2">
        <span>⏰</span>
        <span>Until Next Draw</span>
      </div>
    </div>
  );
}
