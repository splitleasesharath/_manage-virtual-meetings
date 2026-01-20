/**
 * Type Definitions for Virtual Meeting Management
 * Converted from Bubble.io data types: Virtual Meeting Schedules and Links
 */

// User type for host and guest
export interface User {
  id: string;
  nameFirst: string;
  nameLast: string;
  nameFull: string;
  email: string;
  phoneNumber?: string;
  avatar?: string;
  timezone?: string;
}

// Guest type (may not be a registered user)
export interface Guest {
  id: string;
  nameFull: string;
  email: string;
  phoneNumber?: string;
}

// Virtual Meeting Status
export type VirtualMeetingStatus =
  | 'new_request'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'rescheduled';

// Main Virtual Meeting data type
export interface VirtualMeeting {
  id: string;
  proposalUniqueId: string;

  // Relationship fields
  host: User;
  guest: User | Guest;

  // Date/Time fields
  suggestedDatesAndTimes: Date[];
  bookedDate: Date | null;

  // Meeting information
  meetingLink: string | null;
  status: VirtualMeetingStatus;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

// Blocked time slot for availability calendar
export interface BlockedTimeSlot {
  id: string;
  hostId: string;
  date: Date;
  startTime: string; // "08:00", "09:00", etc.
  endTime: string;
  isFullDayBlocked: boolean;
  createdAt: Date;
}

// Search/Filter state
export interface MeetingSearchFilters {
  guestSearch: string;
  hostSearch: string;
  proposalIdSearch: string;
}

// Component Props
export interface ManageVirtualMeetingsProps {
  initialFilters?: MeetingSearchFilters;
  onMeetingConfirmed?: (meeting: VirtualMeeting) => void;
  onMeetingDeleted?: (meetingId: string) => void;
}

export interface SearchFiltersProps {
  filters: MeetingSearchFilters;
  onFilterChange: (filters: MeetingSearchFilters) => void;
}

export interface MeetingCardProps {
  meeting: VirtualMeeting;
  onConfirm: (meeting: VirtualMeeting, selectedDate: Date) => void;
  onDelete: (meeting: VirtualMeeting) => void;
  onEditAsGuest: (meeting: VirtualMeeting) => void;
  onEditAsHost: (meeting: VirtualMeeting) => void;
  onChangeDate: (meeting: VirtualMeeting) => void;
  onScrollToTimezones: (meeting: VirtualMeeting) => void;
}

export interface ConfirmedMeetingCardProps {
  meeting: VirtualMeeting;
  onDelete: (meeting: VirtualMeeting) => void;
}

export interface TimeZoneComparisonProps {
  meeting: VirtualMeeting | null;
  userTimezone?: string;
}

export interface AvailabilityCalendarProps {
  hostId?: string;
  blockedSlots: BlockedTimeSlot[];
  onBlockSlot: (date: Date, startTime: string, endTime: string) => void;
  onUnblockSlot: (slotId: string) => void;
  onBlockFullDay: (date: Date) => void;
  onUnblockFullDay: (date: Date) => void;
}

// Modal Props
export interface DeleteConfirmationModalProps {
  isOpen: boolean;
  meeting: VirtualMeeting | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface EditMeetingModalProps {
  isOpen: boolean;
  meeting: VirtualMeeting | null;
  editMode: 'guest' | 'host';
  onSave: (updatedDates: Date[]) => void;
  onCancel: () => void;
}

export interface ChangeDateModalProps {
  isOpen: boolean;
  meeting: VirtualMeeting | null;
  onSave: (newDates: Date[]) => void;
  onCancel: () => void;
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// State management
export interface VirtualMeetingsState {
  newRequests: VirtualMeeting[];
  confirmedMeetings: VirtualMeeting[];
  selectedMeeting: VirtualMeeting | null;
  filters: MeetingSearchFilters;
  isLoading: boolean;
  error: string | null;
}

// Action types for reducer
export type VirtualMeetingsAction =
  | { type: 'SET_NEW_REQUESTS'; payload: VirtualMeeting[] }
  | { type: 'SET_CONFIRMED_MEETINGS'; payload: VirtualMeeting[] }
  | { type: 'SELECT_MEETING'; payload: VirtualMeeting | null }
  | { type: 'SET_FILTERS'; payload: MeetingSearchFilters }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CONFIRM_MEETING'; payload: { meetingId: string; bookedDate: Date; meetingLink: string } }
  | { type: 'DELETE_MEETING'; payload: string }
  | { type: 'UPDATE_MEETING'; payload: VirtualMeeting };
