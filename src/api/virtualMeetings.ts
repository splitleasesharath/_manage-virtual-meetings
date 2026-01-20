/**
 * Virtual Meetings API Functions
 * Handles all CRUD operations for virtual meeting schedules
 */

import { supabase } from './supabaseClient';
import type {
  VirtualMeeting,
  User,
  MeetingSearchFilters,
  ApiResponse,
  BlockedTimeSlot,
} from '../types';
import type { VirtualMeetingRow, UserRow, BlockedTimeSlotRow } from './database.types';

/**
 * Transform database row to VirtualMeeting type
 */
function transformMeetingRow(
  row: VirtualMeetingRow & { host: UserRow; guest: UserRow }
): VirtualMeeting {
  return {
    id: row.id,
    proposalUniqueId: row.proposal_unique_id,
    host: transformUserRow(row.host),
    guest: transformUserRow(row.guest),
    suggestedDatesAndTimes: row.suggested_dates_and_times?.map((d) => new Date(d)) || [],
    bookedDate: row.booked_date ? new Date(row.booked_date) : null,
    meetingLink: row.meeting_link,
    status: row.status as VirtualMeeting['status'],
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

/**
 * Transform database row to User type
 */
function transformUserRow(row: UserRow): User {
  return {
    id: row.id,
    nameFirst: row.name_first || '',
    nameLast: row.name_last || '',
    nameFull: row.name_full || `${row.name_first || ''} ${row.name_last || ''}`.trim(),
    email: row.email,
    phoneNumber: row.phone_number || undefined,
    avatar: row.avatar_url || undefined,
    timezone: row.timezone || undefined,
  };
}

/**
 * Transform database row to BlockedTimeSlot type
 */
function transformBlockedSlotRow(row: BlockedTimeSlotRow): BlockedTimeSlot {
  return {
    id: row.id,
    hostId: row.host_id,
    date: new Date(row.date),
    startTime: row.start_time,
    endTime: row.end_time,
    isFullDayBlocked: row.is_full_day_blocked,
    createdAt: new Date(row.created_at),
  };
}

/**
 * Fetch new meeting requests (where booked_date is null)
 */
export async function fetchNewRequests(
  filters: MeetingSearchFilters
): Promise<ApiResponse<VirtualMeeting[]>> {
  try {
    let query = supabase
      .from('virtual_meeting_schedules')
      .select(`
        *,
        host:users!virtual_meeting_schedules_host_id_fkey(*),
        guest:users!virtual_meeting_schedules_guest_id_fkey(*)
      `)
      .is('booked_date', null)
      .order('created_at', { ascending: false });

    // Apply filters
    if (filters.proposalIdSearch) {
      query = query.eq('proposal_unique_id', filters.proposalIdSearch);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    // Apply guest/host name/email filters in memory (for partial matching)
    let filteredData = data || [];

    if (filters.guestSearch) {
      const searchLower = filters.guestSearch.toLowerCase();
      filteredData = filteredData.filter((row) => {
        const guest = row.guest as UserRow;
        return (
          guest.name_full?.toLowerCase().includes(searchLower) ||
          guest.email?.toLowerCase().includes(searchLower)
        );
      });
    }

    if (filters.hostSearch) {
      const searchLower = filters.hostSearch.toLowerCase();
      filteredData = filteredData.filter((row) => {
        const host = row.host as UserRow;
        return (
          host.name_full?.toLowerCase().includes(searchLower) ||
          host.email?.toLowerCase().includes(searchLower)
        );
      });
    }

    const meetings = filteredData.map((row) =>
      transformMeetingRow(row as VirtualMeetingRow & { host: UserRow; guest: UserRow })
    );

    return { data: meetings, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Fetch confirmed meetings (where booked_date is not null)
 */
export async function fetchConfirmedMeetings(
  filters: MeetingSearchFilters
): Promise<ApiResponse<VirtualMeeting[]>> {
  try {
    let query = supabase
      .from('virtual_meeting_schedules')
      .select(`
        *,
        host:users!virtual_meeting_schedules_host_id_fkey(*),
        guest:users!virtual_meeting_schedules_guest_id_fkey(*)
      `)
      .not('booked_date', 'is', null)
      .order('booked_date', { ascending: false });

    // Apply filters
    if (filters.proposalIdSearch) {
      query = query.eq('proposal_unique_id', filters.proposalIdSearch);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    // Apply guest/host name/email filters in memory
    let filteredData = data || [];

    if (filters.guestSearch) {
      const searchLower = filters.guestSearch.toLowerCase();
      filteredData = filteredData.filter((row) => {
        const guest = row.guest as UserRow;
        return (
          guest.name_full?.toLowerCase().includes(searchLower) ||
          guest.email?.toLowerCase().includes(searchLower)
        );
      });
    }

    if (filters.hostSearch) {
      const searchLower = filters.hostSearch.toLowerCase();
      filteredData = filteredData.filter((row) => {
        const host = row.host as UserRow;
        return (
          host.name_full?.toLowerCase().includes(searchLower) ||
          host.email?.toLowerCase().includes(searchLower)
        );
      });
    }

    const meetings = filteredData.map((row) =>
      transformMeetingRow(row as VirtualMeetingRow & { host: UserRow; guest: UserRow })
    );

    return { data: meetings, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Confirm a virtual meeting
 */
export async function confirmMeeting(
  meetingId: string,
  bookedDate: Date,
  meetingLink: string
): Promise<ApiResponse<VirtualMeeting>> {
  try {
    const { data, error } = await supabase
      .from('virtual_meeting_schedules')
      .update({
        booked_date: bookedDate.toISOString(),
        meeting_link: meetingLink,
        status: 'confirmed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', meetingId)
      .select(`
        *,
        host:users!virtual_meeting_schedules_host_id_fkey(*),
        guest:users!virtual_meeting_schedules_guest_id_fkey(*)
      `)
      .single();

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    const meeting = transformMeetingRow(
      data as VirtualMeetingRow & { host: UserRow; guest: UserRow }
    );

    return { data: meeting, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Delete a virtual meeting
 */
export async function deleteMeeting(meetingId: string): Promise<ApiResponse<boolean>> {
  try {
    const { error } = await supabase
      .from('virtual_meeting_schedules')
      .delete()
      .eq('id', meetingId);

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: true, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Update suggested dates for a meeting
 */
export async function updateMeetingDates(
  meetingId: string,
  newDates: Date[]
): Promise<ApiResponse<VirtualMeeting>> {
  try {
    const { data, error } = await supabase
      .from('virtual_meeting_schedules')
      .update({
        suggested_dates_and_times: newDates.map((d) => d.toISOString()),
        updated_at: new Date().toISOString(),
      })
      .eq('id', meetingId)
      .select(`
        *,
        host:users!virtual_meeting_schedules_host_id_fkey(*),
        guest:users!virtual_meeting_schedules_guest_id_fkey(*)
      `)
      .single();

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    const meeting = transformMeetingRow(
      data as VirtualMeetingRow & { host: UserRow; guest: UserRow }
    );

    return { data: meeting, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Get a single meeting by ID
 */
export async function getMeetingById(
  meetingId: string
): Promise<ApiResponse<VirtualMeeting>> {
  try {
    const { data, error } = await supabase
      .from('virtual_meeting_schedules')
      .select(`
        *,
        host:users!virtual_meeting_schedules_host_id_fkey(*),
        guest:users!virtual_meeting_schedules_guest_id_fkey(*)
      `)
      .eq('id', meetingId)
      .single();

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    const meeting = transformMeetingRow(
      data as VirtualMeetingRow & { host: UserRow; guest: UserRow }
    );

    return { data: meeting, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Fetch blocked time slots for a host
 */
export async function fetchBlockedSlots(
  hostId: string
): Promise<ApiResponse<BlockedTimeSlot[]>> {
  try {
    const { data, error } = await supabase
      .from('blocked_time_slots')
      .select('*')
      .eq('host_id', hostId)
      .order('date', { ascending: true });

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    const slots = (data || []).map(transformBlockedSlotRow);

    return { data: slots, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Block a time slot
 */
export async function blockTimeSlot(
  hostId: string,
  date: Date,
  startTime: string,
  endTime: string,
  isFullDayBlocked: boolean = false
): Promise<ApiResponse<BlockedTimeSlot>> {
  try {
    const { data, error } = await supabase
      .from('blocked_time_slots')
      .insert({
        host_id: hostId,
        date: date.toISOString().split('T')[0],
        start_time: startTime,
        end_time: endTime,
        is_full_day_blocked: isFullDayBlocked,
      })
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    const slot = transformBlockedSlotRow(data);

    return { data: slot, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Unblock a time slot
 */
export async function unblockTimeSlot(slotId: string): Promise<ApiResponse<boolean>> {
  try {
    const { error } = await supabase
      .from('blocked_time_slots')
      .delete()
      .eq('id', slotId);

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: true, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}

/**
 * Block an entire day
 */
export async function blockFullDay(
  hostId: string,
  date: Date
): Promise<ApiResponse<BlockedTimeSlot>> {
  return blockTimeSlot(hostId, date, '00:00', '23:59', true);
}

/**
 * Unblock an entire day
 */
export async function unblockFullDay(
  hostId: string,
  date: Date
): Promise<ApiResponse<boolean>> {
  try {
    const dateStr = date.toISOString().split('T')[0];

    const { error } = await supabase
      .from('blocked_time_slots')
      .delete()
      .eq('host_id', hostId)
      .eq('date', dateStr)
      .eq('is_full_day_blocked', true);

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    return { data: true, error: null, success: true };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Unknown error',
      success: false,
    };
  }
}
