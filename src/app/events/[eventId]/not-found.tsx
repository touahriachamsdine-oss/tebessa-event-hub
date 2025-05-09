
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function EventNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Card className="w-full max-w-md text-center shadow-xl">
        <CardHeader>
          <div className="mx-auto bg-destructive/10 p-3 rounded-full w-fit">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold text-destructive">Event Not Found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/80 mb-6">
            Sorry, we couldn&apos;t find the event you&apos;re looking for. It might have been moved, deleted, or the link might be incorrect.
          </p>
          <Button asChild className="w-full">
            <Link href="/events">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back to Events
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
