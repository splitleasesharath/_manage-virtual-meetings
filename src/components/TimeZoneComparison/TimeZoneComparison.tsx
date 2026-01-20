/**
 * TimeZoneComparison Component
 * Displays meeting times in multiple timezones for verification
 */

import React, { forwardRef } from 'react';
import type { TimeZoneComparisonProps } from '../../types';
import {
  formatDateLocal,
  formatDateEST,
  formatDateUSEastern,
  getUserTimezone,
  DATE_FORMATS,
} from '../../utils/timezone';

export const TimeZoneComparison = forwardRef<HTMLDivElement, TimeZoneComparisonProps>(
  ({ meeting, userTimezone }, ref) => {
    // Get user's timezone label
    const userTz = userTimezone || getUserTimezone();

    // If no meeting selected, show placeholder
    if (!meeting) {
      return (
        <div ref={ref} className="timezone-section">
          <h3 className="timezone-header">Virtual Meetings Time Zones comparison</h3>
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
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="empty-state-title">No meeting selected</h3>
            <p className="empty-state-text">
              Click "View timezone comparison" on a meeting to see its times in different timezones.
            </p>
          </div>
        </div>
      );
    }

    const suggestedDates = meeting.suggestedDatesAndTimes;

    return (
      <div ref={ref} className="timezone-section">
        <h3 className="timezone-header">Virtual Meetings Time Zones comparison</h3>

        <div className="timezone-grid">
          {/* User's Timezone */}
          <div className="timezone-item">
            <div className="timezone-label">
              Original Dates Requested (User's timezone - {userTz}):
            </div>
            <div className="timezone-dates">
              {suggestedDates.map((date, index) => (
                <span key={index} className="timezone-date">
                  {formatDateLocal(date, DATE_FORMATS.FULL)}
                </span>
              ))}
            </div>
          </div>

          {/* EST */}
          <div className="timezone-item">
            <div className="timezone-label">
              Original Dates Requested (EST):
            </div>
            <div className="timezone-dates">
              {suggestedDates.map((date, index) => (
                <span key={index} className="timezone-date">
                  {formatDateEST(date, DATE_FORMATS.FULL)}
                </span>
              ))}
            </div>
          </div>

          {/* US/Eastern */}
          <div className="timezone-item">
            <div className="timezone-label">
              Original Dates Requested (US/Eastern):
            </div>
            <div className="timezone-dates">
              {suggestedDates.map((date, index) => (
                <span key={index} className="timezone-date">
                  {formatDateUSEastern(date, DATE_FORMATS.FULL)}
                </span>
              ))}
            </div>
          </div>

          {/* Database Values */}
          <div className="timezone-item">
            <div className="timezone-label">
              Dates saved on the database:
            </div>
            <div className="timezone-dates">
              {suggestedDates.map((date, index) => (
                <span key={index} className="timezone-date">
                  {date.toISOString()}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Meeting Info */}
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--sl-gray-200)' }}>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--sl-gray-600)' }}>
            <strong>Meeting:</strong> {meeting.host.nameFull} + {meeting.guest.nameFull}
            <br />
            <strong>Proposal ID:</strong> {meeting.proposalUniqueId}
          </p>
        </div>
      </div>
    );
  }
);

TimeZoneComparison.displayName = 'TimeZoneComparison';

export default TimeZoneComparison;
