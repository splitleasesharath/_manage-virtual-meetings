/**
 * Example/Demo usage of ManageVirtualMeetings component
 * Uses mock data for testing without Supabase
 */

import React, { useState, useRef, useCallback } from 'react';
import type { VirtualMeeting, MeetingSearchFilters, BlockedTimeSlot } from '../src/types';
import { SearchFilters } from '../src/components/SearchFilters';
import { NewRequestsSection } from '../src/components/NewRequestsSection';
import { ConfirmedMeetingsSection } from '../src/components/ConfirmedMeetingsSection';
import { TimeZoneComparison } from '../src/components/TimeZoneComparison';
import { AvailabilityCalendar } from '../src/components/AvailabilityCalendar';
import {
  DeleteConfirmationModal,
  EditMeetingModal,
  ChangeDateModal,
} from '../src/components/modals';
import '../src/styles/ManageVirtualMeetings.css';

// Mock data for demo
const mockNewRequests: VirtualMeeting[] = [
  {
    id: '1',
    proposalUniqueId: 'PROP-2026-001',
    host: {
      id: 'h1',
      nameFirst: 'John',
      nameLast: 'Smith',
      nameFull: 'John Smith',
      email: 'john.smith@example.com',
      phoneNumber: '+1 (555) 123-4567',
    },
    guest: {
      id: 'g1',
      nameFull: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
    },
    suggestedDatesAndTimes: [
      new Date('2026-01-25T10:00:00'),
      new Date('2026-01-26T14:00:00'),
      new Date('2026-01-27T11:00:00'),
    ],
    bookedDate: null,
    meetingLink: null,
    status: 'new_request',
    createdAt: new Date('2026-01-15T09:30:00'),
    updatedAt: new Date('2026-01-15T09:30:00'),
  },
  {
    id: '2',
    proposalUniqueId: 'PROP-2026-002',
    host: {
      id: 'h2',
      nameFirst: 'Emily',
      nameLast: 'Davis',
      nameFull: 'Emily Davis',
      email: 'emily.davis@example.com',
      phoneNumber: '+1 (555) 987-6543',
    },
    guest: {
      id: 'g2',
      nameFull: 'Michael Brown',
      email: 'michael.brown@example.com',
    },
    suggestedDatesAndTimes: [
      new Date('2026-01-28T09:00:00'),
      new Date('2026-01-29T15:00:00'),
    ],
    bookedDate: null,
    meetingLink: null,
    status: 'new_request',
    createdAt: new Date('2026-01-16T14:20:00'),
    updatedAt: new Date('2026-01-16T14:20:00'),
  },
];

const mockConfirmedMeetings: VirtualMeeting[] = [
  {
    id: '3',
    proposalUniqueId: 'PROP-2026-003',
    host: {
      id: 'h3',
      nameFirst: 'Robert',
      nameLast: 'Wilson',
      nameFull: 'Robert Wilson',
      email: 'robert.wilson@example.com',
      phoneNumber: '+1 (555) 456-7890',
    },
    guest: {
      id: 'g3',
      nameFull: 'Jennifer Taylor',
      email: 'jennifer.taylor@example.com',
    },
    suggestedDatesAndTimes: [
      new Date('2026-01-22T10:00:00'),
    ],
    bookedDate: new Date('2026-01-22T10:00:00'),
    meetingLink: 'https://zoom.us/j/1234567890',
    status: 'confirmed',
    createdAt: new Date('2026-01-10T08:00:00'),
    updatedAt: new Date('2026-01-12T16:45:00'),
  },
];

// Modal state type
type ModalState = {
  delete: boolean;
  editGuest: boolean;
  editHost: boolean;
  changeDate: boolean;
};

