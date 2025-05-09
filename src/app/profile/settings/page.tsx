"use client";

import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from 'next/image';
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserCircle } from "lucide-react";

export default function ProfileSettingsPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const savedImage = localStorage.getItem('profilePictureUrl');
    if (savedImage) {
      setPreviewUrl(savedImage);
    }
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      // Basic file validation (optional)
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        event.target.value = ""; // Clear the input
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a JPG, PNG, or GIF image.",
          variant: "destructive",
        });
        event.target.value = ""; // Clear the input
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFile(null);
      // Revert to saved image or null if selection is cleared
      const savedImage = localStorage.getItem('profilePictureUrl');
      setPreviewUrl(savedImage); 
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile && !previewUrl) { 
      toast({
        title: "No Image Selected",
        description: "Please select an image to upload or ensure an existing one is shown.",
        variant: "default", // Changed to default as it's more of a notice
      });
      return;
    }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
    try {
      if (previewUrl) { 
        localStorage.setItem('profilePictureUrl', previewUrl);
         // Dispatch a custom event that the header can listen to for immediate update
        window.dispatchEvent(new CustomEvent('profileUpdated'));
      }
      toast({
        title: "Profile Updated!",
        description: "Your profile picture has been updated. (This is a demo)",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    localStorage.removeItem('profilePictureUrl');
    if (document.getElementById('profilePicture') as HTMLInputElement) {
      (document.getElementById('profilePicture') as HTMLInputElement).value = "";
    }
    window.dispatchEvent(new CustomEvent('profileUpdated')); // Notify header
    toast({
      title: "Profile Picture Removed",
      description: "Your profile picture has been removed.",
    });
  };


  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Profile Settings</CardTitle>
          <CardDescription className="text-foreground/80">
            Manage your account settings and profile picture.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="profilePicture" className="text-lg font-medium block mb-2">Profile Picture</Label>
              <div className="mt-2 flex flex-col items-center space-y-4">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-muted flex items-center justify-center border border-border">
                  {previewUrl ? (
                    <Image src={previewUrl} alt="Profile preview" width={128} height={128} className="object-cover w-full h-full" data-ai-hint="user avatar"/>
                  ) : (
                    <UserCircle className="w-24 h-24 text-muted-foreground" />
                  )}
                </div>
                <Input
                  id="profilePicture"
                  type="file"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                  className="max-w-xs file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
                <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 5MB.</p>
                {previewUrl && (
                  <Button variant="link" type="button" onClick={handleRemoveImage} className="text-destructive hover:text-destructive/80">
                    Remove Image
                  </Button>
                )}
              </div>
            </div>
            {/* Future settings can be added here, e.g., change password, email, etc. */}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
