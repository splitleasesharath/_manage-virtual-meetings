/**
 * AvailabilityCalendar Component
 * Weekly calendar for managing host availability
 * Allows blocking/unblocking dates and times
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  startOfWeek,
  endOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  format,
  isSameDay,
} from 'date-fns';
import type { AvailabilityCalendarProps } from '../../types';
import { getTimeSlots, formatTimeSlot } from '../../utils/timezone';

// Day names
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Chevron icons
const ChevronLeft: React.FC = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRight: React.FC = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  hostId,
  blockedSlots,
  onBlockSlot,
  onUnblockSlot,
  onBlockFullDay,
  onUnblockFullDay,
}) => {
  // Current week state
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 0 })
  );

  // Time slots (8am to 6pm)
  const timeSlots = useMemo(() => getTimeSlots(8, 18), []);

  // Get days of the current week
  const weekDays = useMemo(() => {
    return DAYS.map((_, index) => addDays(currentWeekStart, index));
  }, [currentWeekStart]);

  // Navigation handlers
  const goToPreviousWeek = useCallback(() => {
    setCurrentWeekStart((prev) => subWeeks(prev, 1));
  }, []);

  const goToNextWeek = useCallback(() => {
    setCurrentWeekStart((prev) => addWeeks(prev, 1));
  }, []);

  const goToCurrentWeek = useCallback(() => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 0 }));
  }, []);

  // Check if a slot is blocked
  const isSlotBlocked = useCallback(
    (date: Date, timeSlot: string): boolean => {
      const dateStr = format(date, 'yyyy-MM-dd');
      return blockedSlots.some((slot) => {
        const slotDateStr = format(new Date(slot.date), 'yyyy-MM-dd');
        if (slotDateStr !== dateStr) return false;
        if (slot.isFullDayBlocked) return true;
        return slot.startTime === timeSlot;
      });
    },
    [blockedSlots]
  );

  // Check if full day is blocked
  const isDayBlocked = useCallback(
    (date: Date): boolean => {
      const dateStr = format(date, 'yyyy-MM-dd');
      return blockedSlots.some((slot) => {
        const slotDateStr = format(new Date(slot.date), 'yyyy-MM-dd');
        return slotDateStr === dateStr && slot.isFullDayBlocked;
      });
    },
    [blockedSlots]
  );

  // Get blocked slot ID
  const getBlockedSlotId = useCallback(
    (date: Date, timeSlot: string): string | null => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const slot = blockedSlots.find((s) => {
        const slotDateStr = format(new Date(s.date), 'yyyy-MM-dd');
        if (slotDateStr !== dateStr) return false;
        if (s.isFullDayBlocked) return false;
        return s.startTime === timeSlot;
      });
      return slot?.id || null;
    },
    [blockedSlots]
  );

  // Handle slot click
  const handleSlotClick = useCallback(
    (date: Date, timeSlot: string) => {
      const slotId = getBlockedSlotId(date, timeSlot);
      if (slotId) {
        onUnblockSlot(slotId);
      } else if (!isDayBlocked(date)) {
        // Calculate end time (1 hour later)
        const [hours] = timeSlot.split(':').map(Number);
        const endTime = `${(hours + 1).toString().padStart(2, '0')}:00`;
        onBlockSlot(date, timeSlot, endTime);
      }
    },
    [getBlockedSlotId, isDayBlocked, onBlockSlot, onUnblockSlot]
  );

  // Handle full day block/unblock
  const handleDayBlockToggle = useCallback(
    (date: Date) => {
      if (isDayBlocked(date)) {
        onUnblockFullDay(date);
      } else {
        onBlockFullDay(date);
      }
    },
    [isDayBlocked, onBlockFullDay, onUnblockFullDay]
  );

  // Format week range for display
  const weekRangeDisplay = useMemo(() => {
    const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 0 });
    return `${format(currentWeekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
  }, [currentWeekStart]);

  return (
    <div className="calendar-section">
      <div className="calendar-header">
        <h3 className="calendar-title">Schedule for Virtual Meetings</h3>
        <p className="calendar-subtitle">Availability Calendar</p>
        <p className="calendar-instructions">
          Click dates to block (and un-block) them out from users.
        </p>
      </div>

      {/* Week Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          type="button"
          onClick={goToPreviousWeek}
          className="btn btn-outline"
          style={{ padding: '8px' }}
          aria-label="Previous week"
        >
          <ChevronLeft />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontWeight: 600, color: 'var(--sl-gray-700)' }}>
            {weekRangeDisplay}
          </span>
          <button
            type="button"
            onClick={goToCurrentWeek}
            className="btn btn-outline"
            style={{ fontSize: '12px', padding: '4px 12px' }}
          >
            Today
          </button>
        </div>

        <button
          type="button"
          onClick={goToNextWeek}
          className="btn btn-outline"
          style={{ padding: '8px' }}
          aria-label="Next week"
        >
          <ChevronRight />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid">
        {/* Header Row - Time column + Day columns */}
        <div className="calendar-cell calendar-time-cell">Time</div>
        {weekDays.map((day, index) => (
          <div key={index} className="calendar-cell calendar-header-cell">
            <span>{DAYS[index].substring(0, 3)}</span>
            <span style={{ fontSize: '11px', color: 'var(--sl-gray-500)' }}>
              {format(day, 'MMM d')}
            </span>
            <button
              type="button"
              className={`block-day-btn ${isDayBlocked(day) ? 'blocked' : ''}`}
              onClick={() => handleDayBlockToggle(day)}
            >
              {isDayBlocked(day) ? 'Unblock' : 'Block'}
            </button>
          </div>
        ))}

        {/* Time Slot Rows */}
        {timeSlots.map((timeSlot) => (
          <React.Fragment key={timeSlot}>
            {/* Time label */}
            <div className="calendar-cell calendar-time-cell">
              {formatTimeSlot(timeSlot)}
            </div>

            {/* Day cells for this time slot */}
            {weekDays.map((day, dayIndex) => {
              const isBlocked = isSlotBlocked(day, timeSlot);
              const dayFullyBlocked = isDayBlocked(day);

              return (
                <div
                  key={dayIndex}
                  className={`calendar-cell calendar-slot ${isBlocked || dayFullyBlocked ? 'blocked' : ''}`}
                  onClick={() => handleSlotClick(day, timeSlot)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSlotClick(day, timeSlot);
                    }
                  }}
                  aria-label={`${formatTimeSlot(timeSlot)} on ${format(day, 'EEEE, MMM d')} - ${isBlocked || dayFullyBlocked ? 'Blocked' : 'Available'}`}
                >
                  {isBlocked || dayFullyBlocked ? 'X' : ''}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Legend */}
      <div style={{ marginTop: '16px', display: 'flex', gap: '24px', fontSize: '13px', color: 'var(--sl-gray-600)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '16px', height: '16px', background: 'var(--sl-white)', border: '1px solid var(--sl-gray-200)', borderRadius: '4px' }} />
          <span>Available</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '16px', height: '16px', background: 'var(--sl-red)', borderRadius: '4px' }} />
          <span>Blocked</span>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
