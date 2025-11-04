
"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, MessageSquare, LogIn, AlertTriangle, Menu, X, Annoyed, Megaphone } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { AppUser, ChatMessage as MessageType, ChatRoom } from '@/types';
import { UserRole } from '@/types';
import { getMessagesForRoom, addMessage } from '@/data/chat';
import { getUsers } from '@/data/users';
import ChatMessage from '@/components/chat/ChatMessage';
import MessageInput from '@/components/chat/MessageInput';
import { FACULTY_OPTIONS } from '@/constants';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


type Channel = 'chat' | 'announcements';

export default function ChatPage() {
    const { t } = useTranslation();
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [availableGroups, setAvailableGroups] = useState<ChatRoom[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<ChatRoom | null>(null);
    const [selectedChannel, setSelectedChannel] = useState<Channel>('chat');
    
    const [messages, setMessages] = useState<MessageType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;


    useEffect(() => {
        async function loadUserAndGroups() {
            const userStr = localStorage.getItem('loggedInUser');
            if (userStr) {
                const parsedUser: { email: string; role: AppUser['role'] } = JSON.parse(userStr);
                const allUsers = await getUsers();
                const fullUser = allUsers.find(u => u.email === parsedUser.email);
                if (fullUser) setCurrentUser(fullUser);
            }

            const facultyRooms: ChatRoom[] = FACULTY_OPTIONS.map(faculty => ({ id: faculty.value, name: t(faculty.value) || faculty.label }));
            const adminRoom: ChatRoom = { id: 'admin_chat', name: t('chat.adminRoomName') };
            const allGroups = [adminRoom, ...facultyRooms];
            setAvailableGroups(allGroups);
            setSelectedGroup(allGroups[0]); // Select the first group by default

            setIsLoading(false);
        }
        loadUserAndGroups();
    }, [t]);
    
    const currentChannelId = useMemo(() => {
        if (!selectedGroup) return null;
        return `${selectedGroup.id}-${selectedChannel}`;
    }, [selectedGroup, selectedChannel]);

    useEffect(() => {
        if (!currentChannelId) return;

        async function loadMessages() {
            const roomMessages = await getMessagesForRoom(currentChannelId);
            setMessages(roomMessages);
        }
        
        loadMessages();

        const handleChatUpdate = async () => {
             if (currentChannelId) {
                const updatedMessages = await getMessagesForRoom(currentChannelId);
                setMessages(updatedMessages);
            }
        };
        window.addEventListener('chatMessagesUpdated', handleChatUpdate);
        return () => window.removeEventListener('chatMessagesUpdated', handleChatUpdate);
    }, [currentChannelId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (content: string) => {
        if (!currentUser || !currentChannelId) return;
        await addMessage(currentChannelId, content, currentUser);
        const updatedMessages = await getMessagesForRoom(currentChannelId);
        setMessages(updatedMessages);
    };

    const handleSelectGroup = (group: ChatRoom) => {
        setSelectedGroup(group);
        if (isMobile) setIsSidebarOpen(false);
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
    
    const canPostInAnnouncements = currentUser.role === UserRole.ADMIN;

    const SidebarContent = () => (
        <ScrollArea className="flex-1">
            <nav className="p-2 space-y-1">
                {availableGroups.map((group) => (
                    <Button
                        key={group.id}
                        variant={selectedGroup?.id === group.id ? 'secondary' : 'ghost'}
                        className="w-full justify-start text-sm"
                        onClick={() => handleSelectGroup(group)}
                    >
                        {group.id === 'admin_chat' ? <Annoyed className="mr-2 h-4 w-4" /> : <MessageSquare className="mr-2 h-4 w-4" />}
                        {group.name}
                    </Button>
                ))}
            </nav>
        </ScrollArea>
    );

    return (
        <div className="flex h-[calc(100vh-10rem)] w-full">
            {/* Mobile Sidebar */}
            {isMobile && (
                 <div className={cn("fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transition-transform transform", isSidebarOpen ? "translate-x-0" : "-translate-x-full")}>
                     <div className="flex justify-between items-center p-2 border-b">
                        <h2 className="text-lg font-semibold px-2">{t('chat.groupsTitle')}</h2>
                        <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)}>
                            <X className="h-5 w-5"/>
                        </Button>
                     </div>
                     <SidebarContent />
                 </div>
            )}
             {isMobile && isSidebarOpen && (
                <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setIsSidebarOpen(false)}></div>
            )}
            
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 border-r bg-card">
                 <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold">{t('chat.groupsTitle')}</h2>
                 </div>
                 <SidebarContent />
            </aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col">
                 <Card className="flex flex-col shadow-none border-0 rounded-none h-full">
                    <CardHeader className="border-b flex-row items-center justify-between">
                         <div className="flex items-center gap-3">
                            {isMobile && (
                                <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSidebarOpen(true)}>
                                    <Menu className="h-6 w-6"/>
                                </Button>
                            )}
                            <div>
                                <CardTitle className="text-xl font-bold text-primary">{selectedGroup?.name || t('chat.selectGroupPrompt')}</CardTitle>
                                {selectedGroup && <CardDescription>{t('chat.roomDescription', { roomName: selectedGroup.name })}</CardDescription>}
                            </div>
                         </div>
                    </CardHeader>

                    {selectedGroup ? (
                        <Tabs value={selectedChannel} onValueChange={(value) => setSelectedChannel(value as Channel)} className="flex flex-col flex-1">
                            <TabsList className="grid w-full grid-cols-2 rounded-none">
                                <TabsTrigger value="chat">{t('chat.channel.chat')}</TabsTrigger>
                                <TabsTrigger value="announcements">{t('chat.channel.announcements')}</TabsTrigger>
                            </TabsList>
                            <TabsContent value="chat" className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.map((msg) => <ChatMessage key={msg.id} message={msg} currentUserId={currentUser.email} /> )}
                                <div ref={messagesEndRef} />
                            </TabsContent>
                             <TabsContent value="announcements" className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.map((msg) => <ChatMessage key={msg.id} message={msg} currentUserId={currentUser.email} /> )}
                                <div ref={messagesEndRef} />
                            </TabsContent>
                            <div className="p-4 border-t">
                                {selectedChannel === 'announcements' && !canPostInAnnouncements ? (
                                    <div className="text-center text-sm text-muted-foreground p-2 rounded-md bg-muted flex items-center justify-center gap-2">
                                        <Megaphone className="h-4 w-4"/> {t('chat.announcementsReadOnly')}
                                    </div>
                                ) : (
                                    <MessageInput onSendMessage={handleSendMessage} />
                                )}
                            </div>
                        </Tabs>
                    ) : (
                         <div className="flex-1 flex items-center justify-center text-muted-foreground">
                             <p>{t('chat.selectGroupPrompt')}</p>
                         </div>
                    )}
                </Card>
            </main>
        </div>
    );
}
