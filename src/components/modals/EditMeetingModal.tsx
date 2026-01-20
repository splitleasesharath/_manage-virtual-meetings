/**
 * EditMeetingModal Component
 * Modal for editing meeting suggested dates as guest or host
 */

import React, { useState, useCallback, useEffect } from 'react';
import type { EditMeetingModalProps } from '../../types';
import { formatDateLocal, DATE_FORMATS } from '../../utils/timezone';

// Close icon
const CloseIcon: React.FC = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// Trash icon
const TrashIcon: React.FC = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

// Plus icon
const PlusIcon: React.FC = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

export const EditMeetingModal: React.FC<EditMeetingModalProps> = ({
  isOpen,
  meeting,
  editMode,
  onSave,
  onCancel,
}) => {
  // Local state for dates
  const [dates, setDates] = useState<Date[]>([]);
  const [newDateInput, setNewDateInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Initialize dates when meeting changes
  useEffect(() => {
    if (meeting) {
      setDates([...meeting.suggestedDatesAndTimes]);
    }
  }, [meeting]);

  // Handle overlay click
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onCancel();
      }
    },
    [onCancel]
  );

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel]);

  // Handle removing a date
  const handleRemoveDate = useCallback((index: number) => {
    setDates((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Handle adding a new date
  const handleAddDate = useCallback(() => {
    if (!newDateInput) return;

    const newDate = new Date(newDateInput);
    if (isNaN(newDate.getTime())) return;

    setDates((prev) => [...prev, newDate]);
    setNewDateInput('');
  }, [newDateInput]);

  // Handle save
  const handleSave = useCallback(async () => {
    if (dates.length === 0) return;

    setIsSaving(true);
    try {
      await onSave(dates);
    } finally {
      setIsSaving(false);
    }
  }, [dates, onSave]);

  if (!isOpen || !meeting) return null;

  const modalTitle = editMode === 'guest' ? 'Edit as Guest' : 'Edit as Host';
  const personInfo = editMode === 'guest' ? meeting.guest : meeting.host;

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{modalTitle}</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body">
          {/* Person Info */}
          <div style={{ marginBottom: '20px', padding: '12px', background: 'var(--sl-gray-50)', borderRadius: '8px' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: 'var(--sl-gray-500)', textTransform: 'uppercase' }}>
              Editing on behalf of {editMode}
            </p>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>
              {personInfo.nameFull}
            </p>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--sl-gray-600)' }}>
              {personInfo.email}
            </p>
          </div>

          {/* Current Suggested Dates */}
          <div>
            <label className="date-picker-label">Suggested Dates & Times</label>
            <div className="date-list">
              {dates.map((date, index) => (
                <div key={index} className="date-list-item">
                  <span className="date-list-text">
                    {formatDateLocal(date, DATE_FORMATS.FULL)}
                  </span>
                  <button
                    type="button"
                    className="date-list-remove"
                    onClick={() => handleRemoveDate(index)}
                    aria-label={`Remove date ${index + 1}`}
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Date */}
          <div className="date-picker-container" style={{ marginTop: '16px' }}>
            <label className="date-picker-label">Add New Date</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="datetime-local"
                className="date-picker-input"
                value={newDateInput}
                onChange={(e) => setNewDateInput(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleAddDate}
                disabled={!newDateInput}
              >
                <PlusIcon />
                Add
              </button>
            </div>
          </div>

          {dates.length === 0 && (
            <p style={{ color: 'var(--sl-red)', fontSize: '13px', marginTop: '8px' }}>
              At least one date is required
            </p>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={dates.length === 0 || isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditMeetingModal;
