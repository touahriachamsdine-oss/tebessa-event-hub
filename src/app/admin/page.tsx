
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, BarChart3, Settings, Building, CalendarCog, ListChecks, Calendar, Bell, Percent } from "lucide-react";

const adminSections = [
  {
    title: "User Management",
    description: "Assign roles, approve new users, and manage user accounts.",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Startup Approvals",
    description: "Review and approve startup affiliations.",
    href: "/admin/startups",
    icon: Building,
  },
  {
    title: "Event Management",
    description: "Add, edit, delete, and manage all event details.",
    href: "/admin/events",
    icon: CalendarCog,
  },
  {
    title: "Attendance Records",
    description: "View event attendance logs and participant engagement.",
    href: "/admin/attendance",
    icon: ListChecks,
  },
  {
    title: "Analytics Hub",
    description: "View participation metrics, attendance trends, and generate reports.",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "System Settings",
    description: "Configure application settings and parameters.",
    href: "/admin/settings",
    icon: Settings,
  },
];

const quickStats = [
  { title: "Total Users", value: "120", icon: Users, change: "+5 from last week" },
  { title: "Active Events", value: "45", icon: Calendar, change: "+2 this month" },
  { title: "Pending Approvals", value: "12", icon: Bell, change: "Action needed" },
  { title: "Avg. Attendance", value: "78%", icon: Percent, change: "Steady" },
];

export default function AdminPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-primary">Admin Panel</h1>
        <p className="mt-2 text-lg text-foreground/80">
          Manage Tebessa Event Hub operations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminSections.map((section) => (
          <Card key={section.title} className="shadow-lg hover:shadow-xl transition-shadow flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xl font-medium text-primary">{section.title}</CardTitle>
              <section.icon className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-foreground/70 mb-4">{section.description}</p>
            </CardContent>
            <CardContent> {/* Using CardContent for padding, CardFooter adds padding by default */}
              <Button asChild variant="secondary" className="w-full">
                <Link href={section.href}>Go to {section.title}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
       <Card className="mt-12 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary">Quick Overview</CardTitle>
          <CardDescription>High-level statistics at a glance (Illustrative Data)</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {quickStats.map((stat) => (
            <Card key={stat.title} className="shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
