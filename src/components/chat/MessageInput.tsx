
"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, ImageIcon, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';

interface MessageInputProps {
    onSendMessage: (content: string, imageUrl?: string) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
    const [message, setMessage] = useState('');
    const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const { t } = useTranslation();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message.trim());
            setMessage('');
        }
    };
    
    const handleSendImage = () => {
        if (imageUrl.trim()) {
            onSendMessage('', imageUrl.trim()); // Send with empty content for image-only messages
            setImageUrl('');
            setIsImageDialogOpen(false);
        }
    }

    return (
        <>
            <form onSubmit={handleSubmit} className="flex items-center space-x-2 rtl:space-x-reverse">
                <Button type="button" variant="ghost" size="icon" onClick={() => setIsImageDialogOpen(true)}>
                    <ImageIcon className="h-5 w-5" />
                    <span className="sr-only">Send Image</span>
                </Button>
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
             <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send an Image</DialogTitle>
                        <DialogDescription>
                            Paste the URL of the image you want to send. Make sure the source is from a trusted and allowed domain.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                       <Input 
                        type="url"
                        placeholder="https://example.com/image.png"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                       />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">Cancel</Button>
                        </DialogClose>
                        <Button type="button" onClick={handleSendImage} disabled={!imageUrl.trim()}>Send Image</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default MessageInput;
