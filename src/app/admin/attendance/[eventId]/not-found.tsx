
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function EventAttendanceNotFound() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <Card className="w-full max-w-md text-center shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="mx-auto bg-destructive/10 p-3 rounded-full w-fit">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold text-destructive">{t('notFound.eventAttendance.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/80 mb-6">
            {t('notFound.eventAttendance.description')}
          </p>
          <Button asChild className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
            <Link href="/admin/attendance">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('notFound.eventAttendance.goBack')}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
