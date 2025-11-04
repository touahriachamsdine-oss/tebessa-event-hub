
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
import { UserRole, type AppUser } from "@/types";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/useTranslation";
import { getUsers } from "@/data/users";

async function loginUser(data: LoginFormData): Promise<{ success: boolean; messageKey: string; role?: UserRole; email?: string; startupAffiliation?: string; startupId?: string }> {
  console.log("Attempting to log in user:", data.email);
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay

  // Temporary Demo Admin accounts
  if (data.email === "incubator-head@admin.com" && data.password === "password") {
     console.log(`Admin user '${data.email}' logging in via demo mode.`);
     return { 
        success: true, 
        messageKey: "loginForm.toast.loginSuccess.description.admin", 
        role: UserRole.ADMIN,
        email: data.email,
        startupAffiliation: undefined, 
        startupId: undefined,
      };
  }
   if (data.email === "ironchamse@gmail.com" && data.password === "testtest") {
     console.log(`Admin user '${data.email}' logging in via demo mode.`);
     return { 
        success: true, 
        messageKey: "loginForm.toast.loginSuccess.description.admin", 
        role: UserRole.ADMIN,
        email: data.email,
        startupAffiliation: undefined, 
        startupId: undefined,
      };
  }

  const allUsers = await getUsers(); 
  const foundUser = allUsers.find(user => user.email === data.email && user.password === data.password);

  if (!foundUser) {
    console.log("Login failed: User not found or password mismatch for", data.email);
    return { success: false, messageKey: "loginForm.toast.invalidCredentials.description" };
  }

  // For non-admin users, check status
  if (foundUser.role !== UserRole.ADMIN && foundUser.status !== 'active') {
    console.log("Login failed: User not active", data.email, foundUser.status);
    if (foundUser.status === 'pending_approval') {
       return { success: false, messageKey: "loginForm.toast.accountPendingApproval.description" };
    }
    return { success: false, messageKey: "loginForm.toast.accountNotActive.description" };
  }

  // For active users (including admin from real data)
  console.log(`User '${data.email}' logging in with role: ${foundUser.role}, affiliation: ${foundUser.startupAffiliation}, startupId: ${foundUser.startupId}`);
  let messageKey = "loginForm.toast.loginSuccess.description.general";
  if (foundUser.role === UserRole.ADMIN) messageKey = "loginForm.toast.loginSuccess.description.admin";
  else if (foundUser.role === UserRole.STUDENT) messageKey = "loginForm.toast.loginSuccess.description.student";
  else if (foundUser.role === UserRole.TEACHER) messageKey = "loginForm.toast.loginSuccess.description.teacher";
  
  return { 
    success: true, 
    messageKey, 
    role: foundUser.role, 
    email: foundUser.email,
    startupAffiliation: foundUser.startupAffiliation,
    startupId: foundUser.startupId,
  };
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();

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
      if (result.success && result.role && result.email) {
        const userToStore: { email: string; role: UserRole; startupAffiliation?: string; startupId?: string } = {
          email: result.email,
          role: result.role,
        };
        if (result.startupAffiliation && result.startupAffiliation.trim() !== "") {
          userToStore.startupAffiliation = result.startupAffiliation;
        }
        if (result.startupId && result.startupId.trim() !== "") {
          userToStore.startupId = result.startupId;
        }
        
        localStorage.setItem('loggedInUser', JSON.stringify(userToStore));
        window.dispatchEvent(new CustomEvent('authChange'));

        let redirectPath = "/events";
        if (result.role === UserRole.ADMIN) redirectPath = "/admin";
        
        toast({
          title: t('loginForm.toast.loginSuccess.title'),
          description: t(result.messageKey),
        });
        
        router.push(redirectPath);
      } else {
         toast({
          title: t('loginForm.toast.loginFailed.title'),
          description: t(result.messageKey),
          variant: "destructive",
        });
        setIsSubmitting(false);
      }
    } catch (error) {
      toast({
        title: t('loginForm.toast.loginFailed.title'),
        description: error instanceof Error ? error.message : t('loginForm.toast.loginFailed.description'),
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <Card className="w-full max-w-md mx-auto shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">{t('loginForm.title')}</CardTitle>
          <CardDescription className="text-foreground/80">
            {t('loginForm.description')}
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
                    <FormLabel>{t('registerForm.label.email')}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder={t('registerForm.placeholder.email')} {...field} />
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
                    <FormLabel>{t('registerForm.label.password')}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={t('registerForm.placeholder.password')}
                          {...field}
                          className="pr-10 rtl:pl-10 rtl:pr-3"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-0 rtl:right-auto"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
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
                <Link href="/auth/forgot-password" className="text-sm text-primary hover:underline">
                  {t('loginForm.forgotPasswordLink')}
                </Link>
              </div>
              <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin rtl:ml-2 rtl:mr-0" />
                    {t('loginForm.button.signingIn')}
                  </>
                ) : (
                  t('loginForm.button.signIn')
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <p className="mt-8 text-center text-sm text-foreground/80">
        {t('auth.dontHaveAccount')}{" "}
        <Link href="/auth/register" className="font-medium text-primary hover:underline">
          {t('auth.signUpLink')}
        </Link>
      </p>
    </div>
  );
}
