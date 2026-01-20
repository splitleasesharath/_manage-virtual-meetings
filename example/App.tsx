/**
 * Example usage of ManageVirtualMeetings component
 */

import React from 'react';
import { ManageVirtualMeetings } from '../src';

function App() {
  const handleMeetingConfirmed = (meeting: unknown) => {
    console.log('Meeting confirmed:', meeting);
  };

  const handleMeetingDeleted = (meetingId: string) => {
    console.log('Meeting deleted:', meetingId);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <ManageVirtualMeetings
        onMeetingConfirmed={handleMeetingConfirmed}
        onMeetingDeleted={handleMeetingDeleted}
      />
    </div>
  );
}

export default App;
