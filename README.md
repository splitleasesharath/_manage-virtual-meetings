# Manage Virtual Meetings

Admin console for managing virtual meeting requests in Split Lease platform.

## Features

- **Search & Filter**: Filter meetings by guest name/email, host name/email, and proposal ID
- **New Requests Section**: View and manage unconfirmed meeting requests
  - Select from suggested dates
  - Confirm, delete, or edit meetings
  - Edit as guest or host perspective
- **Confirmed Meetings Section**: View confirmed meetings with booking details and meeting links
- **Timezone Comparison**: Display meeting times in multiple timezones (User's TZ, EST, US/Eastern, Database)
- **Availability Calendar**: Weekly calendar for blocking/unblocking time slots
- **Backend Integrations**: Google Calendar, Slack notifications, email notifications

## Installation

```bash
npm install @split-lease/manage-virtual-meetings
```

## Usage

```tsx
import { ManageVirtualMeetings } from '@split-lease/manage-virtual-meetings';

function App() {
  return (
    <ManageVirtualMeetings
      onMeetingConfirmed={(meeting) => console.log('Confirmed:', meeting)}
      onMeetingDeleted={(meetingId) => console.log('Deleted:', meetingId)}
    />
  );
}
```

## Environment Setup

Create a `.env` file based on `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Type check
npm run type-check

# Lint
npm run lint
```

## Project Structure

```
src/
├── api/                    # Supabase API functions
│   ├── backendWorkflows.ts # Edge function calls
│   ├── database.types.ts   # Supabase types
│   ├── supabaseClient.ts   # Client configuration
│   └── virtualMeetings.ts  # CRUD operations
├── components/
│   ├── AvailabilityCalendar/
│   ├── ConfirmedMeetingsSection/
│   ├── ManageVirtualMeetings/
│   ├── modals/
│   ├── NewRequestsSection/
│   ├── SearchFilters/
│   └── TimeZoneComparison/
├── hooks/
│   ├── useBlockedSlots.ts
│   └── useVirtualMeetings.ts
├── styles/
│   └── ManageVirtualMeetings.css
├── types/
│   └── virtualMeeting.ts
└── utils/
    └── timezone.ts
```

## Database Schema

### virtual_meeting_schedules
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| proposal_unique_id | text | Linked proposal ID |
| host_id | uuid | Foreign key to users |
| guest_id | uuid | Foreign key to users |
| suggested_dates_and_times | timestamptz[] | Array of suggested dates |
| booked_date | timestamptz | Confirmed meeting date |
| meeting_link | text | Video conference URL |
| status | text | new_request, confirmed, cancelled |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

### blocked_time_slots
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| host_id | uuid | Foreign key to users |
| date | date | Blocked date |
| start_time | time | Start of blocked period |
| end_time | time | End of blocked period |
| is_full_day_blocked | boolean | Full day block flag |
| created_at | timestamptz | Creation timestamp |

## Backend Workflows (Edge Functions)

1. **accept-virtual-meeting** - Confirm and finalize a meeting
2. **core-create-virtual-meeting-request** - Create new meeting request
3. **notify-participants-confirmed** - Send confirmation notifications
4. **trigger-send-google-calendar** - Create Google Calendar events
5. **unconfirmed-vm-sent-to-slack** - Slack notifications for pending requests

## Props

### ManageVirtualMeetingsProps

| Prop | Type | Description |
|------|------|-------------|
| initialFilters | MeetingSearchFilters | Initial search filter values |
| onMeetingConfirmed | (meeting: VirtualMeeting) => void | Callback when meeting is confirmed |
| onMeetingDeleted | (meetingId: string) => void | Callback when meeting is deleted |

## License

MIT
