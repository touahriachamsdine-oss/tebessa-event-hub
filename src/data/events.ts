import type { Event } from '@/types/event';
import { createDocument, getDocument, listDocuments, updateDocument } from '@/lib/neon-client';

export const getEvents = () => listDocuments<Event>('events', {}, 'date', 'desc');

export const getEventById = (id: string) => getDocument<Event>('events', id);

export const createEvent = (event: Omit<Event, 'id'>) => createDocument('events', event);

export async function saveEvents(updatedEvents: Event[]): Promise<void> {
  await Promise.all(updatedEvents.map(({ id, ...event }) => updateDocument('events', id, event)));
}
