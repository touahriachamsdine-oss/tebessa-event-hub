
import type { AttendanceRecord, AttendanceStatus } from '@/types';

const ATTENDANCE_STORAGE_KEY = 'demoAttendanceRecords';

// Initialize with an empty array or load from localStorage
const initialSampleAttendanceRecords: AttendanceRecord[] = [];

export const getAttendanceRecords = (): AttendanceRecord[] => {
  if (typeof window !== 'undefined') {
    const storedRecords = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (storedRecords) {
      try {
        return JSON.parse(storedRecords);
      } catch (e) {
        console.error("Failed to parse attendance records from localStorage", e);
        // Fallback to initialSampleAttendanceRecords if localStorage is corrupt
        localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(initialSampleAttendanceRecords));
        return JSON.parse(JSON.stringify(initialSampleAttendanceRecords));
      }
    } else {
      localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(initialSampleAttendanceRecords));
      return JSON.parse(JSON.stringify(initialSampleAttendanceRecords));
    }
  }
  // Fallback for server-side rendering or if window is not defined
  return JSON.parse(JSON.stringify(initialSampleAttendanceRecords));
};

export const saveAttendanceRecords = (updatedRecords: AttendanceRecord[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(updatedRecords));
    // Dispatch a custom event if other parts of the app need to react to attendance updates
    window.dispatchEvent(new CustomEvent('attendanceUpdated'));
  }
  console.log("Attendance records saved (simulated):", updatedRecords);
};

export const addAttendanceEntry = (userId: string, eventId: string, status: AttendanceStatus): AttendanceRecord => {
  const records = getAttendanceRecords();
  const newRecord: AttendanceRecord = {
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7), // Unique ID
    userId,
    eventId,
    timestamp: new Date().toISOString(),
    status,
  };
  const updatedRecords = [...records, newRecord];
  saveAttendanceRecords(updatedRecords);
  return newRecord;
};

export const getLatestUserAttendanceForEvent = (userId: string, eventId: string): AttendanceRecord | undefined => {
  const records = getAttendanceRecords();
  const userEventRecords = records.filter(
    record => record.userId === userId && record.eventId === eventId
  );

  if (userEventRecords.length === 0) {
    return undefined;
  }

  // Sort by timestamp in descending order to get the latest record first
  userEventRecords.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  return userEventRecords[0];
};

    