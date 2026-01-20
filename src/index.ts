/**
 * Main entry point for Virtual Meeting Management Component
 * Split Lease - Manage Virtual Meetings Page
 */

// Main component
export { ManageVirtualMeetings } from './components/ManageVirtualMeetings';

// Sub-components
export {
  SearchFilters,
  NewRequestsSection,
  MeetingCard,
  ConfirmedMeetingsSection,
  ConfirmedMeetingCard,
  TimeZoneComparison,
  AvailabilityCalendar,
  DeleteConfirmationModal,
  EditMeetingModal,
  ChangeDateModal,
} from './components';

// Hooks
export { useVirtualMeetings, useBlockedSlots } from './hooks';

// Types
export type {
  VirtualMeeting,
  User,
  Guest,
  BlockedTimeSlot,
  MeetingSearchFilters,
  VirtualMeetingStatus,
  ManageVirtualMeetingsProps,
  SearchFiltersProps,
  MeetingCardProps,
  ConfirmedMeetingCardProps,
  TimeZoneComparisonProps,
  AvailabilityCalendarProps,
  DeleteConfirmationModalProps,
  EditMeetingModalProps,
  ChangeDateModalProps,
  ApiResponse,
  PaginatedResponse,
  VirtualMeetingsState,
  VirtualMeetingsAction,
} from './types';

// Utilities
export {
  formatDateLocal,
  formatDateEST,
  formatDateUSEastern,
  formatDateInTimezone,
  getUserTimezone,
  getMultipleTimezoneDisplays,
  formatDatesWithTimezones,
  getTimeSlots,
  formatTimeSlot,
  TIMEZONES,
  DATE_FORMATS,
} from './utils';

// API functions
export {
  fetchNewRequests,
  fetchConfirmedMeetings,
  confirmMeeting,
  deleteMeeting,
  updateMeetingDates,
  getMeetingById,
  fetchBlockedSlots,
  blockTimeSlot,
  unblockTimeSlot,
  blockFullDay,
  unblockFullDay,
} from './api/virtualMeetings';

export {
  acceptVirtualMeeting,
  createVirtualMeetingRequest,
  notifyParticipantsOfConfirmation,
  sendGoogleCalendarInvite,
  sendSlackNotification,
  generateMeetingLink,
} from './api/backendWorkflows';

// CSS import for consumers
import './styles/ManageVirtualMeetings.css';
