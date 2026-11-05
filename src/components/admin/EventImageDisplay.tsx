
"use client";
import type { ChangeEvent} from 'react';
import React, { useState, memo } from 'react'; // Import memo
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import type { Event } from '@/types/event';

interface EventImageDisplayProps {
  event: Event;
  altText: string;
}

const DEFAULT_EVENT_IMAGE_URL = "https://img.freepik.com/free-vector/startup-words-illustration_3107719.jpg";
const DEFAULT_EVENT_IMAGE_HINT = "startup illustration";

const EventImageDisplay = memo(function EventImageDisplay({ event, altText }: EventImageDisplayProps) {
  const [hasError, setHasError] = useState(false);
  const imageUrlToDisplay = event.imageUrl || DEFAULT_EVENT_IMAGE_URL;
  const imageHintToDisplay = event.imageHint || DEFAULT_EVENT_IMAGE_HINT;

  if (hasError || !imageUrlToDisplay) {
    return (
      <div className="w-[80px] h-[50px] flex items-center justify-center bg-muted rounded-md" data-ai-hint="placeholder image">
        <ImageOff className="h-6 w-6 text-muted-foreground" />
      </div>
    );
  }

  return (
    <Image
      src={imageUrlToDisplay}
      alt={altText}
      width={80}
      height={50}
      className="rounded-md object-cover aspect-[16/10]"
      data-ai-hint={imageHintToDisplay}
      onError={() => setHasError(true)}
    />
  );
});

export default EventImageDisplay;
