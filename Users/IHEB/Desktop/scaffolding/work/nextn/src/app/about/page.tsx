
"use client";

import React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import { Separator } from '@/components/ui/separator';

export default function AboutUsPage() {
  const { t } = useTranslation();

  const content = {
    description: "The Tebessa University Incubator is a hub of innovation and entrepreneurship at the heart of our academic community. We are dedicated to fostering a vibrant ecosystem where students, faculty, and alumni can transform their groundbreaking ideas into successful, real-world ventures. Our mission is to provide the resources, mentorship, and collaborative environment necessary to cultivate the next generation of leaders and innovators.",
    imageUrls: [
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2070&auto=format&fit=crop"
    ],
    imageHints: [
      "students collaborating",
      "team meeting",
      "office presentation"
    ],
    imageDescriptions: [
      "We provide modern and inspiring workspaces designed to foster creativity and productivity. Our facilities offer a professional setting for teams to grow and thrive.",
      "Collaboration is at the core of what we do. We facilitate networking events, workshops, and mentorship sessions to connect our startups with industry experts and each other.",
      "Our startups have access to state-of-the-art resources, including labs, equipment, and business support services to help them develop, test, and launch their products."
    ]
  };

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
                      data-ai-hint={content.imageHints[index]}
                    />
                  </div>
                  <div className="w-full md:w-1/2 lg:w-3/5 p-2 md:p-0">
                    <p className="text-base md:text-lg text-foreground/90 leading-relaxed whitespace-pre-line">
                      {content.imageDescriptions[index]}
                    </p>
                  </div>
                </div>
                {index < content.imageUrls.length - 1 && <Separator className="my-8 bg-border/50" />}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
