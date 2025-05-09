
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
        title: 'Login Required',
        description: 'You must be logged in to scan QR codes for attendance.',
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
      setError(`Event with ID ${eventId} not found.`);
      toast({
        title: 'Scan Error',
        description: `Event with ID ${eventId} not found.`,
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
      toast({
        title: `Attendance Logged!`,
        description: `Successfully ${newStatus === 'checked_in' ? 'checked in to' : 'checked out from'} "${event.title}".`,
      });
    } catch (e) {
      console.error("Error logging attendance:", e);
      setError("Failed to log attendance. Please try again.");
      toast({
        title: 'Attendance Error',
        description: 'Could not log attendance. Please try again.',
        variant: 'destructive',
      });
    }
    setIsScanning(false);
  };

  useEffect(() => {
    if (!currentUser) return; // Don't initialize camera if not logged in

    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Media Devices API not available in this browser.");
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Unsupported Browser',
          description: 'QR code scanning is not supported by your browser.',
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
             // Do not auto-start scan, wait for button press
          }
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setHasCameraPermission(false);
        let title = 'Camera Access Denied';
        let description = 'Please enable camera permissions in your browser settings to use the scanner.';
        if (err instanceof Error) {
          if (err.name === "NotAllowedError") {
            // Specific error for permission denied
          } else if (err.name === "NotFoundError") {
            title = 'No Camera Found';
            description = 'No camera was found on your device. Please connect a camera and try again.';
          } else {
            title = 'Camera Error';
            description = `Could not access the camera: ${err.message}`;
          }
        }
        setError(description);
        toast({
          variant: 'destructive',
          title: title,
          description: description,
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
  }, [toast, currentUser]);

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
                    setIsScanning(false); // Stop scanning loop

                    if (code.data.startsWith("event_id:")) {
                      const eventId = code.data.substring("event_id:".length);
                      processAttendance(currentUser.email, eventId);
                    } else {
                      setError("Invalid QR code format. Expected 'event_id:...'");
                      toast({
                        title: 'Invalid QR Code',
                        description: "This QR code is not a valid event attendance code.",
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
  }, [isScanning, hasCameraPermission, toast, currentUser, processAttendance]);


  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Card className="w-full max-w-md text-center shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">Login Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/80 mb-6">
              Please log in to use the QR code scanner for event attendance.
            </p>
            <Button asChild className="w-full">
              <Link href="/auth/login">
                <LogIn className="mr-2 h-4 w-4" /> Login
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
            <QrCode className="mr-2 h-8 w-8" /> QR Code Scanner
          </CardTitle>
          <CardDescription className="text-foreground/80">
            Point your camera at an event QR code to log your attendance.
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
                  <p className="text-lg font-semibold">Camera Access Required</p>
                  <p className="text-sm text-center">{error || "Please enable camera permissions."}</p>
              </div>
            )}
             {hasCameraPermission === undefined && currentUser && ( // Show only if user is logged in but camera still initializing
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted">
                  <p className="text-foreground/80">Initializing camera...</p>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {hasCameraPermission && (
            <Button onClick={startScan} disabled={isScanning || !hasCameraPermission} className="w-full md:w-auto">
              {isScanning ? "Scanning..." : "Start Scan"}
            </Button>
          )}

          {scannedData && !isScanning && ( // Show last scanned data only if not currently scanning
            <Alert variant="default" className="w-full">
              <QrCode className="h-4 w-4" />
              <AlertTitle>Last Scan Attempt</AlertTitle>
              <AlertDescription className="break-all">
                Raw Scanned Data: <strong>{scannedData}</strong>
              </AlertDescription>
            </Alert>
          )}
          {error && (
             <Alert variant="destructive" className="w-full">
              <AlertTitle>Scan Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
