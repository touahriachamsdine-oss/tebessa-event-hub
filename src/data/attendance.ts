
import type { AttendanceRecord, AttendanceStatus } from '@/types';

const ATTENDANCE_STORAGE_KEY = 'demoAttendanceRecords';

// Initialize with an empty array or load from localStorage
const initialSampleAttendanceRecords: AttendanceRecord[] = [];

export const getAttendanceRecords = (): Promise<AttendanceRecord[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const storedRecords = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
        if (storedRecords) {
          try {
            resolve(JSON.parse(storedRecords));
          } catch (e) {
            console.error("Failed to parse attendance records from localStorage", e);
            localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(initialSampleAttendanceRecords));
            resolve(JSON.parse(JSON.stringify(initialSampleAttendanceRecords)));
          }
        } else {
          localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(initialSampleAttendanceRecords));
          resolve(JSON.parse(JSON.stringify(initialSampleAttendanceRecords)));
        }
      } else {
        resolve(JSON.parse(JSON.stringify(initialSampleAttendanceRecords)));
      }
    }, 50); // Simulate async
  });
};

export const saveAttendanceRecords = (updatedRecords: AttendanceRecord[]): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(updatedRecords));
        window.dispatchEvent(new CustomEvent('attendanceUpdated'));
      }
      console.log("Attendance records saved (simulated):", updatedRecords);
      resolve();
    }, 50); // Simulate async
  });
};

export const addAttendanceEntry = async (userId: string, eventId: string, status: AttendanceStatus): Promise<AttendanceRecord> => {
  const records = await getAttendanceRecords();
  const newRecord: AttendanceRecord = {
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7),
    userId,
    eventId,
    timestamp: new Date().toISOString(),
    status,
  };
  const updatedRecords = [...records, newRecord];
  await saveAttendanceRecords(updatedRecords);
  return newRecord;
};

export const getLatestUserAttendanceForEvent = async (userId: string, eventId: string): Promise<AttendanceRecord | undefined> => {
  const records = await getAttendanceRecords();
  const userEventRecords = records.filter(
    record => record.userId === userId && record.eventId === eventId
  );

  if (userEventRecords.length === 0) {
    return undefined;
  }

  userEventRecords.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  return userEventRecords[0];
};
