
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, QrCode, ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { notFound } from "next/navigation";

// Placeholder event data - in a real app, this would come from a database or API
const events = [
  {
    id: "1",
    title: "Tech Innovators Meetup",
    date: "October 26, 2024",
    time: "6:00 PM - 8:00 PM",
    location: "Innovation Hub, Tebessa University",
    description: "Join us for an evening of networking and inspiring talks from local tech leaders.",
    imageUrl: "https://picsum.photos/seed/event1/400/250",
    imageHint: "technology conference"
  },
  {
    id: "2",
    title: "Startup Pitch Competition",
    date: "November 5, 2024",
    time: "2:00 PM - 5:00 PM",
    location: "Main Auditorium, City Center",
    description: "Witness the next generation of entrepreneurs pitch their groundbreaking ideas.",
    imageUrl: "https://picsum.photos/seed/event2/400/250",
    imageHint: "startup pitch"
  },
  {
    id: "3",
    title: "AI & Future Tech Workshop",
    date: "November 12, 2024",
    time: "9:00 AM - 4:00 PM",
    location: "Faculty of Sciences, Tebessa",
    description: "A full-day hands-on workshop exploring the latest advancements in AI.",
    imageUrl: "https://picsum.photos/seed/event3/400/250",
    imageHint: "AI workshop"
  },
];

async function getEventById(id: string) {
  // Simulate API call
  // await new Promise(resolve => setTimeout(resolve, 500));
  return events.find(event => event.id === id);
}

export default async function EventDetailPage({ params }: { params: { eventId: string } }) {
  const event = await getEventById(params.eventId);

  if (!event) {
    notFound(); // Triggers the not-found.tsx or Next.js default 404 page
  }

  const qrCodeData = `event_id:${event.id}`;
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
                <p className="text-foreground/80">{event.date} &bull; {event.time}</p>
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

// Optional: Generate static paths if you have a fixed number of events and want to pre-render them
// export async function generateStaticParams() {
//   return events.map(event => ({
//     eventId: event.id,
//   }));
// }
