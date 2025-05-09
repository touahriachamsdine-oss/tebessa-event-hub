
"use client" // Required for chart components

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BarChart3, ArrowLeft, Users, Calendar, TrendingUp } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";

const sampleMonthlyData = [
  { month: "Jan", users: 65, events: 5 },
  { month: "Feb", users: 59, events: 4 },
  { month: "Mar", users: 80, events: 7 },
  { month: "Apr", users: 81, events: 6 },
  { month: "May", users: 56, events: 5 },
  { month: "Jun", users: 55, events: 8 },
  { month: "Jul", users: 40, events: 3 },
];


export default function AnalyticsHubPage() {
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
            <BarChart3 className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">Analytics Hub</CardTitle>
              <CardDescription className="text-foreground/80">
                View participation metrics, attendance trends, and generate reports. (Functionality and data are placeholders)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">1,234</div>
                <p className="text-xs text-muted-foreground">+10% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Events This Month</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">12</div>
                <p className="text-xs text-muted-foreground">+2 since last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">78%</div>
                <p className="text-xs text-muted-foreground">Average across all events</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>User Growth & Event Creation (Monthly)</CardTitle>
              <CardDescription>Placeholder data demonstrating monthly trends.</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sampleMonthlyData}>
                  <XAxis dataKey="month" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip
                    contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))', 
                        borderColor: 'hsl(var(--border))',
                        color: 'hsl(var(--foreground))' 
                    }}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                   />
                  <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }} />
                  <Bar dataKey="users" fill="hsl(var(--primary))" name="New Users" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="events" fill="hsl(var(--secondary))" name="Events Created" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
             <CardFooter>
                <p className="text-xs text-muted-foreground">Note: Charts display placeholder data.</p>
            </CardFooter>
          </Card>

          <div className="flex flex-col items-center justify-center min-h-[200px] text-center border-2 border-dashed border-muted-foreground/30 rounded-lg p-8 mt-8">
            <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-foreground/90">More Analytics Coming Soon</h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              Detailed reports and custom analytics will be available here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
