
"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getAboutUsContent } from '@/data/about';
import type { AboutUsContent } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import { Loader2, ImageOff } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function AboutUsPage() {
  const [content, setContent] = useState<AboutUsContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  const fetchContent = async () => {
    setIsLoading(true);
    const currentContent = await getAboutUsContent();
    setContent(currentContent);
    setIsLoading(false);
  };
  
  useEffect(() => {
    fetchContent();

    const handleContentUpdate = () => {
      fetchContent();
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
    <div className="space-y-12 py-8 animate-fade-in">
      <Card className="shadow-xl bg-card text-card-foreground animate-subtle-slide-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold text-primary">{t('aboutUs.title')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <CardDescription className="text-lg text-foreground/80 leading-relaxed px-4 md:px-8 text-center whitespace-pre-line">
            {content.description}
          </CardDescription>

          {content.imageUrls && content.imageUrls.length > 0 && (
            <div className="space-y-12 pt-8">
              {content.imageUrls.map((url, index) => (
                <React.Fragment key={index}>
                  <div 
                    className={`flex flex-col ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center md:items-start gap-6 md:gap-8 p-4 md:p-6 rounded-lg shadow-lg bg-background text-foreground hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-in-out animate-scale-in`}
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    <div className="w-full md:w-1/2 lg:w-2/5 relative aspect-[16/10] rounded-lg overflow-hidden shadow-md">
                      <Image
                        src={url}
                        alt={t('aboutUs.imageAlt', { number: index + 1 })}
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint={content.imageHints?.[index] || "office space"}
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.src = "https://placehold.co/800x600/destructive/white?text=Error"; 
                          target.alt = "Error loading image";
                        }}
                      />
                       {!url && (
                        <div className="absolute inset-0 bg-muted flex items-center justify-center">
                          <ImageOff className="h-16 w-16 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="w-full md:w-1/2 lg:w-3/5 p-2 md:p-0">
                      {content.imageDescriptions?.[index] && (
                        <p className="text-base md:text-lg text-foreground/90 leading-relaxed whitespace-pre-line">
                          {content.imageDescriptions[index]}
                        </p>
                      )}
                    </div>
                  </div>
                  {index < content.imageUrls.length - 1 && <Separator className="my-8 bg-border/50" />}
                </React.Fragment>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
