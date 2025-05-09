import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, PlusCircle } from "lucide-react";

// Placeholder event data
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

export default function EventsPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-primary">Upcoming Events</h1>
          <p className="mt-2 text-lg text-foreground/80">
            Discover exciting events happening in Tebessa.
          </p>
        </div>
        <Button asChild className="shadow-md hover:shadow-lg transition-shadow">
          <Link href="/events/create">
            <PlusCircle className="mr-2 h-5 w-5" /> Create Event
          </Link>
        </Button>
      </div>

      {events.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <CalendarDays className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-foreground/90">No Upcoming Events</h3>
            <p className="text-muted-foreground mt-2">
              Check back soon or create a new event!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <Card key={event.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="relative w-full h-48">
                <Image
                  src={event.imageUrl}
                  alt={event.title}
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint={event.imageHint}
                />
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-primary">{event.title}</CardTitle>
                <CardDescription className="text-sm text-foreground/70 line-clamp-3">{event.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-2 text-sm">
                <div className="flex items-center text-muted-foreground">
                  <CalendarDays className="h-4 w-4 mr-2 shrink-0" />
                  <span>{event.date} &bull; {event.time}</span>
                </div>
                <div className="flex items-center text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-2 shrink-0" />
                  <span>{event.location}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href={`/events/${event.id}`}>View Details</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
