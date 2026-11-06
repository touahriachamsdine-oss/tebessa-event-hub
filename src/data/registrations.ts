import type { Registration } from '@/types';
import { addNotification } from './notifications';
import type { Event } from '@/types/event';
import { createDocument, deleteDocument, listDocuments } from '@/lib/neon-client';

export const getRegistrations = () => listDocuments<Registration>('registrations');

export async function addRegistration(userId: string, event: Event): Promise<Registration | undefined> {
  if (!userId) return undefined;
  const registrations = await listDocuments<Registration>('registrations', {
    userId,
    eventId: event.id
  });
  if (registrations.length) return registrations[0];

  const registration = await createDocument('registrations', {
    userId,
    eventId: event.id,
    createdAt: new Date().toISOString()
  });
  await addNotification(userId, `You have successfully registered for "${event.title}".`, `/events/${event.id}`);
  return registration as Registration;
}

export async function removeRegistration(userId: string, eventId: string): Promise<boolean> {
  if (!userId) return false;
  const registrations = await listDocuments<Registration>('registrations', {
    userId,
    eventId
  });
  if (!registrations.length) return false;
  await deleteDocument('registrations', registrations[0].id);
  return true;
}

export async function isUserRegistered(
  userId: string | null | undefined,
  eventId: string
): Promise<boolean> {
  if (!userId) return false;
  const registrations = await listDocuments<Registration>('registrations', {
    userId,
    eventId
  });
  return registrations.length > 0;
}

export async function getRegistrationsForUser(userId: string): Promise<Registration[]> {
  if (!userId) return [];
  return listDocuments<Registration>('registrations', { userId });
}
