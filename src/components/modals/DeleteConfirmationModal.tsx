/**
 * DeleteConfirmationModal Component
 * Confirmation modal for deleting a virtual meeting
 */

import React, { useCallback } from 'react';
import type { DeleteConfirmationModalProps } from '../../types';

// Warning icon
const WarningIcon: React.FC = () => (
  <svg
    className="delete-warning-icon"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
);

// Close icon
const CloseIcon: React.FC = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  meeting,
  onConfirm,
  onCancel,
}) => {
  // Handle overlay click (close modal)
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onCancel();
      }
    },
    [onCancel]
  );

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel]);

  if (!isOpen || !meeting) return null;

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Delete Virtual Meeting</h2>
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
          <div className="delete-warning">
            <WarningIcon />
            <p className="delete-warning-text">
              Are you sure you want to delete this virtual meeting? This action cannot be undone.
            </p>
          </div>

          <div style={{ marginTop: '16px', padding: '12px', background: 'var(--sl-gray-50)', borderRadius: '8px' }}>
            <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
              <strong>Host:</strong> {meeting.host.nameFull}
            </p>
            <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
              <strong>Guest:</strong> {meeting.guest.nameFull}
            </p>
            <p style={{ margin: 0, fontSize: '14px' }}>
              <strong>Proposal ID:</strong> {meeting.proposalUniqueId}
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            Delete Meeting
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
