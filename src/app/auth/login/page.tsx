
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { loginSchema, type LoginFormData } from "@/schemas/auth";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { UserRole } from "@/types"; // Import UserRole
import { useRouter } from "next/navigation"; // Import useRouter

// Placeholder for server action
async function loginUser(data: LoginFormData): Promise<{ success: boolean; message: string; role?: UserRole }> {
  console.log("Logging in user:", data);
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (data.email === "ironchamse@gmail.com" && data.password === "testtest") {
    console.log("Admin 'chams' logging in:", data.email);
    return { success: true, message: "Admin login successful! Redirecting...", role: UserRole.ADMIN };
  }
  
  // Simulate success for other users
  // For a real app, you'd have actual user validation here
  if (data.email === "student@example.com" && data.password === "Password123!") {
    return { success: true, message: "Login successful! Redirecting...", role: UserRole.STUDENT };
  }
  if (data.email === "teacher@example.com" && data.password === "Password123!") {
    return { success: true, message: "Login successful! Redirecting...", role: UserRole.TEACHER };
  }
  
  // Default generic success for demo purposes if not admin and not explicitly other roles
  return { success: true, message: "Login successful! Redirecting...", role: UserRole.STUDENT }; // Default to student for other demo logins
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter(); // Initialize useRouter

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormData) {
    setIsSubmitting(true);
    try {
      const result = await loginUser(values);
      if (result.success) {
        let toastMessage = "Redirecting...";
        let toastTitle = "Login Successful!";
        let redirectPath = "/events"; // Default redirect path

        if (result.role === UserRole.ADMIN) {
          toastMessage = "Admin successfully logged in! Redirecting to Admin Panel...";
          toastTitle = "Admin Login Successful!";
          redirectPath = "/admin";
        } else if (result.role === UserRole.STUDENT) {
          toastMessage = "Student successfully logged in! Redirecting to events...";
          redirectPath = "/events";
        } else if (result.role === UserRole.TEACHER) {
          toastMessage = "Teacher successfully logged in! Redirecting to events...";
          redirectPath = "/events";
        }
        
        toast({
          title: toastTitle,
          description: toastMessage,
        });
        
        router.push(redirectPath); 
        form.reset();
      } else {
         toast({
          title: "Login Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Card className="w-full max-w-md mx-auto shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Welcome Back!</CardTitle>
          <CardDescription className="text-foreground/80">
            Sign in to continue to Tebessa Event Hub.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="example@domain.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter your password" 
                          {...field} 
                          className="pr-10"
                        />
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-center justify-between">
                {/* <div className="flex items-center space-x-2">
                  <Checkbox id="remember-me" />
                  <Label htmlFor="remember-me" className="text-sm">Remember me</Label>
                </div> */}
                <Link href="/auth/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>
          {/* Placeholder for Social Logins */}
          {/* <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="outline">Google</Button>
              <Button variant="outline">Phone</Button>
            </div>
          </div> */}
        </CardContent>
      </Card>
      <p className="mt-8 text-center text-sm text-foreground/80">
        Don&apos;t have an account?{" "}
        <Link href="/auth/register" className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

