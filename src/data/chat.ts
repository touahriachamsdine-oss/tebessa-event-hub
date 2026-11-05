
import type { ChatMessage, AppUser } from '@/types';

const CHAT_MESSAGES_STORAGE_KEY = 'demoChatMessages';

const initialSampleMessages: ChatMessage[] = [
    {
        id: 'msg-admin-1',
        roomId: 'admin_chat-announcements',
        authorId: 'ironchamse@gmail.com',
        authorName: 'Chamseddine Iron',
        authorRole: 'Admin',
        content: 'Welcome to the admin announcements channel! This is a private channel for administrators to post important updates.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 'msg-faculty-1',
        roomId: 'معهد العلوم و تكنلوجيا-chat',
        authorId: 'youssef.b@example.com',
        authorName: 'Youssef Brahimi',
        authorRole: 'Teacher',
        content: 'Hello everyone in the Institute of Science and Technology chat!',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
    }
];

export const getAllMessages = (): Promise<ChatMessage[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (typeof window !== 'undefined') {
                const storedMessages = localStorage.getItem(CHAT_MESSAGES_STORAGE_KEY);
                if (storedMessages) {
                    try {
                        resolve(JSON.parse(storedMessages));
                    } catch (e) {
                        console.error("Failed to parse chat messages from localStorage", e);
                        localStorage.setItem(CHAT_MESSAGES_STORAGE_KEY, JSON.stringify(initialSampleMessages));
                        resolve([...initialSampleMessages]);
                    }
                } else {
                    localStorage.setItem(CHAT_MESSAGES_STORAGE_KEY, JSON.stringify(initialSampleMessages));
                    resolve([...initialSampleMessages]);
                }
            } else {
                resolve([...initialSampleMessages]);
            }
        }, 50); // Simulate async
    });
};

export const getMessagesForRoom = async (roomId: string): Promise<ChatMessage[]> => {
    const allMessages = await getAllMessages();
    return allMessages.filter(msg => msg.roomId === roomId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const saveMessages = (messages: ChatMessage[]): Promise<void> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (typeof window !== 'undefined') {
                localStorage.setItem(CHAT_MESSAGES_STORAGE_KEY, JSON.stringify(messages));
                const latestMessage = messages[messages.length - 1];
                if (latestMessage) {
                    window.dispatchEvent(new CustomEvent('chatMessagesUpdated', { detail: { roomId: latestMessage.roomId } }));
                }
            }
            resolve();
        }, 50);
    });
};

export const addMessage = async (roomId: string, content: string, user: AppUser, imageUrl?: string): Promise<ChatMessage> => {
    const allMessages = await getAllMessages();
    const newMessage: ChatMessage = {
        id: String(Date.now()),
        roomId,
        content,
        imageUrl,
        authorId: user.email,
        authorName: `${user.name} ${user.familyName}`,
        authorRole: user.role,
        timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...allMessages, newMessage];
    await saveMessages(updatedMessages);
    return newMessage;
};
