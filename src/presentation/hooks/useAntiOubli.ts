'use client';

import { useState, useEffect, useRef } from 'react';
import { Segment } from '@/domain/types';
import { AlertManager } from '@/application/alert-manager';

export function useAntiOubli(activeSegment?: Segment) {
  const [overdueState, setOverdueState] = useState<{ isOverdue: boolean; minutes: number }>({
    isOverdue: false,
    minutes: 0,
  });
  const hasNotifiedRef = useRef<string | null>(null);

  const isEligible = !!activeSegment && !activeSegment.endTime && activeSegment.mode !== 'transfer';

  useEffect(() => {
    if (!isEligible || !activeSegment) {
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsedMs = now - activeSegment.startTime;
      const theoMs = activeSegment.theoreticalDurationMs;
      // Tolérance : temps théorique + 3 minutes
      const gracePeriodMs = theoMs + 180000;

      if (elapsedMs > gracePeriodMs) {
        const extraMs = elapsedMs - theoMs;
        const extraMin = Math.round(extraMs / 60000);
        setOverdueState({ isOverdue: true, minutes: extraMin });

        // Envoyer la notification locale une seule fois par segment
        if (hasNotifiedRef.current !== activeSegment.id) {
          hasNotifiedRef.current = activeSegment.id;
          const targetStation = activeSegment.toStation || 'ta prochaine station';
          const totalMin = Math.round(elapsedMs / 60000);
          AlertManager.sendStationReminderNotification(targetStation, totalMin);
        }
      } else {
        setOverdueState({ isOverdue: false, minutes: 0 });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isEligible, activeSegment]);

  return {
    isOverdue: isEligible && overdueState.isOverdue,
    overdueMinutes: isEligible ? overdueState.minutes : 0,
  };
}
