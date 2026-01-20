/**
 * MeetingCard Component
 * Displays a single virtual meeting request with host/guest info,
 * suggested dates, and action buttons
 */

import React, { useState, useCallback } from 'react';
import type { MeetingCardProps } from '../../types';
import { formatDateLocal, DATE_FORMATS } from '../../utils/timezone';

export const MeetingCard: React.FC<MeetingCardProps> = ({
  meeting,
  onConfirm,
  onDelete,
  onEditAsGuest,
  onEditAsHost,
  onChangeDate,
  onScrollToTimezones,
}) => {
  const [selectedDateIndex, setSelectedDateIndex] = useState<number | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  // Handle date selection
  const handleDateSelect = useCallback((index: number) => {
    setSelectedDateIndex(index);
  }, []);

  // Handle confirm action
  const handleConfirm = useCallback(async () => {
    if (selectedDateIndex === null) return;
    const selectedDate = meeting.suggestedDatesAndTimes[selectedDateIndex];
    if (!selectedDate) return;

    setIsConfirming(true);
    try {
      await onConfirm(meeting, selectedDate);
    } finally {
      setIsConfirming(false);
      setSelectedDateIndex(null);
    }
  }, [meeting, selectedDateIndex, onConfirm]);

  // Handle other actions
  const handleDelete = useCallback(() => onDelete(meeting), [meeting, onDelete]);
  const handleEditAsGuest = useCallback(() => onEditAsGuest(meeting), [meeting, onEditAsGuest]);
  const handleEditAsHost = useCallback(() => onEditAsHost(meeting), [meeting, onEditAsHost]);
  const handleChangeDate = useCallback(() => onChangeDate(meeting), [meeting, onChangeDate]);
  const handleScrollToTimezones = useCallback(() => onScrollToTimezones(meeting), [meeting, onScrollToTimezones]);

  // Format creation date
  const formattedCreatedAt = formatDateLocal(meeting.createdAt, DATE_FORMATS.SHORT);

  return (
    <div className="meeting-card">
      <div className="meeting-card-grid">
        {/* Host Information */}
        <div className="user-info">
          <span className="user-label">Host</span>
          <span className="user-name">{meeting.host.nameFull}</span>
          <span className="user-email">{meeting.host.email}</span>
          {meeting.host.phoneNumber && (
            <span className="user-phone">{meeting.host.phoneNumber}</span>
          )}
        </div>

        {/* Guest Information */}
        <div className="user-info">
          <span className="user-label">Guest</span>
          <span className="user-name">{meeting.guest.nameFull}</span>
          <span className="user-email">{meeting.guest.email}</span>
        </div>
      </div>

      {/* Suggested Dates */}
      <div className="dates-section">
        <div className="dates-label">Original Dates Requested</div>
        <div className="date-buttons">
          {meeting.suggestedDatesAndTimes.map((date, index) => (
            <button
              key={index}
              type="button"
              className={`date-button ${selectedDateIndex === index ? 'selected' : ''}`}
              onClick={() => handleDateSelect(index)}
              aria-pressed={selectedDateIndex === index}
            >
              {formatDateLocal(date, DATE_FORMATS.FULL)}
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons">
        <button
          type="button"
          className="btn btn-outline"
          onClick={handleChangeDate}
        >
          Change Date
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleDelete}
        >
          Delete
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={handleEditAsGuest}
        >
          Edit as guest
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={handleEditAsHost}
        >
          Edit as host
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleConfirm}
          disabled={selectedDateIndex === null || isConfirming}
        >
          {isConfirming ? 'Confirming...' : 'Confirm'}
        </button>
      </div>

      {/* Card Metadata */}
      <div className="card-meta">
        <span>Created: {formattedCreatedAt}</span>
        <button
          type="button"
          className="scroll-link"
          onClick={handleScrollToTimezones}
        >
          View timezone comparison
        </button>
      </div>
    </div>
  );
};

export default MeetingCard;
