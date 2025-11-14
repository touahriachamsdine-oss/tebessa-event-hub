
import type { Event } from '@/types/event';

// This file is now deprecated for data storage.
// The data is now stored in Firestore.
// This file is kept for type definitions and potentially for seeding scripts in the future.

export const sampleEventsData: Event[] = [];

// The functions below are no longer the primary source of truth for the application
// and will be removed or repurposed in subsequent steps.

export const getEvents = (): Promise<Event[]> => {
  console.warn("getEvents from mock data is deprecated. Data is now fetched from Firestore.");
  return Promise.resolve([]);
};

export const getEventById = (id: string): Promise<Event | undefined> => {
  console.warn("getEventById from mock data is deprecated. Data is now fetched from Firestore.");
  return Promise.resolve(undefined);
};

export const saveEvents = (updatedEvents: Event[]): Promise<void> => {
  console.warn("saveEvents to mock data is deprecated. Data is now managed in Firestore.");
  return Promise.resolve();
};
