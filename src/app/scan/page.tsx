"use client";

import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { QrCode, VideoOff } from 'lucide-react';

export default function ScanQrPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const { toast } = useToast();

  const startScan = () => {
    setScannedData(null);
    setError(null);
    setIsScanning(true);
  };

  useEffect(() => {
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
             startScan(); // Automatically start scanning once video is ready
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
  }, [toast]);

  useEffect(() => {
    if (!isScanning || !hasCameraPermission || !videoRef.current || !canvasRef.current) {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const scan = () => {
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
                    setIsScanning(false); // Stop scanning after a successful scan
                    toast({
                        title: 'QR Code Scanned!',
                        description: `Data: ${code.data}`,
                    });
                }
            } catch (e) {
                console.error("Error processing image data for QR scan:", e);
                // This can happen if the canvas is too small or data is not ready
            }
        }
      }
      if (isScanning && hasCameraPermission) { // Continue scanning only if isScanning is true
        animationFrameId.current = requestAnimationFrame(scan);
      }
    };

    if (isScanning) {
        animationFrameId.current = requestAnimationFrame(scan);
    } else if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
    }
    

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isScanning, hasCameraPermission, toast]);

  return (
    <div className="flex flex-col items-center space-y-6">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary flex items-center justify-center">
            <QrCode className="mr-2 h-8 w-8" /> QR Code Scanner
          </CardTitle>
          <CardDescription className="text-foreground/80">
            Point your camera at a QR code to scan it.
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
             {hasCameraPermission === undefined && (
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

          {scannedData && (
            <Alert variant="default" className="w-full">
              <QrCode className="h-4 w-4" />
              <AlertTitle>Scan Successful!</AlertTitle>
              <AlertDescription className="break-all">
                Scanned Data: <strong>{scannedData}</strong>
              </AlertDescription>
            </Alert>
          )}
          {error && hasCameraPermission === true && ( // Show error only if permission was granted but something else failed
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
