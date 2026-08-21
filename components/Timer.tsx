'use client';

import { useEffect, useRef, useState } from 'react';
import { TimerRing } from './ui/TimerRing';

interface Props {
  startedAt: string;
  duration: number;
  onExpire?: () => void;
}

export function Timer({ startedAt, duration, onExpire }: Props) {
  const [remaining, setRemaining] = useState(duration);
  const expiredRef = useRef(false);

  useEffect(() => {
    expiredRef.current = false;
    const tick = () => {
      const elapsed = (Date.now() - new Date(startedAt).getTime()) / 1000;
      const r = Math.max(0, duration - elapsed);
      setRemaining(r);
      if (r <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [startedAt, duration, onExpire]);

  const urgent = remaining <= 10;

  return (
    <div className="flex justify-center">
      <TimerRing progress={remaining / duration} label={`${Math.ceil(remaining)}s`} urgent={urgent} />
    </div>
  );
}
