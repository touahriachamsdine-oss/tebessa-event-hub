
"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface MessageInputProps {
    onSendMessage: (content: string) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
    const [message, setMessage] = useState('');
    const { t } = useTranslation();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message.trim());
            setMessage('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-center space-x-2 rtl:space-x-reverse">
            <Input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('chat.inputPlaceholder')}
                className="flex-1"
                autoComplete="off"
            />
            <Button type="submit" size="icon" disabled={!message.trim()}>
                <Send className="h-4 w-4" />
                <span className="sr-only">{t('chat.sendButton')}</span>
            </Button>
        </form>
    );
};

export default MessageInput;
