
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
import { useAuth, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";


export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormData) {
    setIsSubmitting(true);
    if (!auth || !firestore) {
        toast({ title: "Error", description: "Firebase not initialized.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // Fetch user profile from Firestore
      const userDocRef = doc(firestore, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        // This case can happen if auth user exists but firestore doc doesn't
        // Could log them out or create a profile, here we throw an error
        await auth.signOut();
        throw new Error("User profile not found in database.");
      }
      
      const userData = userDocSnap.data() as AppUser;

      if (userData.status !== 'active') {
         let messageKey = "loginForm.toast.accountNotActive.description";
         if (userData.status === 'pending_approval') {
            messageKey = "loginForm.toast.accountPendingApproval.description";
         }
         await auth.signOut();
         toast({ title: t('loginForm.toast.loginFailed.title'), description: t(messageKey), variant: "destructive" });
         setIsSubmitting(false);
         return;
      }
      
      const userToStore = {
        uid: user.uid,
        email: user.email,
        role: userData.role,
        startupAffiliation: userData.startupAffiliation,
        startupId: userData.startupId,
      };

      localStorage.setItem('loggedInUser', JSON.stringify(userToStore));
      window.dispatchEvent(new CustomEvent('authChange'));

      let redirectPath = "/events";
      if (userData.role === UserRole.ADMIN) {
        redirectPath = "/admin";
      }
      
      toast({
        title: t('loginForm.toast.loginSuccess.title'),
        description: `Welcome back, ${userData.name}!`,
      });
      
      router.push(redirectPath);

    } catch (error: any) {
      let messageKey = "loginForm.toast.loginFailed.description";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          messageKey = "loginForm.toast.invalidCredentials.description";
      } else if (error.message.includes("User profile not found")) {
          messageKey = "loginForm.toast.loginFailed.description"; // Or a more specific message
      }
      toast({
        title: t('loginForm.toast.loginFailed.title'),
        description: t(messageKey),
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