function App() {
  // State
  const [newRequests, setNewRequests] = useState<VirtualMeeting[]>(mockNewRequests);
  const [confirmedMeetings, setConfirmedMeetings] = useState<VirtualMeeting[]>(mockConfirmedMeetings);
  const [filters, setFilters] = useState<MeetingSearchFilters>({
    guestSearch: '',
    hostSearch: '',
    proposalIdSearch: '',
  });
  const [selectedMeeting, setSelectedMeeting] = useState<VirtualMeeting | null>(null);
  const [blockedSlots, setBlockedSlots] = useState<BlockedTimeSlot[]>([]);
  const [modals, setModals] = useState<ModalState>({
    delete: false,
    editGuest: false,
    editHost: false,
    changeDate: false,
  });
  const [actionMeeting, setActionMeeting] = useState<VirtualMeeting | null>(null);

  const timezoneSectionRef = useRef<HTMLDivElement>(null);

  // Filter meetings based on search
  const filteredNewRequests = newRequests.filter((meeting) => {
    if (filters.guestSearch) {
      const search = filters.guestSearch.toLowerCase();
      if (
        !meeting.guest.nameFull.toLowerCase().includes(search) &&
        !meeting.guest.email.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    if (filters.hostSearch) {
      const search = filters.hostSearch.toLowerCase();
      if (
        !meeting.host.nameFull.toLowerCase().includes(search) &&
        !meeting.host.email.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    if (filters.proposalIdSearch) {
      if (meeting.proposalUniqueId !== filters.proposalIdSearch) {
        return false;
      }
    }
    return true;
  });

  const filteredConfirmedMeetings = confirmedMeetings.filter((meeting) => {
    if (filters.guestSearch) {
      const search = filters.guestSearch.toLowerCase();
      if (
        !meeting.guest.nameFull.toLowerCase().includes(search) &&
        !meeting.guest.email.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    if (filters.hostSearch) {
      const search = filters.hostSearch.toLowerCase();
      if (
        !meeting.host.nameFull.toLowerCase().includes(search) &&
        !meeting.host.email.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    if (filters.proposalIdSearch) {
      if (meeting.proposalUniqueId !== filters.proposalIdSearch) {
        return false;
      }
    }
    return true;
  });

  // Modal handlers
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
    setSelectedMeeting(meeting);
    setTimeout(() => {
      timezoneSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, []);

  // Confirm meeting handler
  const handleConfirmMeeting = useCallback(
    (meeting: VirtualMeeting, selectedDate: Date) => {
      const confirmedMeeting: VirtualMeeting = {
        ...meeting,
        bookedDate: selectedDate,
        meetingLink: `https://zoom.us/j/${Math.random().toString().slice(2, 13)}`,
        status: 'confirmed',
      };

      setNewRequests((prev) => prev.filter((m) => m.id !== meeting.id));
      setConfirmedMeetings((prev) => [confirmedMeeting, ...prev]);

      alert(`Meeting confirmed for ${selectedDate.toLocaleString()}`);
    },
    []
  );

  // Delete meeting handler
  const handleDeleteConfirm = useCallback(() => {
    if (!actionMeeting) return;

    setNewRequests((prev) => prev.filter((m) => m.id !== actionMeeting.id));
    setConfirmedMeetings((prev) => prev.filter((m) => m.id !== actionMeeting.id));
    closeAllModals();

    alert('Meeting deleted successfully');
  }, [actionMeeting, closeAllModals]);

  // Save dates handler
  const handleSaveDates = useCallback(
    (newDates: Date[]) => {
      if (!actionMeeting) return;

      setNewRequests((prev) =>
        prev.map((m) =>
          m.id === actionMeeting.id
            ? { ...m, suggestedDatesAndTimes: newDates }
            : m
        )
      );
      closeAllModals();

      alert('Dates updated successfully');
    },
    [actionMeeting, closeAllModals]
  );

  // Calendar handlers
  const handleBlockSlot = useCallback(
    (date: Date, startTime: string, endTime: string) => {
      const newSlot: BlockedTimeSlot = {
        id: `slot-${Date.now()}`,
        hostId: 'demo-host',
        date,
        startTime,
        endTime,
        isFullDayBlocked: false,
        createdAt: new Date(),
      };
      setBlockedSlots((prev) => [...prev, newSlot]);
    },
    []
  );

  const handleUnblockSlot = useCallback((slotId: string) => {
    setBlockedSlots((prev) => prev.filter((s) => s.id !== slotId));
  }, []);

  const handleBlockFullDay = useCallback((date: Date) => {
    const newSlot: BlockedTimeSlot = {
      id: `day-${Date.now()}`,
      hostId: 'demo-host',
      date,
      startTime: '00:00',
      endTime: '23:59',
      isFullDayBlocked: true,
      createdAt: new Date(),
    };
    setBlockedSlots((prev) => [...prev, newSlot]);
  }, []);

  const handleUnblockFullDay = useCallback((date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    setBlockedSlots((prev) =>
      prev.filter(
        (s) =>
          !(
            s.date.toISOString().split('T')[0] === dateStr &&
            s.isFullDayBlocked
          )
      )
    );
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <div className="manage-virtual-meetings">
        {/* Page Header */}
        <header className="page-header">
          <h1 className="page-title">Manage Virtual Meetings</h1>
          <p className="page-subtitle">
            Admin console for managing virtual meeting requests and bookings
            <span style={{ marginLeft: '12px', padding: '2px 8px', background: '#7C3AED', color: 'white', borderRadius: '4px', fontSize: '12px' }}>
              DEMO MODE
            </span>
          </p>
        </header>

        {/* Search Filters */}
        <SearchFilters filters={filters} onFilterChange={setFilters} />

        {/* New Requests Section */}
        <NewRequestsSection
          meetings={filteredNewRequests}
          isLoading={false}
          onConfirm={handleConfirmMeeting}
          onDelete={openDeleteModal}
          onEditAsGuest={openEditGuestModal}
          onEditAsHost={openEditHostModal}
          onChangeDate={openChangeDateModal}
          onScrollToTimezones={scrollToTimezones}
        />

        {/* Confirmed Meetings Section */}
        <ConfirmedMeetingsSection
          meetings={filteredConfirmedMeetings}
          isLoading={false}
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

        {/* Modals */}
        <DeleteConfirmationModal
          isOpen={modals.delete}
          meeting={actionMeeting}
          onConfirm={handleDeleteConfirm}
          onCancel={closeAllModals}
        />

        <EditMeetingModal
          isOpen={modals.editGuest}
          meeting={actionMeeting}
          editMode="guest"
          onSave={handleSaveDates}
          onCancel={closeAllModals}
        />

        <EditMeetingModal
          isOpen={modals.editHost}
          meeting={actionMeeting}
          editMode="host"
          onSave={handleSaveDates}
          onCancel={closeAllModals}
        />

        <ChangeDateModal
          isOpen={modals.changeDate}
          meeting={actionMeeting}
          onSave={handleSaveDates}
          onCancel={closeAllModals}
        />
      </div>
    </div>
  );
}

export default App;
