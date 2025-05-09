
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, QrCode, ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { notFound } from "next/navigation";
import type { Event } from "@/types/event"; // Import Event type
import { getEventById as fetchEventById } from "@/data/events"; // Use shared data fetching
import { format } from "date-fns";

// Helper function to format HH:MM time to AM/PM
const formatTimeToAMPM = (timeStr: string | undefined): string => {
  if (!timeStr) return "N/A";
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const formattedHours = h % 12 || 12;
  return `${formattedHours}:${minutes} ${ampm}`;
};

// Helper function to format YYYY-MM-DD date string
const formatDateDisplay = (dateStr: string | undefined): string => {
  if (!dateStr) return "N/A";
  try {
    return format(new Date(dateStr + 'T00:00:00'), "MMMM d, yyyy");
  } catch (error) {
    console.error("Error formatting date:", dateStr, error);
    return dateStr;
  }
};

// This is now an async Server Component by default in App Router
export default async function EventDetailPage({ params }: { params: { eventId: string } }) {
  // Fetch event data using the new shared function
  // Note: getEventById from data/events.ts is synchronous for the demo.
  // In a real app, this would be an async call to a database/API.
  // Forcing it to be async-like for Server Component structure:
  const event: Event | undefined = await (async () => {
    return fetchEventById(params.eventId);
  })();


  if (!event) {
    notFound();
  }

  const qrCodeData = `event_id:${event.id},title:${event.title}`; // Example data
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrCodeData)}`;

  return (
    <div className="space-y-8">
       <Button asChild variant="outline" className="mb-6">
        <Link href="/events">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Events
        </Link>
      </Button>

      <Card className="max-w-3xl mx-auto shadow-2xl">
        <CardHeader className="text-center sm:text-left">
          <CardTitle className="text-3xl md:text-4xl font-bold text-primary">{event.title}</CardTitle>
          <CardDescription className="text-lg text-foreground/80 pt-1">{event.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-lg">
            <div className="flex items-start p-4 bg-muted/50 rounded-lg">
              <CalendarDays className="mr-3 h-6 w-6 text-primary shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-foreground">Date & Time</p>
                <p className="text-foreground/80">{formatDateDisplay(event.date)} &bull; {formatTimeToAMPM(event.time)}</p>
              </div>
            </div>
            <div className="flex items-start p-4 bg-muted/50 rounded-lg">
              <MapPin className="mr-3 h-6 w-6 text-primary shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-foreground">Location</p>
                <p className="text-foreground/80">{event.location}</p>
              </div>
            </div>
          </div>
          
          <Separator className="my-8" />

          <div className="text-center">
            <h3 className="text-2xl font-semibold mb-3 text-foreground/90 flex items-center justify-center">
              <QrCode className="mr-2 h-7 w-7 text-primary" />
              Event QR Code
            </h3>
            <p className="text-base text-muted-foreground mb-6">
              Scan this QR code for event check-in or to get event details.
            </p>
            <div className="flex justify-center items-center p-6 bg-card border border-border rounded-lg shadow-inner">
              <Image 
                src={qrCodeUrl} 
                alt={`QR Code for ${event.title}`} 
                width={250} 
                height={250}
                className="rounded-md border"
                data-ai-hint="event qrcode"
              />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Data: {qrCodeData}</p>
          </div>
        </CardContent>
        <CardFooter className="mt-4">
          {/* Additional actions can be placed here, e.g., "Add to Calendar" */}
        </CardFooter>
      </Card>
    </div>
  );
}

// If using getEvents from data/events.ts which relies on localStorage,
// generateStaticParams might not be suitable if event list is dynamic during build time.
// For a demo with localStorage, we'd typically not use generateStaticParams.
// If events were truly static and fetched from a non-localStorage source:
// export async function generateStaticParams() {
//   const events = await (async () => getPublicEvents())(); // Assuming getPublicEvents fetches static list
//   return events.map(event => ({
//     eventId: event.id,
//   }));
// }

