
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Send, ImageIcon, X, Upload } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import Image from 'next/image';
import { Textarea } from '@/components/ui/textarea';

interface MessageInputProps {
    onSendMessage: (content: string, imageUrl?: string) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
    const [message, setMessage] = useState('');
    const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageCaption, setImageCaption] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const { t } = useTranslation();
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(message.trim());
            setMessage('');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e as any);
        }
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            if (file.size > 2 * 1024 * 1024) { // 2MB limit for demo
                alert("File is too large! Please select a file smaller than 2MB.");
                return;
            }
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSendImage = () => {
        if (imagePreview && selectedFile) {
            onSendMessage(imageCaption, imagePreview);
            closeImageDialog();
        }
    }
    
    const closeImageDialog = () => {
        setIsImageDialogOpen(false);
        setImagePreview(null);
        setSelectedFile(null);
        setImageCaption('');
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <>
            <form onSubmit={handleSubmit} className="flex items-start space-x-2 rtl:space-x-reverse">
                <Button type="button" variant="ghost" size="icon" onClick={() => setIsImageDialogOpen(true)} className="flex-shrink-0">
                    <ImageIcon className="h-5 w-5" />
                    <span className="sr-only">Send Image</span>
                </Button>
                <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t('chat.inputPlaceholder')}
                    className="flex-1 resize-none"
                    rows={1}
                />
                <Button type="submit" size="icon" disabled={!message.trim()} className="flex-shrink-0">
                    <Send className="h-4 w-4" />
                    <span className="sr-only">{t('chat.sendButton')}</span>
                </Button>
            </form>
             <Dialog open={isImageDialogOpen} onOpenChange={(isOpen) => !isOpen && closeImageDialog()}>
                <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader>
                        <DialogTitle>Send an Image</DialogTitle>
                        <DialogDescription>
                            Select an image and add an optional caption. Max file size: 2MB.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {imagePreview ? (
                            <div className="space-y-4">
                                <div className="relative group w-full mx-auto bg-muted rounded-lg flex items-center justify-center">
                                    <div className="relative max-h-[50vh] w-full">
                                        <Image src={imagePreview} alt="Image preview" layout="fill" objectFit="contain" className="rounded-md !relative !h-auto !w-full" />
                                    </div>
                                    <Button variant="destructive" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => {
                                        setImagePreview(null);
                                        setSelectedFile(null);
                                        if(fileInputRef.current) fileInputRef.current.value = "";
                                    }}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                                <Textarea 
                                  value={imageCaption}
                                  onChange={(e) => setImageCaption(e.target.value)}
                                  placeholder="Add an optional caption..."
                                  rows={2}
                                />
                            </div>
                        ) : (
                             <div 
                                className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 w-full flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload className="h-10 w-10 text-muted-foreground mb-2"/>
                                <p className="text-sm text-muted-foreground">Click to browse or drag & drop</p>
                                <input 
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png, image/jpeg, image/gif"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">Cancel</Button>
                        </DialogClose>
                        <Button type="button" onClick={handleSendImage} disabled={!imagePreview}>Send Image</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default MessageInput;
