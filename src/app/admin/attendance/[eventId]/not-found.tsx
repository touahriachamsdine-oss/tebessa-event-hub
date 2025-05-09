
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export default function EventAttendanceNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Card className="w-full max-w-md text-center shadow-xl">
        <CardHeader>
          <div className="mx-auto bg-destructive/10 p-3 rounded-full w-fit">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold text-destructive">Event Attendance Not Found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/80 mb-6">
            Sorry, we couldn&apos;t find the attendance records for the specified event. The event might not exist or has no attendance data.
          </p>
          <Button asChild className="w-full">
            <Link href="/admin/attendance">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back to Event List
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
