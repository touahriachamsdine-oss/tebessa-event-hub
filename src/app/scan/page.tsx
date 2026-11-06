
"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { QrCode, VideoOff, LogIn, Loader2, CheckCircle, XCircle, Camera } from 'lucide-react';
import Link from 'next/link';
import type { AppUser, AttendanceStatus } from '@/types';
import { getEventById } from '@/data/events';
import { addAttendanceEntry, getLatestUserAttendanceForEvent } from '@/data/attendance';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';

interface LoggedInUser {
  email: string;
  role: AppUser['role'];
}

export default function ScanQrPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [processedEventInfo, setProcessedEventInfo] = useState<{eventName: string, status: AttendanceStatus} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<LoggedInUser | null>(null);
  const [isInitializingCamera, setIsInitializingCamera] = useState(true);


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

  useEffect(() => {
    if (canvasRef.current) {
      ctxRef.current = canvasRef.current.getContext('2d', { willReadFrequently: true });
    }
  }, []);


  const processAttendance = useCallback(async (userId: string, eventId: string) => {
    setIsProcessing(true);
    setError(null);
    setProcessedEventInfo(null);

    const event = await getEventById(eventId);
    if (!event) {
      const eventNotFoundMsg = t('scanQr.error.eventNotFound.description', { eventId });
      setError(eventNotFoundMsg);
      toast({
        title: t('scanQr.error.eventNotFound.title'),
        description: eventNotFoundMsg,
        variant: 'destructive',
      });
      setIsScanning(false);
      setIsProcessing(false);
      return;
    }

    const latestRecord = await getLatestUserAttendanceForEvent(userId, eventId);
    const newStatus: AttendanceStatus =
      !latestRecord || latestRecord.status === 'checked_out' ? 'checked_in' : 'checked_out';

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 700)); 
      await addAttendanceEntry(userId, eventId, newStatus);
      const statusMsg = newStatus === 'checked_in' ? t('scanQr.success.checkedIn') : t('scanQr.success.checkedOut');
      setProcessedEventInfo({ eventName: event.title, status: newStatus });
      toast({
        title: t('scanQr.success.attendanceLogged.title'),
        description: `${statusMsg} "${event.title}".`,
        variant: newStatus === 'checked_in' ? 'default' : 'default', 
        className: newStatus === 'checked_in' ? 'bg-green-500 text-white dark:bg-green-700' : 'bg-orange-500 text-white dark:bg-orange-700',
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
    // setIsScanning(false); // processAttendance should not directly control isScanning fully, only if erroring out early.
    setIsProcessing(false);
  }, [t, toast]); 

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
    setProcessedEventInfo(null);
    setIsScanning(true);
  };

  useEffect(() => {
    if (!currentUser) {
      setIsInitializingCamera(false);
      return;
    }
    setIsInitializingCamera(true);

    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError(t('scanQr.cameraError.mediaApiUnavailable'));
        setHasCameraPermission(false);
        setIsInitializingCamera(false);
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
             if (videoRef.current) videoRef.current.play().catch(playError => {
                console.error("Error playing video:", playError);
                setError(t('scanQr.cameraError.generic.description') + `: ${playError.message}`);
             });
          }
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setHasCameraPermission(false);
        let toastTitle = t('scanQr.cameraError.generic.title');
        let toastDescription = t('scanQr.cameraError.generic.description');
        if (err instanceof Error) {
          if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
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
      } finally {
        setIsInitializingCamera(false);
      }
    };

    getCameraPermission();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, [toast, currentUser, t]);

  useEffect(() => {
    if (!isScanning || !hasCameraPermission || !videoRef.current || !canvasRef.current || !ctxRef.current || !currentUser || isProcessing) {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;

    const scanLoop = () => {
      if (!isScanning || !videoRef.current || !canvasRef.current || !ctxRef.current || video.readyState !== video.HAVE_ENOUGH_DATA || isProcessing) {
        if (isScanning && hasCameraPermission && !isProcessing) {
          animationFrameId.current = requestAnimationFrame(scanLoop);
        } else if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
            animationFrameId.current = null;
        }
        return;
      }
      
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        // Video dimensions not ready, try again next frame
        if (isScanning && hasCameraPermission && !isProcessing) {
            animationFrameId.current = requestAnimationFrame(scanLoop);
        }
        return;
      }

      const MAX_SCAN_DIMENSION = 640; 
      let scanCanvasWidth = video.videoWidth;
      let scanCanvasHeight = video.videoHeight;

      if (video.videoWidth > MAX_SCAN_DIMENSION || video.videoHeight > MAX_SCAN_DIMENSION) {
        if (video.videoWidth > video.videoHeight) {
          scanCanvasHeight = Math.round(MAX_SCAN_DIMENSION * (video.videoHeight / video.videoWidth));
          scanCanvasWidth = MAX_SCAN_DIMENSION;
        } else {
          scanCanvasWidth = Math.round(MAX_SCAN_DIMENSION * (video.videoWidth / video.videoHeight));
          scanCanvasHeight = MAX_SCAN_DIMENSION;
        }
      }
      
      canvas.width = scanCanvasWidth;
      canvas.height = scanCanvasHeight;

      if (canvas.width > 0 && canvas.height > 0) {
        ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight, 0, 0, scanCanvasWidth, scanCanvasHeight);
        try {
          const imageData = ctx.getImageData(0, 0, scanCanvasWidth, scanCanvasHeight);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });

          if (code && code.data) {
            setIsScanning(false); 
            setScannedData(code.data);
            if (currentUser && code.data.startsWith("event_id:")) {
              const eventId = code.data.substring("event_id:".length);
              processAttendance(currentUser.email, eventId); 
            } else {
              setError(t('scanQr.error.invalidQr.description'));
              toast({
                title: t('scanQr.error.invalidQr.title'),
                description: t('scanQr.error.invalidQr.description'),
                variant: 'destructive',
              });
              // No need to set setIsProcessing(false) here, as processAttendance wasn't called
            }
            return; // Stop this iteration of scanLoop
          }
        } catch (e) {
          console.error("Error processing image data for QR scan:", e);
          setError(t('scanQr.error.scanProcessError.description'));
          toast({
            title: t('scanQr.error.scanProcessError.title'),
            description: t('scanQr.error.scanProcessError.description'),
            variant: 'destructive',
          });
          setIsScanning(false);
          // No need to set setIsProcessing(false) here, as it's likely false or handled by processAttendance
          return; // Stop this iteration of scanLoop
        }
      }

      if (isScanning && hasCameraPermission && !isProcessing) { 
        animationFrameId.current = requestAnimationFrame(scanLoop);
      } else if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
    };

    animationFrameId.current = requestAnimationFrame(scanLoop);
    
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
    };
  }, [isScanning, hasCameraPermission, currentUser, processAttendance, t, toast, isProcessing]);


  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
        <Card className="w-full max-w-md text-center shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">{t('scanQr.loginRequired.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/80 mb-6">
              {t('scanQr.loginRequired.description')}
            </p>
            <Button asChild className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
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
    <div className="flex flex-col items-center space-y-6 animate-fade-in">
      <Card className="w-full max-w-xl shadow-2xl overflow-hidden animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary flex items-center justify-center">
            <QrCode className="mr-3 h-8 w-8" /> {t('scanQr.title')}
          </CardTitle>
          <CardDescription className="text-foreground/80 px-4">
            {t('scanQr.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6 p-4 md:p-6">
          <div className="w-full max-w-md aspect-square bg-muted rounded-lg overflow-hidden relative border-4 border-primary/20 shadow-inner">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline 
              muted 
              autoPlay={hasCameraPermission} 
            />
            {hasCameraPermission && !isInitializingCamera && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className={cn(
                  "w-[70%] h-[70%] border-4 rounded-lg shadow-xl",
                  isScanning && !error && !isProcessing ? "border-green-500 animate-pulse" : "border-primary/50",
                  error ? "border-destructive" : ""
                  )}>
                </div>
              </div>
            )}
            {isInitializingCamera && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-primary-foreground p-4">
                <Loader2 className="h-12 w-12 animate-spin mb-4 text-primary" />
                <p className="text-lg font-semibold">{t('scanQr.video.initializing')}</p>
              </div>
            )}
            {!isInitializingCamera && hasCameraPermission === false && (
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-primary-foreground p-4 text-center">
                  <VideoOff className="h-16 w-16 mb-4" />
                  <p className="text-lg font-semibold">{t('scanQr.video.permissionRequired')}</p>
                  <p className="text-sm">{error || t('scanQr.video.enablePermission')}</p>
              </div>
            )}
             {isScanning && !scannedData && !error && !isProcessing && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-background bg-foreground/80 px-3 py-1.5 rounded-md text-sm animate-pulse backdrop-blur-sm">
                {t('scanQr.status.scanning')}
              </div>
            )}
            {isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-primary-foreground p-4">
                <Loader2 className="h-12 w-12 animate-spin mb-4 text-primary" />
                <p className="text-lg font-semibold">{t('scanQr.status.processing')}</p>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {hasCameraPermission && (
            <Button 
              onClick={startScan} 
              disabled={isScanning || !hasCameraPermission || isInitializingCamera || isProcessing} 
              className="w-full md:w-auto min-w-[150px] transition-all duration-300 ease-in-out transform hover:scale-105 hover:-translate-y-0.5 active:scale-95"
              size="lg"
            >
              {isScanning ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t('scanQr.button.scanning')}
                </>
                ) : isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t('scanQr.status.processing')}
                </>
                ) : (
                <>
                  <Camera className="mr-2 h-5 w-5" />
                  {t('scanQr.button.startScan')}
                </>
                )}
            </Button>
          )}
           {!hasCameraPermission && !isInitializingCamera && (
             <Alert variant="destructive" className="w-full max-w-md">
               <VideoOff className="h-4 w-4" />
              <AlertTitle>{t('scanQr.cameraError.generic.title')}</AlertTitle>
              <AlertDescription>{error || t('scanQr.video.enablePermission')}</AlertDescription>
            </Alert>
           )}

          {processedEventInfo && !isScanning && !isProcessing && ( 
            <Alert 
              variant={processedEventInfo.status === 'checked_in' ? 'default' : 'default'} 
              className={cn("w-full max-w-md animate-scale-in", 
                processedEventInfo.status === 'checked_in' ? 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700' : 
                'bg-orange-100 border-orange-500 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700'
              )}
            >
              {processedEventInfo.status === 'checked_in' ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              <AlertTitle>
                {processedEventInfo.status === 'checked_in' ? t('scanQr.success.checkedInTitle') : t('scanQr.success.checkedOutTitle')}
              </AlertTitle>
              <AlertDescription className="break-all">
                {processedEventInfo.status === 'checked_in' ? 
                  t('scanQr.success.checkedInDetail', { eventName: processedEventInfo.eventName }) : 
                  t('scanQr.success.checkedOutDetail', { eventName: processedEventInfo.eventName })}
                <br /> {t('scanQr.scanResult.rawData')}: <strong>{scannedData}</strong>
              </AlertDescription>
            </Alert>
          )}
          {error && !isScanning && !isProcessing && ( 
             <Alert variant="destructive" className="w-full max-w-md animate-scale-in">
              <AlertTitle>{t('scanQr.error.generic.title') || "Error"}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className='justify-center'>
            <p className='text-xs text-muted-foreground'>
                {t('scanQr.footerNote')}
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
