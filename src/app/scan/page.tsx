
"use client";

import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { QrCode, VideoOff, LogIn } from 'lucide-react';
import Link from 'next/link';
import type { AppUser, AttendanceStatus } from '@/types';
import { getEventById } from '@/data/events';
import { addAttendanceEntry, getLatestUserAttendanceForEvent } from '@/data/attendance';
import { useTranslation } from '@/hooks/useTranslation';

interface LoggedInUser {
  email: string;
  role: AppUser['role'];
}

export default function ScanQrPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<LoggedInUser | null>(null);

  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('loggedInUser');
      if (userStr) {
        setCurrentUser(JSON.parse(userStr));
      }
    } catch (e) {
      console.error("Failed to parse loggedInUser from localStorage", e);
      setCurrentUser(null);
    }
  }, []);

  const startScan = () => {
    if (!currentUser) {
      toast({
        title: t('scanQr.loginRequired.title'),
        description: t('scanQr.loginRequired.description'),
        variant: 'destructive',
      });
      return;
    }
    setScannedData(null);
    setError(null);
    setIsScanning(true);
  };

  const processAttendance = (userId: string, eventId: string) => {
    const event = getEventById(eventId);
    if (!event) {
      const eventNotFoundMsg = t('scanQr.error.eventNotFound.description', { eventId });
      setError(eventNotFoundMsg);
      toast({
        title: t('scanQr.error.eventNotFound.title'),
        description: eventNotFoundMsg,
        variant: 'destructive',
      });
      setIsScanning(false);
      return;
    }

    const latestRecord = getLatestUserAttendanceForEvent(userId, eventId);
    const newStatus: AttendanceStatus =
      !latestRecord || latestRecord.status === 'checked_out' ? 'checked_in' : 'checked_out';

    try {
      addAttendanceEntry(userId, eventId, newStatus);
      const statusMsg = newStatus === 'checked_in' ? t('scanQr.success.checkedIn') : t('scanQr.success.checkedOut');
      toast({
        title: t('scanQr.success.attendanceLogged.title'),
        description: `${statusMsg} "${event.title}".`,
      });
    } catch (e) {
      console.error("Error logging attendance:", e);
      setError(t('scanQr.error.attendanceFailed.description'));
      toast({
        title: t('scanQr.error.attendanceFailed.title'),
        description: t('scanQr.error.attendanceFailed.description'),
        variant: 'destructive',
      });
    }
    setIsScanning(false);
  };

  useEffect(() => {
    if (!currentUser) return; 

    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError(t('scanQr.cameraError.mediaApiUnavailable'));
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: t('scanQr.cameraError.unsupportedBrowser.title'),
          description: t('scanQr.cameraError.unsupportedBrowser.description'),
        });
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
             if (videoRef.current) videoRef.current.play();
          }
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setHasCameraPermission(false);
        let toastTitle = t('scanQr.cameraError.generic.title');
        let toastDescription = t('scanQr.cameraError.generic.description');
        if (err instanceof Error) {
          if (err.name === "NotAllowedError") {
            toastTitle = t('scanQr.cameraError.permissionDenied.title');
            toastDescription = t('scanQr.cameraError.permissionDenied.description');
          } else if (err.name === "NotFoundError") {
            toastTitle = t('scanQr.cameraError.notFound.title');
            toastDescription = t('scanQr.cameraError.notFound.description');
          } else {
            toastDescription = `${t('scanQr.cameraError.generic.description')}: ${err.message}`;
          }
        }
        setError(toastDescription);
        toast({
          variant: 'destructive',
          title: toastTitle,
          description: toastDescription,
        });
      }
    };

    getCameraPermission();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, [toast, currentUser, t]);

  useEffect(() => {
    if (!isScanning || !hasCameraPermission || !videoRef.current || !canvasRef.current || !currentUser) {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const scanLoop = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        
        if (canvas.width > 0 && canvas.height > 0) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            try {
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height, {
                    inversionAttempts: "dontInvert",
                });

                if (code && code.data) {
                    setScannedData(code.data);
                    setIsScanning(false); 

                    if (code.data.startsWith("event_id:")) {
                      const eventId = code.data.substring("event_id:".length);
                      processAttendance(currentUser.email, eventId);
                    } else {
                      setError(t('scanQr.error.invalidQr.description'));
                      toast({
                        title: t('scanQr.error.invalidQr.title'),
                        description: t('scanQr.error.invalidQr.description'),
                        variant: 'destructive',
                      });
                    }
                }
            } catch (e) {
                console.error("Error processing image data for QR scan:", e);
            }
        }
      }
      if (isScanning && hasCameraPermission) {
        animationFrameId.current = requestAnimationFrame(scanLoop);
      }
    };

    if (isScanning) {
        animationFrameId.current = requestAnimationFrame(scanLoop);
    } else if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
    }
    
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isScanning, hasCameraPermission, currentUser, processAttendance, t]);


  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Card className="w-full max-w-md text-center shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">{t('scanQr.loginRequired.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/80 mb-6">
              {t('scanQr.loginRequired.description')}
            </p>
            <Button asChild className="w-full">
              <Link href="/auth/login">
                <LogIn className="mr-2 h-4 w-4" /> {t('scanQr.loginRequired.button')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary flex items-center justify-center">
            <QrCode className="mr-2 h-8 w-8" /> {t('scanQr.title')}
          </CardTitle>
          <CardDescription className="text-foreground/80">
            {t('scanQr.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-4">
          <div className="w-full aspect-video bg-muted rounded-md overflow-hidden relative">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
            {hasCameraPermission === false && (
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-primary-foreground p-4">
                  <VideoOff className="h-16 w-16 mb-4" />
                  <p className="text-lg font-semibold">{t('scanQr.video.permissionRequired')}</p>
                  <p className="text-sm text-center">{error || t('scanQr.video.enablePermission')}</p>
              </div>
            )}
             {hasCameraPermission === undefined && currentUser && ( 
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted">
                  <p className="text-foreground/80">{t('scanQr.video.initializing')}</p>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {hasCameraPermission && (
            <Button onClick={startScan} disabled={isScanning || !hasCameraPermission} className="w-full md:w-auto">
              {isScanning ? t('scanQr.button.scanning') : t('scanQr.button.startScan')}
            </Button>
          )}

          {scannedData && !isScanning && ( 
            <Alert variant="default" className="w-full">
              <QrCode className="h-4 w-4" />
              <AlertTitle>{t('scanQr.scanResult.title')}</AlertTitle>
              <AlertDescription className="break-all">
                {t('scanQr.scanResult.rawData')}: <strong>{scannedData}</strong>
              </AlertDescription>
            </Alert>
          )}
          {error && (
             <Alert variant="destructive" className="w-full">
              <AlertTitle>{t('scanQr.error.invalidQr.title')}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

