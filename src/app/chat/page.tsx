
"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, MessageSquare, LogIn, AlertTriangle } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { AppUser, ChatMessage as MessageType, ChatRoom } from '@/types';
import { getMessagesForRoom, addMessage } from '@/data/chat';
import { getUsers } from '@/data/users'; // To get full user details
import ChatMessage from '@/components/chat/ChatMessage';
import MessageInput from '@/components/chat/MessageInput';

export default function ChatPage() {
    const { t } = useTranslation();
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [room, setRoom] = useState<ChatRoom | null>(null);
    const [messages, setMessages] = useState<MessageType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const userStr = localStorage.getItem('loggedInUser');
        if (userStr) {
            const parsedUser: { email: string; role: AppUser['role'] } = JSON.parse(userStr);
            const allUsers = getUsers();
            const fullUser = allUsers.find(u => u.email === parsedUser.email);
            if (fullUser) {
                setCurrentUser(fullUser);
                const currentRoom: ChatRoom = fullUser.role === 'Admin'
                    ? { id: 'admin_chat', name: t('chat.adminRoomName') }
                    : { id: fullUser.faculty || 'general', name: t(fullUser.faculty || 'chat.generalRoomName') };
                setRoom(currentRoom);
                setMessages(getMessagesForRoom(currentRoom.id));
            }
        }
        setIsLoading(false);

        const handleChatUpdate = () => {
            if (room) {
                setMessages(getMessagesForRoom(room.id));
            }
        };
        window.addEventListener('chatMessagesUpdated', handleChatUpdate);
        return () => window.removeEventListener('chatMessagesUpdated', handleChatUpdate);
    }, [t, room?.id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = (content: string) => {
        if (!currentUser || !room) return;
        addMessage(room.id, content, currentUser);
        setMessages(getMessagesForRoom(room.id)); // Re-fetch messages to update state
    };
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    }

    if (!currentUser) {
        return (
            <Card className="max-w-md mx-auto text-center shadow-xl">
                <CardHeader>
                    <CardTitle>{t('chat.loginRequired.title')}</CardTitle>
                    <CardDescription>{t('chat.loginRequired.description')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild><Link href="/auth/login"><LogIn className="mr-2 h-4 w-4" />{t('login')}</Link></Button>
                </CardContent>
            </Card>
        );
    }
    
    if (!room) {
         return (
            <Card className="max-w-md mx-auto text-center shadow-xl">
                <CardHeader>
                    <AlertTriangle className="h-8 w-8 text-destructive mx-auto"/>
                    <CardTitle>{t('chat.noRoom.title')}</CardTitle>
                    <CardDescription>{t('chat.noRoom.description')}</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card className="w-full h-[calc(100vh-10rem)] flex flex-col shadow-2xl animate-fade-in-up">
            <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                    <MessageSquare className="h-6 w-6 text-primary" />
                    <div>
                        <CardTitle className="text-xl font-bold text-primary">{room.name}</CardTitle>
                        <CardDescription>{t('chat.roomDescription', { roomName: room.name })}</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} message={msg} currentUserId={currentUser.email} />
                ))}
                <div ref={messagesEndRef} />
            </CardContent>
            <div className="p-4 border-t">
                <MessageInput onSendMessage={handleSendMessage} />
            </div>
        </Card>
    );
}
