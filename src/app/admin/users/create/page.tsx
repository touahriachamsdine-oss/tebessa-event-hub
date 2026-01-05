
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { registerSchema, type RegisterFormData } from "@/schemas/auth";
import { UserRole } from "@/types";
import { FACULTY_OPTIONS } from "@/constants";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import type { AppUser } from "@/types";
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminCreateUserPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      familyName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      role: undefined, 
      faculty: "",
      department: "",
      startupAffiliation: "",
    },
  });

  const selectedRole = form.watch("role");

  async function onSubmit(values: RegisterFormData) {
    setIsSubmitting(true);
    if (!auth || !firestore) {
        toast({ title: "Error", description: "Firebase not initialized.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    try {
      // Note: In a real app, you'd want a more secure way to create users from an admin panel,
      // likely using Firebase Admin SDK on a backend. This client-side approach is for demo purposes.
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const newUserPayload: Omit<AppUser, 'password'> = {
        id: user.uid,
        name: values.name,
        familyName: values.familyName,
        email: user.email!,
        role: values.role,
        faculty: values.faculty,
        department: values.department,
        startupAffiliation: values.startupAffiliation,
        status: 'active', // Admin-created users are active by default
        createdAt: new Date().toISOString(),
      };
      
      // Remove optional fields if they are empty
      Object.keys(newUserPayload).forEach(key => {
        const typedKey = key as keyof typeof newUserPayload;
        if (newUserPayload[typedKey] === undefined || newUserPayload[typedKey] === '') {
            delete newUserPayload[typedKey];
        }
      });

      await setDoc(doc(firestore, "users", user.uid), newUserPayload);
      
      toast({
        title: "User Created",
        description: `Account for ${values.email} has been created successfully.`,
        variant: "default",
      });
      router.push('/admin/users');
      
    } catch (error: any) {
       let message = "An unexpected error occurred.";
        if (error.code === 'auth/email-already-in-use') {
            message = "This email address is already in use by another account.";
        }
      toast({
        title: "User Creation Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Button asChild variant="outline" className="mb-6">
        <Link href="/admin/users">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to User Management
        </Link>
      </Button>
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Create New User Account</CardTitle>
          <CardDescription>
            Fill in the details to create a new user and assign them a role.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.name')}</FormLabel><FormControl><Input placeholder={t('registerForm.placeholder.name')} {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="familyName" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.familyName')}</FormLabel><FormControl><Input placeholder={t('registerForm.placeholder.familyName')} {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.email')}</FormLabel><FormControl><Input type="email" placeholder={t('registerForm.placeholder.email')} {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="password" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.password')}</FormLabel><FormControl><div className="relative"><Input type={showPassword ? "text" : "password"} placeholder={t('registerForm.placeholder.password')} {...field} /><Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 py-2" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff/> : <Eye/>}</Button></div></FormControl><FormDescription>{t('registerForm.description.password')}</FormDescription><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="confirmPassword" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.confirmPassword')}</FormLabel><FormControl><div className="relative"><Input type={showConfirmPassword ? "text" : "password"} placeholder={t('registerForm.placeholder.confirmPassword')} {...field} /><Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 py-2" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>{showConfirmPassword ? <EyeOff/> : <Eye/>}</Button></div></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="phoneNumber" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.phoneNumber')}</FormLabel><FormControl><Input type="tel" placeholder={t('registerForm.placeholder.phoneNumber')} {...field} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="role" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.role')}</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('registerForm.placeholder.role')} /></SelectTrigger></FormControl><SelectContent>{Object.values(UserRole).map((role) => (<SelectItem key={role} value={role}>{t(`registerForm.userRoles.${role.toLowerCase()}`)}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
              
              {(selectedRole && selectedRole !== UserRole.ENTERPRISE && selectedRole !== UserRole.ADMIN) && (
                <FormField control={form.control} name="faculty" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.faculty')}</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder={t('registerForm.placeholder.faculty')} /></SelectTrigger></FormControl><SelectContent>{FACULTY_OPTIONS.map((faculty) => (<SelectItem key={faculty.value} value={faculty.value}>{t(faculty.value) || faculty.label}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
              )}
              
              {selectedRole === UserRole.DEPARTMENT_CHIEF && (
                   <FormField control={form.control} name="department" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.department')}</FormLabel><FormControl><Input placeholder={t('registerForm.placeholder.department')} {...field} /></FormControl><FormMessage /></FormItem>)} />
              )}

              {selectedRole && [UserRole.STUDENT, UserRole.TEACHER, UserRole.ALUMNI, UserRole.ORGANIZER].includes(selectedRole) && (
                 <FormField control={form.control} name="startupAffiliation" render={({ field }) => (<FormItem><FormLabel>{t('registerForm.label.startupAffiliation')}</FormLabel><FormControl><Input placeholder={t('registerForm.placeholder.startupAffiliation')} {...field} /></FormControl><FormDescription>{t('registerForm.description.startupAffiliation')}</FormDescription><FormMessage /></FormItem>)} />
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating Account...</> : "Create User Account"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
