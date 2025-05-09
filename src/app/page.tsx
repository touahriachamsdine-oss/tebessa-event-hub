import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="text-center py-12 md:py-20">
        <Card className="max-w-3xl mx-auto shadow-xl">
          <CardHeader>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary">
              Welcome to Tebessa Event Hub
            </h1>
          </CardHeader>
          <CardContent>
            <p className="mt-4 text-lg md:text-xl text-foreground/80">
              Discover, create, and manage events seamlessly. Your central platform for all activities in Tebessa.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Button asChild size="lg" className="shadow-md hover:shadow-lg transition-shadow">
                <Link href="/auth/register">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="shadow-md hover:shadow-lg transition-shadow">
                <Link href="/events">
                  Explore Events <CalendarDays className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid md:grid-cols-2 gap-8 items-center">
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <Image
              src="https://picsum.photos/seed/tebessa-event/600/400"
              alt="Community Event"
              width={600}
              height={400}
              className="rounded-lg object-cover aspect-video"
              data-ai-hint="community event"
            />
          </CardContent>
        </Card>
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold text-primary">What We Offer</h2>
          <p className="text-foreground/90 leading-relaxed">
            Tebessa Event Hub provides a comprehensive suite of tools for event organizers and attendees. From discovering local happenings to managing large-scale conferences, we've got you covered.
          </p>
          <ul className="space-y-3">
            <li className="flex items-start">
              <CalendarDays className="h-6 w-6 text-primary mr-3 mt-1 shrink-0" />
              <span className="text-foreground/80">Easy event creation and management with intuitive tools.</span>
            </li>
            <li className="flex items-start">
              <Users className="h-6 w-6 text-primary mr-3 mt-1 shrink-0" />
              <span className="text-foreground/80">User roles for tailored experiences: Admins, Organizers, Students, and Teachers.</span>
            </li>
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary mr-3 mt-1 shrink-0 lucide lucide-qr-code"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16h.01"/><path d="M16 12h.01"/><path d="M21 12h.01"/></svg>
              <span className="text-foreground/80">Efficient QR code attendance tracking for seamless check-ins.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="py-12 text-center">
         <Card className="max-w-2xl mx-auto shadow-xl">
            <CardHeader>
              <CardTitle className="text-primary">Join Our Growing Community!</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/80 mb-6">
                Whether you're looking to host an event or find new experiences, Tebessa Event Hub is the place to be.
              </p>
              <Button asChild size="lg" className="shadow-md hover:shadow-lg transition-shadow">
                <Link href="/auth/register">
                  Sign Up Today
                </Link>
              </Button>
            </CardContent>
         </Card>
      </section>
    </div>
  );
}
