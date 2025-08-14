
import type { Registration } from '@/types';
import { addNotification } from './notifications';
import type { Event } from '@/types/event';

const REGISTRATIONS_STORAGE_KEY = 'demoRegistrations';

export const getRegistrations = (): Registration[] => {
    if (typeof window === 'undefined') return [];
    try {
        const stored = localStorage.getItem(REGISTRATIONS_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Failed to parse registrations from localStorage:", error);
        return [];
    }
};

export const saveRegistrations = (registrations: Registration[]): void => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(registrations));
        window.dispatchEvent(new CustomEvent('registrationsUpdated'));
    }
};

export const addRegistration = (userId: string, event: Event): Registration | undefined => {
    if (!userId) return undefined;
    const registrations = getRegistrations();
    const existingRegistration = registrations.find(r => r.userId === userId && r.eventId === event.id);

    if (existingRegistration) {
        console.warn(`User ${userId} is already registered for event ${event.id}.`);
        return existingRegistration;
    }

    const newRegistration: Registration = {
        id: String(Date.now()),
        userId,
        eventId: event.id,
        createdAt: new Date().toISOString(),
    };
    saveRegistrations([...registrations, newRegistration]);
    
    // Add a notification for the user
    addNotification(userId, `You have successfully registered for "${event.title}".`, `/events/${event.id}`);

    return newRegistration;
};

export const removeRegistration = (userId: string, eventId: string): boolean => {
    if (!userId) return false;
    let registrations = getRegistrations();
    const initialLength = registrations.length;
    registrations = registrations.filter(r => !(r.userId === userId && r.eventId === eventId));
    
    if (registrations.length < initialLength) {
        saveRegistrations(registrations);
        return true;
    }
    return false;
};

export const isUserRegistered = (userId: string | null | undefined, eventId: string): boolean => {
    if (!userId) return false;
    const registrations = getRegistrations();
    return registrations.some(r => r.userId === userId && r.eventId === eventId);
};

export const getRegistrationsForUser = (userId: string): Registration[] => {
    if (!userId) return [];
    const registrations = getRegistrations();
    return registrations.filter(r => r.userId === userId);
}
