/**
 * useVirtualMeetings Hook
 * Manages state and operations for virtual meetings
 */

import { useReducer, useCallback, useEffect } from 'react';
import type {
  VirtualMeeting,
  MeetingSearchFilters,
  VirtualMeetingsState,
  VirtualMeetingsAction,
} from '../types';
import {
  fetchNewRequests,
  fetchConfirmedMeetings,
  confirmMeeting as apiConfirmMeeting,
  deleteMeeting as apiDeleteMeeting,
  updateMeetingDates as apiUpdateMeetingDates,
} from '../api/virtualMeetings';
import {
  acceptVirtualMeeting,
  notifyParticipantsOfConfirmation,
  sendGoogleCalendarInvite,
  generateMeetingLink,
} from '../api/backendWorkflows';

// Initial state
const initialState: VirtualMeetingsState = {
  newRequests: [],
  confirmedMeetings: [],
  selectedMeeting: null,
  filters: {
    guestSearch: '',
    hostSearch: '',
    proposalIdSearch: '',
  },
  isLoading: false,
  error: null,
};

// Reducer function
function virtualMeetingsReducer(
  state: VirtualMeetingsState,
  action: VirtualMeetingsAction
): VirtualMeetingsState {
  switch (action.type) {
    case 'SET_NEW_REQUESTS':
      return { ...state, newRequests: action.payload };
    case 'SET_CONFIRMED_MEETINGS':
      return { ...state, confirmedMeetings: action.payload };
    case 'SELECT_MEETING':
      return { ...state, selectedMeeting: action.payload };
    case 'SET_FILTERS':
      return { ...state, filters: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CONFIRM_MEETING': {
      const { meetingId, bookedDate, meetingLink } = action.payload;
      const meeting = state.newRequests.find((m) => m.id === meetingId);
      if (!meeting) return state;

      const confirmedMeeting: VirtualMeeting = {
        ...meeting,
        bookedDate,
        meetingLink,
        status: 'confirmed',
      };

      return {
        ...state,
        newRequests: state.newRequests.filter((m) => m.id !== meetingId),
        confirmedMeetings: [confirmedMeeting, ...state.confirmedMeetings],
      };
    }
    case 'DELETE_MEETING':
      return {
        ...state,
        newRequests: state.newRequests.filter((m) => m.id !== action.payload),
        confirmedMeetings: state.confirmedMeetings.filter(
          (m) => m.id !== action.payload
        ),
      };
    case 'UPDATE_MEETING': {
      const updatedMeeting = action.payload;
      return {
        ...state,
        newRequests: state.newRequests.map((m) =>
          m.id === updatedMeeting.id ? updatedMeeting : m
        ),
        confirmedMeetings: state.confirmedMeetings.map((m) =>
          m.id === updatedMeeting.id ? updatedMeeting : m
        ),
      };
    }
    default:
      return state;
  }
}

export function useVirtualMeetings(initialFilters?: MeetingSearchFilters) {
  const [state, dispatch] = useReducer(virtualMeetingsReducer, {
    ...initialState,
    filters: initialFilters || initialState.filters,
  });

  // Load meetings
  const loadMeetings = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const [newRequestsResult, confirmedResult] = await Promise.all([
        fetchNewRequests(state.filters),
        fetchConfirmedMeetings(state.filters),
      ]);

      if (newRequestsResult.success && newRequestsResult.data) {
        dispatch({ type: 'SET_NEW_REQUESTS', payload: newRequestsResult.data });
      } else if (newRequestsResult.error) {
        dispatch({ type: 'SET_ERROR', payload: newRequestsResult.error });
      }

      if (confirmedResult.success && confirmedResult.data) {
        dispatch({ type: 'SET_CONFIRMED_MEETINGS', payload: confirmedResult.data });
      } else if (confirmedResult.error) {
        dispatch({ type: 'SET_ERROR', payload: confirmedResult.error });
      }
    } catch (err) {
      dispatch({
        type: 'SET_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to load meetings',
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.filters]);

  // Confirm a meeting
  const confirmMeeting = useCallback(
    async (meeting: VirtualMeeting, selectedDate: Date) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        // Generate meeting link
        const linkResult = await generateMeetingLink();
        if (!linkResult.success || !linkResult.data) {
          throw new Error(linkResult.error || 'Failed to generate meeting link');
        }
        const meetingLink = linkResult.data;

        // Update database
        const result = await apiConfirmMeeting(meeting.id, selectedDate, meetingLink);
        if (!result.success) {
          throw new Error(result.error || 'Failed to confirm meeting');
        }

        // Update local state
        dispatch({
          type: 'CONFIRM_MEETING',
          payload: { meetingId: meeting.id, bookedDate: selectedDate, meetingLink },
        });

        // Trigger backend workflows (non-blocking)
        acceptVirtualMeeting(meeting.id, selectedDate, meetingLink).catch(console.error);
        notifyParticipantsOfConfirmation(meeting.id).catch(console.error);

        if (result.data) {
          sendGoogleCalendarInvite(result.data).catch(console.error);
        }

        return { success: true };
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Failed to confirm meeting';
        dispatch({ type: 'SET_ERROR', payload: error });
        return { success: false, error };
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    []
  );

  // Delete a meeting
  const deleteMeeting = useCallback(async (meetingId: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const result = await apiDeleteMeeting(meetingId);
      if (!result.success) {
        throw new Error(result.error || 'Failed to delete meeting');
      }

      dispatch({ type: 'DELETE_MEETING', payload: meetingId });
      return { success: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to delete meeting';
      dispatch({ type: 'SET_ERROR', payload: error });
      return { success: false, error };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Update meeting dates
  const updateMeetingDates = useCallback(
    async (meetingId: string, newDates: Date[]) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        const result = await apiUpdateMeetingDates(meetingId, newDates);
        if (!result.success || !result.data) {
          throw new Error(result.error || 'Failed to update meeting dates');
        }

        dispatch({ type: 'UPDATE_MEETING', payload: result.data });
        return { success: true };
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Failed to update dates';
        dispatch({ type: 'SET_ERROR', payload: error });
        return { success: false, error };
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    []
  );

  // Update filters
  const setFilters = useCallback((filters: MeetingSearchFilters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  // Select a meeting
  const selectMeeting = useCallback((meeting: VirtualMeeting | null) => {
    dispatch({ type: 'SELECT_MEETING', payload: meeting });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  // Load meetings on mount and when filters change
  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  return {
    // State
    newRequests: state.newRequests,
    confirmedMeetings: state.confirmedMeetings,
    selectedMeeting: state.selectedMeeting,
    filters: state.filters,
    isLoading: state.isLoading,
    error: state.error,

    // Actions
    loadMeetings,
    confirmMeeting,
    deleteMeeting,
    updateMeetingDates,
    setFilters,
    selectMeeting,
    clearError,
  };
}

export default useVirtualMeetings;
