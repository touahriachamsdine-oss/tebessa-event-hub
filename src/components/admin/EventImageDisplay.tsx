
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

const EventImageDisplay = memo(function EventImageDisplay({ event, altText }: EventImageDisplayProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !event.imageUrl) {
    return (
      <div className="w-[80px] h-[50px] flex items-center justify-center bg-muted rounded-md" data-ai-hint="startup placeholder">
        <ImageOff className="h-6 w-6 text-muted-foreground" />
      </div>
    );
  }

  return (
    <Image
      src={event.imageUrl}
      alt={altText}
      width={80}
      height={50}
      className="rounded-md object-cover aspect-[16/10]"
      data-ai-hint={event.imageHint || "startup event"}
      onError={() => setHasError(true)}
    />
  );
});

export default EventImageDisplay;
