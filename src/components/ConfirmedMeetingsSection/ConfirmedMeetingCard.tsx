/**
 * ConfirmedMeetingCard Component
 * Displays a confirmed virtual meeting with booked date and meeting link
 */

import React, { useCallback } from 'react';
import type { ConfirmedMeetingCardProps } from '../../types';
import { formatDateLocal, DATE_FORMATS } from '../../utils/timezone';

// Check icon SVG
const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 13l4 4L19 7"
    />
  </svg>
);

// External link icon SVG
const ExternalLinkIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
    />
  </svg>
);

export const ConfirmedMeetingCard: React.FC<ConfirmedMeetingCardProps> = ({
  meeting,
  onDelete,
}) => {
  // Handle delete action
  const handleDelete = useCallback(() => onDelete(meeting), [meeting, onDelete]);

  // Format booked date
  const formattedBookedDate = meeting.bookedDate
    ? formatDateLocal(meeting.bookedDate, DATE_FORMATS.FULL)
    : 'Date not set';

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

      {/* Confirmed Date */}
      <div className="dates-section">
        <div className="dates-label">Date and Time Confirmed</div>
        <div className="confirmed-date">
          <CheckIcon className="confirmed-date-icon" />
          <span className="confirmed-date-text">{formattedBookedDate}</span>
        </div>

        {/* Meeting Link */}
        {meeting.meetingLink && (
          <div className="meeting-link-section">
            <span className="dates-label">Meeting link:</span>
            <a
              href={meeting.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="meeting-link"
            >
              {meeting.meetingLink}
              <ExternalLinkIcon />
            </a>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="action-buttons">
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleDelete}
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default ConfirmedMeetingCard;
