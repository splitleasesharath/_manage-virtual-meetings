/**
 * useBlockedSlots Hook
 * Manages blocked time slots for host availability calendar
 */

import { useState, useCallback, useEffect } from 'react';
import type { BlockedTimeSlot } from '../types';
import {
  fetchBlockedSlots,
  blockTimeSlot as apiBlockTimeSlot,
  unblockTimeSlot as apiUnblockTimeSlot,
  blockFullDay as apiBlockFullDay,
  unblockFullDay as apiUnblockFullDay,
} from '../api/virtualMeetings';

interface UseBlockedSlotsReturn {
  blockedSlots: BlockedTimeSlot[];
  isLoading: boolean;
  error: string | null;
  loadBlockedSlots: () => Promise<void>;
  blockSlot: (date: Date, startTime: string, endTime: string) => Promise<{ success: boolean }>;
  unblockSlot: (slotId: string) => Promise<{ success: boolean }>;
  blockFullDay: (date: Date) => Promise<{ success: boolean }>;
  unblockFullDay: (date: Date) => Promise<{ success: boolean }>;
  isSlotBlocked: (date: Date, startTime: string) => boolean;
  isDayFullyBlocked: (date: Date) => boolean;
}

export function useBlockedSlots(hostId?: string): UseBlockedSlotsReturn {
  const [blockedSlots, setBlockedSlots] = useState<BlockedTimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load blocked slots
  const loadBlockedSlots = useCallback(async () => {
    if (!hostId) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchBlockedSlots(hostId);
      if (result.success && result.data) {
        setBlockedSlots(result.data);
      } else if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load blocked slots');
    } finally {
      setIsLoading(false);
    }
  }, [hostId]);

  // Block a time slot
  const blockSlot = useCallback(
    async (date: Date, startTime: string, endTime: string) => {
      if (!hostId) return { success: false };

      setIsLoading(true);
      setError(null);

      try {
        const result = await apiBlockTimeSlot(hostId, date, startTime, endTime);
        if (result.success && result.data) {
          setBlockedSlots((prev) => [...prev, result.data!]);
          return { success: true };
        } else {
          setError(result.error || 'Failed to block slot');
          return { success: false };
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to block slot');
        return { success: false };
      } finally {
        setIsLoading(false);
      }
    },
    [hostId]
  );

  // Unblock a time slot
  const unblockSlot = useCallback(async (slotId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await apiUnblockTimeSlot(slotId);
      if (result.success) {
        setBlockedSlots((prev) => prev.filter((slot) => slot.id !== slotId));
        return { success: true };
      } else {
        setError(result.error || 'Failed to unblock slot');
        return { success: false };
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unblock slot');
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Block full day
  const blockFullDay = useCallback(
    async (date: Date) => {
      if (!hostId) return { success: false };

      setIsLoading(true);
      setError(null);

      try {
        const result = await apiBlockFullDay(hostId, date);
        if (result.success && result.data) {
          setBlockedSlots((prev) => [...prev, result.data!]);
          return { success: true };
        } else {
          setError(result.error || 'Failed to block day');
          return { success: false };
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to block day');
        return { success: false };
      } finally {
        setIsLoading(false);
      }
    },
    [hostId]
  );

  // Unblock full day
  const unblockFullDay = useCallback(
    async (date: Date) => {
      if (!hostId) return { success: false };

      setIsLoading(true);
      setError(null);

      try {
        const result = await apiUnblockFullDay(hostId, date);
        if (result.success) {
          const dateStr = date.toISOString().split('T')[0];
          setBlockedSlots((prev) =>
            prev.filter(
              (slot) =>
                !(
                  slot.date.toISOString().split('T')[0] === dateStr &&
                  slot.isFullDayBlocked
                )
            )
          );
          return { success: true };
        } else {
          setError(result.error || 'Failed to unblock day');
          return { success: false };
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to unblock day');
        return { success: false };
      } finally {
        setIsLoading(false);
      }
    },
    [hostId]
  );

  // Check if a specific slot is blocked
  const isSlotBlocked = useCallback(
    (date: Date, startTime: string): boolean => {
      const dateStr = date.toISOString().split('T')[0];
      return blockedSlots.some((slot) => {
        const slotDateStr = slot.date.toISOString().split('T')[0];
        if (slotDateStr !== dateStr) return false;
        if (slot.isFullDayBlocked) return true;
        return slot.startTime === startTime;
      });
    },
    [blockedSlots]
  );

  // Check if an entire day is blocked
  const isDayFullyBlocked = useCallback(
    (date: Date): boolean => {
      const dateStr = date.toISOString().split('T')[0];
      return blockedSlots.some((slot) => {
        const slotDateStr = slot.date.toISOString().split('T')[0];
        return slotDateStr === dateStr && slot.isFullDayBlocked;
      });
    },
    [blockedSlots]
  );

  // Load slots on mount
  useEffect(() => {
    loadBlockedSlots();
  }, [loadBlockedSlots]);

  return {
    blockedSlots,
    isLoading,
    error,
    loadBlockedSlots,
    blockSlot,
    unblockSlot,
    blockFullDay,
    unblockFullDay,
    isSlotBlocked,
    isDayFullyBlocked,
  };
}

export default useBlockedSlots;
