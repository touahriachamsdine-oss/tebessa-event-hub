
"use client" // Required for chart components

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BarChart3, ArrowLeft, Users, Calendar, TrendingUp, Activity, UserCheck, PieChart as PieChartIcon, FileText } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Pie, Cell, LineChart, Line, PieChart } from "recharts";

const sampleMonthlyData = [
  { month: "Jan", users: 65, events: 5, attendance: 350 },
  { month: "Feb", users: 59, events: 4, attendance: 320 },
  { month: "Mar", users: 80, events: 7, attendance: 450 },
  { month: "Apr", users: 81, events: 6, attendance: 400 },
  { month: "May", users: 56, events: 5, attendance: 300 },
  { month: "Jun", users: 55, events: 8, attendance: 420 },
  { month: "Jul", users: 40, events: 3, attendance: 250 },
];

const sampleEventCategories = [
    { name: 'Workshops', value: 400 },
    { name: 'Meetups', value: 300 },
    { name: 'Competitions', value: 300 },
    { name: 'Seminars', value: 200 },
];
const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];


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
                View participation metrics, attendance trends, and generate reports. (Data is illustrative)
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                <CardTitle className="text-sm font-medium">Active Events</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">12</div>
                <p className="text-xs text-muted-foreground">+2 from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Attendance Rate</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">78%</div>
                <p className="text-xs text-muted-foreground">Average across all events</p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Peak Activity Day</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">Wednesday</div>
                <p className="text-xs text-muted-foreground">Most event registrations</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>User Growth & Event Creation (Monthly)</CardTitle>
                <CardDescription>Placeholder data demonstrating monthly trends.</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sampleMonthlyData}>
                    <XAxis dataKey="month" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis yAxisId="left" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                     <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--secondary))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip
                      contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          borderColor: 'hsl(var(--border))',
                          color: 'hsl(var(--foreground))' 
                      }}
                      cursor={{ fill: 'hsl(var(--muted))' }}
                     />
                    <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }} />
                    <Bar yAxisId="left" dataKey="users" fill="hsl(var(--primary))" name="New Users" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="left" dataKey="events" fill="hsl(var(--secondary))" name="Events Created" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
              <CardFooter>
                  <p className="text-xs text-muted-foreground">Note: Charts display placeholder data.</p>
              </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Event Categories</CardTitle>
                    <CardDescription>Popularity distribution.</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={sampleEventCategories}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="hsl(var(--primary))"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {sampleEventCategories.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ 
                                    backgroundColor: 'hsl(var(--background))', 
                                    borderColor: 'hsl(var(--border))',
                                    color: 'hsl(var(--foreground))' 
                                }}
                            />
                            <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }}/>
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
                 <CardFooter>
                    <p className="text-xs text-muted-foreground">Based on past event attendance.</p>
                </CardFooter>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Monthly Attendance Trend</CardTitle>
              <CardDescription>Total attendance across all events per month.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sampleMonthlyData}>
                  <XAxis dataKey="month" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }} />
                  <Line type="monotone" dataKey="attendance" stroke="hsl(var(--chart-5))" strokeWidth={2} name="Total Attendance" dot={{ r: 4, fill: 'hsl(var(--chart-5))' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
            <CardFooter>
                <p className="text-xs text-muted-foreground">Note: Illustrative data for trends.</p>
            </CardFooter>
          </Card>

          <Card className="mt-8 shadow-lg">
            <CardHeader className="items-center">
                <FileText className="h-12 w-12 text-primary" />
                <CardTitle className="text-xl font-semibold text-primary">Custom Reports</CardTitle>
                <CardDescription className="text-center">Feature Coming Soon!</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-muted-foreground max-w-md mx-auto">
                    Soon, you&apos;ll be able to generate detailed, customizable reports with various filters and export options to gain deeper insights into your event data.
                </p>
            </CardContent>
            <CardFooter className="justify-center">
                <Button variant="outline" disabled>Explore (Coming Soon)</Button>
            </CardFooter>
        </Card>

        </CardContent>
      </Card>
    </div>
  );
}
