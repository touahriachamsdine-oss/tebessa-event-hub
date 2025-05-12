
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
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/schemas/auth";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/useTranslation";

async function requestPasswordReset(data: ForgotPasswordFormData) {
  console.log("Requesting password reset for:", data.email);
  await new Promise(resolve => setTimeout(resolve, 1500));
  return { success: true, message: "If an account exists for this email, a password reset link has been sent." };
}

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: ForgotPasswordFormData) {
    setIsSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast({
        title: t('forgotPassword.toast.requestSuccess.title'),
        description: t('forgotPassword.toast.requestSuccess.description'),
      });
      form.reset();
    } catch (error) {
       toast({
        title: t('forgotPassword.toast.requestFailed.title'),
        description: error instanceof Error ? error.message : t('forgotPassword.toast.requestFailed.description'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <Card className="w-full max-w-md mx-auto shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">{t('forgotPassword.title')}</CardTitle>
          <CardDescription className="text-foreground/80">
            {t('forgotPassword.description')}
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
              <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin rtl:ml-2 rtl:mr-0" />
                    {t('forgotPassword.button.sending')}
                  </>
                ) : (
                  t('forgotPassword.button.sendResetLink')
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
       <p className="mt-8 text-center text-sm text-foreground/80">
        {t('auth.rememberPassword')}{" "}
        <Link href="/auth/login" className="font-medium text-primary hover:underline">
          {t('auth.signInLink')}
        </Link>
      </p>
    </div>
  );
}
