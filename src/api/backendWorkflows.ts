/**
 * Backend Workflow API Functions
 * Handles external integrations: Google Calendar, Slack, Email notifications
 *
 * These functions call Supabase Edge Functions that handle the actual integrations
 */

import { supabase } from './supabaseClient';
import type { VirtualMeeting, ApiResponse } from '../types';

// Edge function endpoints
const EDGE_FUNCTIONS = {
  ACCEPT_MEETING: 'accept-virtual-meeting',
  CREATE_MEETING_REQUEST: 'core-create-virtual-meeting-request',
  NOTIFY_PARTICIPANTS: 'notify-participants-confirmed',
  SEND_GOOGLE_CALENDAR: 'trigger-send-google-calendar',
  SLACK_NOTIFICATION: 'unconfirmed-vm-sent-to-slack',
  UPLOAD_MEETING_VIDEO: 'upload-virtual-meeting-video',
} as const;

/**
 * Accept/confirm a virtual meeting
 * Triggers: Email notifications, Google Calendar event, etc.
 */
export async function acceptVirtualMeeting(
  meetingId: string,
  selectedDate: Date,
  meetingLink: string
): Promise<ApiResponse<{ success: boolean }>> {
  try {
    const { data, error } = await supabase.functions.invoke(
      EDGE_FUNCTIONS.ACCEPT_MEETING,
      {
        body: {
          meeting_id: meetingId,
          selected_date: selectedDate.toISOString(),
          meeting_link: meetingLink,
        },
      }
    );

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: data, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Create a new virtual meeting request
 */
export async function createVirtualMeetingRequest(
  hostId: string,
  guestId: string,
  proposalId: string,
  suggestedDates: Date[]
): Promise<ApiResponse<{ meetingId: string }>> {
  try {
    const { data, error } = await supabase.functions.invoke(
      EDGE_FUNCTIONS.CREATE_MEETING_REQUEST,
      {
        body: {
          host_id: hostId,
          guest_id: guestId,
          proposal_id: proposalId,
          suggested_dates: suggestedDates.map((d) => d.toISOString()),
        },
      }
    );

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: data, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Send notifications to participants after meeting is confirmed
 */
export async function notifyParticipantsOfConfirmation(
  meetingId: string
): Promise<ApiResponse<{ success: boolean }>> {
  try {
    const { data, error } = await supabase.functions.invoke(
      EDGE_FUNCTIONS.NOTIFY_PARTICIPANTS,
      {
        body: {
          meeting_id: meetingId,
        },
      }
    );

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: data, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Send Google Calendar invite to participants
 */
export async function sendGoogleCalendarInvite(
  meeting: VirtualMeeting
): Promise<ApiResponse<{ eventId: string }>> {
  try {
    if (!meeting.bookedDate) {
      return { data: null, error: 'Meeting has no booked date', success: false };
    }

    const { data, error } = await supabase.functions.invoke(
      EDGE_FUNCTIONS.SEND_GOOGLE_CALENDAR,
      {
        body: {
          meeting_id: meeting.id,
          host_email: meeting.host.email,
          guest_email: meeting.guest.email,
          booked_date: meeting.bookedDate.toISOString(),
          meeting_link: meeting.meetingLink,
          title: `Virtual Meeting - ${meeting.host.nameFull} and ${meeting.guest.nameFull}`,
          description: `Virtual meeting for proposal: ${meeting.proposalUniqueId}`,
        },
      }
    );

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: data, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Send Slack notification for unconfirmed meeting
 */
export async function sendSlackNotification(
  meeting: VirtualMeeting
): Promise<ApiResponse<{ success: boolean }>> {
  try {
    const { data, error } = await supabase.functions.invoke(
      EDGE_FUNCTIONS.SLACK_NOTIFICATION,
      {
        body: {
          meeting_id: meeting.id,
          proposal_id: meeting.proposalUniqueId,
          host_name: meeting.host.nameFull,
          host_email: meeting.host.email,
          guest_name: meeting.guest.nameFull,
          guest_email: meeting.guest.email,
          suggested_dates: meeting.suggestedDatesAndTimes.map((d) => d.toISOString()),
          created_at: meeting.createdAt.toISOString(),
        },
      }
    );

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: data, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Generate a meeting link (Zoom/Google Meet)
 * This would typically call an edge function that creates the meeting
 */
export async function generateMeetingLink(): Promise<ApiResponse<string>> {
  try {
    // For now, generate a placeholder link
    // In production, this would call Zoom/Google Meet API
    const meetingId = crypto.randomUUID().replace(/-/g, '').substring(0, 11);
    const meetingLink = `https://zoom.us/j/${meetingId}`;

    return { data: meetingLink, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}
