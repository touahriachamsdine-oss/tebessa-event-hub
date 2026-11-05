
import type { Notification } from '@/types';
import { getUsers } from './users';

const NOTIFICATIONS_STORAGE_KEY_PREFIX = 'demoNotifications_';

const getStorageKey = (userId: string) => `${NOTIFICATIONS_STORAGE_KEY_PREFIX}${userId}`;

export const getNotifications = (userId: string | null): Notification[] => {
    if (typeof window === 'undefined' || !userId) return [];
    try {
        const stored = localStorage.getItem(getStorageKey(userId));
        const notifications: Notification[] = stored ? JSON.parse(stored) : [];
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

export const addNotification = async (userIdOrChannel: string, message: string, href: string): Promise<void> => {
    const newNotification: Omit<Notification, 'id' | 'userId'> = {
        message,
        href,
        isRead: false,
        timestamp: new Date().toISOString(),
    };

    if (userIdOrChannel === 'admins') {
        const allUsers = await getUsers();
        const admins = allUsers.filter(u => u.role === 'Admin');
        admins.forEach(admin => {
            const adminNotifications = getNotifications(admin.email);
            const fullNotification: Notification = { ...newNotification, id: String(Date.now()) + Math.random(), userId: admin.email };
            saveNotifications(admin.email, [fullNotification, ...adminNotifications]);
        });
    } else {
        const userNotifications = getNotifications(userIdOrChannel);
        const fullNotification: Notification = { ...newNotification, id: String(Date.now()), userId: userIdOrChannel };
        saveNotifications(userIdOrChannel, [fullNotification, ...userNotifications]);
    }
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
