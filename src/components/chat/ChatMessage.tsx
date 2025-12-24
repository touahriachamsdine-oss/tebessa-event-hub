
"use client";

import React from 'react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import type { ChatMessage as MessageType } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image';
import Link from 'next/link';

interface ChatMessageProps {
    message: MessageType;
    currentUserId: string;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, currentUserId }) => {
    const { t } = useTranslation();
    const isCurrentUser = message.authorId === currentUserId;

    const getRoleText = (role: MessageType['authorRole']) => {
        const key = `registerForm.userRoles.${role.toLowerCase()}`;
        const translated = t(key);
        return translated === key ? role : translated;
    }

    return (
        <div className={cn("flex items-end gap-2", isCurrentUser ? "justify-end" : "justify-start")}>
            {!isCurrentUser && (
                <Link href={`/users/${encodeURIComponent(message.authorId)}`}>
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0 cursor-pointer hover:ring-2 hover:ring-primary">
                        {message.authorName.charAt(0)}
                    </div>
                </Link>
            )}
            <div className={cn(
                "flex flex-col space-y-1 max-w-xs md:max-w-md",
                isCurrentUser ? "items-end" : "items-start"
            )}>
                <div className={cn(
                    "px-3 py-2 rounded-2xl inline-block",
                    isCurrentUser 
                        ? "bg-primary text-primary-foreground rounded-br-none" 
                        : "bg-muted text-foreground rounded-bl-none"
                )}>
                    {!isCurrentUser && (
                         <Link href={`/users/${encodeURIComponent(message.authorId)}`}>
                            <p className="text-xs font-bold text-primary pb-1 hover:underline">
                                {message.authorName} ({getRoleText(message.authorRole)})
                            </p>
                        </Link>
                    )}
                    {message.imageUrl && (
                        <a href={message.imageUrl} target="_blank" rel="noopener noreferrer" className="block relative w-full rounded-lg overflow-hidden my-1 cursor-pointer">
                             <div className="relative aspect-auto max-h-80">
                                <Image 
                                    src={message.imageUrl} 
                                    alt="Chat image" 
                                    layout="fill" 
                                    objectFit="contain"
                                    className="!relative !h-auto !w-full"
                                    onError={(e) => e.currentTarget.src = "https://placehold.co/400x300/destructive/white?text=Error"}
                                />
                             </div>
                        </a>
                    )}
                    {message.content && <p className="whitespace-pre-wrap break-words">{message.content}</p>}
                </div>
                <span className="text-xs text-muted-foreground px-1">
                    {format(parseISO(message.timestamp), 'p')}
                </span>
            </div>
        </div>
    );
};

export default ChatMessage;
