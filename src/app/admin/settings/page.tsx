
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Settings, ArrowLeft } from "lucide-react";

export default function SystemSettingsPage() {
  return (
    <div className="space-y-6">
      <Button asChild variant="outline" className="mb-4">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Admin Panel
        </Link>
      </Button>
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Settings className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">System Settings</CardTitle>
              <CardDescription className="text-foreground/80">
                Configure application settings and parameters. (Functionality to be implemented)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center border-2 border-dashed border-muted-foreground/30 rounded-lg p-8">
            <Settings className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-foreground/90">System Configuration Coming Soon</h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              This section will provide options to configure global application settings, integrations, and more.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
