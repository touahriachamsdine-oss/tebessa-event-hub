
"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getAboutUsContent } from '@/data/about';
import type { AboutUsContent } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import { Loader2, ImageOff } from 'lucide-react';

export default function AboutUsPage() {
  const [content, setContent] = useState<AboutUsContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    setContent(getAboutUsContent());
    setIsLoading(false);

    const handleContentUpdate = () => {
      setContent(getAboutUsContent());
    };
    window.addEventListener('aboutUsUpdated', handleContentUpdate);
    return () => {
      window.removeEventListener('aboutUsUpdated', handleContentUpdate);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="text-center py-10">
        <p>{t('aboutUs.contentError')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 py-8">
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-primary">{t('aboutUs.title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <CardDescription className="text-lg text-foreground/80 leading-relaxed px-4 md:px-8 text-center whitespace-pre-line">
            {content.description}
          </CardDescription>

          {content.imageUrls && content.imageUrls.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 md:px-0">
              {content.imageUrls.map((url, index) => (
                <div key={index} className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-lg">
                  <Image
                    src={url}
                    alt={t('aboutUs.imageAlt', { number: index + 1 })}
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint={content.imageHints?.[index] || "office space"}
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      target.src = "https://picsum.photos/seed/error/800/600"; 
                      target.alt = "Error loading image";
                    }}
                  />
                   {/* Fallback in case image doesn't load, though onError handles it */}
                   {!url && (
                    <div className="absolute inset-0 bg-muted flex items-center justify-center">
                      <ImageOff className="h-16 w-16 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
