/**
 * ManageVirtualMeetings Page Component
 * Main admin console for managing virtual meeting requests
 *
 * Features:
 * - Search and filter by guest/host name/email and proposal ID
 * - View new requests (unconfirmed) and confirmed meetings
 * - Confirm, delete, and edit meetings
 * - Timezone comparison display
 * - Host availability calendar management
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { VirtualMeeting, ManageVirtualMeetingsProps } from '../../types';
import { useVirtualMeetings } from '../../hooks/useVirtualMeetings';
import { useBlockedSlots } from '../../hooks/useBlockedSlots';
import { SearchFilters } from '../SearchFilters';
import { NewRequestsSection } from '../NewRequestsSection';
import { ConfirmedMeetingsSection } from '../ConfirmedMeetingsSection';
import { TimeZoneComparison } from '../TimeZoneComparison';
import { AvailabilityCalendar } from '../AvailabilityCalendar';
import {
  DeleteConfirmationModal,
  EditMeetingModal,
  ChangeDateModal,
} from '../modals';
import '../../styles/ManageVirtualMeetings.css';

// Modal state type
type ModalState = {
  delete: boolean;
  editGuest: boolean;
  editHost: boolean;
  changeDate: boolean;
};

export const ManageVirtualMeetings: React.FC<ManageVirtualMeetingsProps> = ({
  initialFilters,
  onMeetingConfirmed,
  onMeetingDeleted,
}) => {
  // Hooks for data management
  const {
    newRequests,
    confirmedMeetings,
    selectedMeeting,
    filters,
    isLoading,
    error,
    loadMeetings,
    confirmMeeting,
    deleteMeeting,
    updateMeetingDates,
    setFilters,
    selectMeeting,
    clearError,
  } = useVirtualMeetings(initialFilters);

  // Blocked slots for availability calendar (using a default host ID for demo)
  const {
    blockedSlots,
    blockSlot,
    unblockSlot,
    blockFullDay,
    unblockFullDay,
  } = useBlockedSlots();

  // Modal states
  const [modals, setModals] = useState<ModalState>({
    delete: false,
    editGuest: false,
    editHost: false,
    changeDate: false,
  });

  // Meeting to act on
  const [actionMeeting, setActionMeeting] = useState<VirtualMeeting | null>(null);

  // Ref for timezone section scrolling
  const timezoneSectionRef = useRef<HTMLDivElement>(null);

  // Hide Crisp chat on mobile (from original Bubble workflow)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.$crisp) {
      try {
        window.$crisp.push(['do', 'chat:hide']);
      } catch (e) {
        // Crisp not available
      }
    }
  }, []);

  // Open modal handlers
  const openDeleteModal = useCallback((meeting: VirtualMeeting) => {
    setActionMeeting(meeting);
    setModals((prev) => ({ ...prev, delete: true }));
  }, []);

  const openEditGuestModal = useCallback((meeting: VirtualMeeting) => {
    setActionMeeting(meeting);
    setModals((prev) => ({ ...prev, editGuest: true }));
  }, []);

  const openEditHostModal = useCallback((meeting: VirtualMeeting) => {
    setActionMeeting(meeting);
    setModals((prev) => ({ ...prev, editHost: true }));
  }, []);

  const openChangeDateModal = useCallback((meeting: VirtualMeeting) => {
    setActionMeeting(meeting);
    setModals((prev) => ({ ...prev, changeDate: true }));
  }, []);

  // Close modal handlers
  const closeAllModals = useCallback(() => {
    setModals({
      delete: false,
      editGuest: false,
      editHost: false,
      changeDate: false,
    });
    setActionMeeting(null);
  }, []);

  // Scroll to timezone section
  const scrollToTimezones = useCallback((meeting: VirtualMeeting) => {
    selectMeeting(meeting);
    setTimeout(() => {
      timezoneSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [selectMeeting]);

  // Handle confirm meeting
  const handleConfirmMeeting = useCallback(
    async (meeting: VirtualMeeting, selectedDate: Date) => {
      const result = await confirmMeeting(meeting, selectedDate);
      if (result.success && onMeetingConfirmed) {
        onMeetingConfirmed(meeting);
      }
    },
    [confirmMeeting, onMeetingConfirmed]
  );

  // Handle delete meeting
  const handleDeleteConfirm = useCallback(async () => {
    if (!actionMeeting) return;

    const result = await deleteMeeting(actionMeeting.id);
    if (result.success && onMeetingDeleted) {
      onMeetingDeleted(actionMeeting.id);
    }
    closeAllModals();
  }, [actionMeeting, deleteMeeting, onMeetingDeleted, closeAllModals]);

  // Handle save dates (edit as guest/host or change date)
  const handleSaveDates = useCallback(
    async (newDates: Date[]) => {
      if (!actionMeeting) return;

      await updateMeetingDates(actionMeeting.id, newDates);
      closeAllModals();
    },
    [actionMeeting, updateMeetingDates, closeAllModals]
  );

  // Handle calendar actions
  const handleBlockSlot = useCallback(
    (date: Date, startTime: string, endTime: string) => {
      blockSlot(date, startTime, endTime);
    },
    [blockSlot]
  );

  const handleUnblockSlot = useCallback(
    (slotId: string) => {
      unblockSlot(slotId);
    },
    [unblockSlot]
  );

  const handleBlockFullDay = useCallback(
    (date: Date) => {
      blockFullDay(date);
    },
    [blockFullDay]
  );

  const handleUnblockFullDay = useCallback(
    (date: Date) => {
      unblockFullDay(date);
    },
    [unblockFullDay]
  );

  return (
    <div className="manage-virtual-meetings">
      {/* Page Header */}
      <header className="page-header">
        <h1 className="page-title">Manage Virtual Meetings</h1>
        <p className="page-subtitle">
          Admin console for managing virtual meeting requests and bookings
        </p>
      </header>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          <svg
            className="error-icon"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search Filters */}
      <SearchFilters filters={filters} onFilterChange={setFilters} />

      {/* New Requests Section */}
      <NewRequestsSection
        meetings={newRequests}
        isLoading={isLoading}
        onConfirm={handleConfirmMeeting}
        onDelete={openDeleteModal}
        onEditAsGuest={openEditGuestModal}
        onEditAsHost={openEditHostModal}
        onChangeDate={openChangeDateModal}
        onScrollToTimezones={scrollToTimezones}
      />

      {/* Confirmed Meetings Section */}
      <ConfirmedMeetingsSection
        meetings={confirmedMeetings}
        isLoading={isLoading}
        onDelete={openDeleteModal}
      />

      {/* Timezone Comparison Section */}
      <TimeZoneComparison ref={timezoneSectionRef} meeting={selectedMeeting} />

      {/* Availability Calendar */}
      <AvailabilityCalendar
        blockedSlots={blockedSlots}
        onBlockSlot={handleBlockSlot}
        onUnblockSlot={handleUnblockSlot}
        onBlockFullDay={handleBlockFullDay}
        onUnblockFullDay={handleUnblockFullDay}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={modals.delete}
        meeting={actionMeeting}
        onConfirm={handleDeleteConfirm}
        onCancel={closeAllModals}
      />

      {/* Edit as Guest Modal */}
      <EditMeetingModal
        isOpen={modals.editGuest}
        meeting={actionMeeting}
        editMode="guest"
        onSave={handleSaveDates}
        onCancel={closeAllModals}
      />

      {/* Edit as Host Modal */}
      <EditMeetingModal
        isOpen={modals.editHost}
        meeting={actionMeeting}
        editMode="host"
        onSave={handleSaveDates}
        onCancel={closeAllModals}
      />

      {/* Change Date Modal */}
      <ChangeDateModal
        isOpen={modals.changeDate}
        meeting={actionMeeting}
        onSave={handleSaveDates}
        onCancel={closeAllModals}
      />
    </div>
  );
};

// Extend Window interface for Crisp
declare global {
  interface Window {
    $crisp?: {
      push: (args: unknown[]) => void;
    };
  }
}

export default ManageVirtualMeetings;
