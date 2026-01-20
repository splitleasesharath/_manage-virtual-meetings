/**
 * ConfirmedMeetingsSection Component
 * Displays a list of confirmed virtual meetings
 */

import React from 'react';
import type { VirtualMeeting } from '../../types';
import { ConfirmedMeetingCard } from './ConfirmedMeetingCard';

interface ConfirmedMeetingsSectionProps {
  meetings: VirtualMeeting[];
  isLoading: boolean;
  onDelete: (meeting: VirtualMeeting) => void;
}

export const ConfirmedMeetingsSection: React.FC<ConfirmedMeetingsSectionProps> = ({
  meetings,
  isLoading,
  onDelete,
}) => {
  // Loading state
  if (isLoading) {
    return (
      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Split Lease Confirmed</h2>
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
          <h2 className="section-title">Split Lease Confirmed</h2>
          <span className="section-count">0 meetings</span>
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
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="empty-state-title">No confirmed meetings</h3>
          <p className="empty-state-text">
            There are no confirmed virtual meetings yet. Confirm a request to see it here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">Split Lease Confirmed</h2>
        <span className="section-count">
          {meetings.length} meeting{meetings.length !== 1 ? 's' : ''}
        </span>
      </div>

      {meetings.map((meeting) => (
        <ConfirmedMeetingCard
          key={meeting.id}
          meeting={meeting}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default ConfirmedMeetingsSection;
