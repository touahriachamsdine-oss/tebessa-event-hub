
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Users } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import AnimatedText from "@/components/layout/AnimatedText"; // Added import

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      <section className="text-center py-12 md:py-20 animate-fade-in-up">
        <Card className="max-w-3xl mx-auto shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
          <CardHeader>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary">
              <AnimatedText textKey="welcomeTitle" baseDelay={200} stagger={30} />
            </h1>
          </CardHeader>
          <CardContent>
            <p className="mt-4 text-lg md:text-xl text-foreground/80 animate-subtle-slide-in-up" style={{ animationDelay: '0.8s' }}>
              {t('welcomeSubtitle')}
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4 animate-subtle-slide-in-up" style={{ animationDelay: '1s' }}>
              <Button asChild size="lg" className="shadow-md hover:shadow-lg transition-all duration-200 ease-in-out transform hover:scale-105 hover:-translate-y-0.5 active:scale-95">
                <Link href="/auth/register">
                  {t('getStarted')} <ArrowRight className="ms-2 h-5 w-5 rtl:ms-0 rtl:me-2" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="shadow-md hover:shadow-lg transition-all duration-200 ease-in-out transform hover:scale-105 hover:-translate-y-0.5 active:scale-95">
                <Link href="/events">
                  {t('exploreEvents')} <CalendarDays className="ms-2 h-5 w-5 rtl:ms-0 rtl:me-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid md:grid-cols-2 gap-8 items-center animate-subtle-slide-in-up" style={{animationDelay: '0.2s'}}>
        <Card className="shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
          <CardContent className="p-6">
            <Image
              src="https://placehold.co/600x400.png"
              alt={t('altCommunityEvent')}
              width={600}
              height={400}
              className="rounded-lg object-cover aspect-video"
              data-ai-hint="startup innovation"
            />
          </CardContent>
        </Card>
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold text-primary"><AnimatedText textKey="whatWeOfferTitle" baseDelay={400} stagger={30} /></h2>
          <p className="text-foreground/90 leading-relaxed">
            {t('whatWeOfferP1')}
          </p>
          <ul className="space-y-3">
            <li className="flex items-start">
              <CalendarDays className="h-6 w-6 text-primary me-3 mt-1 shrink-0 rtl:me-0 rtl:ms-3" />
              <span className="text-foreground/80">{t('whatWeOfferL1')}</span>
            </li>
            <li className="flex items-start">
              <Users className="h-6 w-6 text-primary me-3 mt-1 shrink-0 rtl:me-0 rtl:ms-3" />
              <span className="text-foreground/80">{t('whatWeOfferL2')}</span>
            </li>
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary me-3 mt-1 shrink-0 lucide lucide-qr-code rtl:me-0 rtl:ms-3"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16h.01"/><path d="M16 12h.01"/><path d="M21 12h.01"/></svg>
              <span className="text-foreground/80">{t('whatWeOfferL3')}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="py-12 text-center animate-subtle-slide-in-up" style={{animationDelay: '0.4s'}}>
         <Card className="max-w-2xl mx-auto shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
            <CardHeader>
              <CardTitle className="text-primary"><AnimatedText textKey="joinCommunityTitle" baseDelay={600} stagger={30} /></CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/80 mb-6">
                {t('joinCommunityP1')}
              </p>
              <Button asChild size="lg" className="shadow-md hover:shadow-lg transition-all duration-200 ease-in-out transform hover:scale-105 hover:-translate-y-0.5 active:scale-95">
                <Link href="/auth/register">
                  {t('signUpToday')}
                </Link>
              </Button>
            </CardContent>
         </Card>
      </section>
    </div>
  );
}
