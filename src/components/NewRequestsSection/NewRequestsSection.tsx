/**
 * NewRequestsSection Component
 * Displays a list of unconfirmed virtual meeting requests
 */

import React from 'react';
import type { VirtualMeeting } from '../../types';
import { MeetingCard } from './MeetingCard';

interface NewRequestsSectionProps {
  meetings: VirtualMeeting[];
  isLoading: boolean;
  onConfirm: (meeting: VirtualMeeting, selectedDate: Date) => void;
  onDelete: (meeting: VirtualMeeting) => void;
  onEditAsGuest: (meeting: VirtualMeeting) => void;
  onEditAsHost: (meeting: VirtualMeeting) => void;
  onChangeDate: (meeting: VirtualMeeting) => void;
  onScrollToTimezones: (meeting: VirtualMeeting) => void;
}

export const NewRequestsSection: React.FC<NewRequestsSectionProps> = ({
  meetings,
  isLoading,
  onConfirm,
  onDelete,
  onEditAsGuest,
  onEditAsHost,
  onChangeDate,
  onScrollToTimezones,
}) => {
  // Loading state
  if (isLoading) {
    return (
      <div className="section">
        <div className="section-header">
          <h2 className="section-title">New Requests</h2>
        </div>
        <div className="loading-spinner">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  // Empty state
  if (meetings.length === 0) {
    return (
      <div className="section">
        <div className="section-header">
          <h2 className="section-title">New Requests</h2>
          <span className="section-count">0 requests</span>
        </div>
        <div className="empty-state">
          <svg
            className="empty-state-icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 className="empty-state-title">No new requests</h3>
          <p className="empty-state-text">
            There are no pending virtual meeting requests at this time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">New Requests</h2>
        <span className="section-count">
          {meetings.length} request{meetings.length !== 1 ? 's' : ''}
        </span>
      </div>

      {meetings.map((meeting) => (
        <MeetingCard
          key={meeting.id}
          meeting={meeting}
          onConfirm={onConfirm}
          onDelete={onDelete}
          onEditAsGuest={onEditAsGuest}
          onEditAsHost={onEditAsHost}
          onChangeDate={onChangeDate}
          onScrollToTimezones={onScrollToTimezones}
        />
      ))}
    </div>
  );
};

export default NewRequestsSection;
