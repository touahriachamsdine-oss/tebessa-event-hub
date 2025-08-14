
import type { Notification } from '@/types';

const NOTIFICATIONS_STORAGE_KEY_PREFIX = 'demoNotifications_';

const getStorageKey = (userId: string) => `${NOTIFICATIONS_STORAGE_KEY_PREFIX}${userId}`;

export const getNotifications = (userId: string | null): Notification[] => {
    if (typeof window === 'undefined' || !userId) return [];
    try {
        const stored = localStorage.getItem(getStorageKey(userId));
        const notifications: Notification[] = stored ? JSON.parse(stored) : [];
        // Sort by timestamp descending
        return notifications.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (error) {
        console.error("Failed to parse notifications from localStorage:", error);
        return [];
    }
};

export const saveNotifications = (userId: string, notifications: Notification[]): void => {
    if (typeof window !== 'undefined' && userId) {
        localStorage.setItem(getStorageKey(userId), JSON.stringify(notifications));
        window.dispatchEvent(new CustomEvent('notificationsUpdated'));
    }
};

export const addNotification = (userId: string, message: string, href: string): Notification => {
    const notifications = getNotifications(userId);
    const newNotification: Notification = {
        id: String(Date.now()),
        userId,
        message,
        href,
        isRead: false,
        timestamp: new Date().toISOString(),
    };
    saveNotifications(userId, [newNotification, ...notifications]);
    return newNotification;
};

export const markNotificationAsRead = (userId: string, notificationId: string): void => {
    let notifications = getNotifications(userId);
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
        notifications[index].isRead = true;
        saveNotifications(userId, notifications);
    }
};

export const markAllNotificationsAsRead = (userId: string): void => {
    let notifications = getNotifications(userId);
    notifications.forEach(n => n.isRead = true);
    saveNotifications(userId, notifications);
}
