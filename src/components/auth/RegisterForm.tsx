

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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { registerSchema, type RegisterFormData } from "@/schemas/auth";
import { UserRole } from "@/types";
import { FACULTY_OPTIONS } from "@/constants";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import type { AppUser } from "@/types";
import { getStartupByName } from "@/data/startups";
import { addNotification } from "@/data/notifications";


export default function RegisterForm() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();
  const auth = useAuth();
  const firestore = useFirestore();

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
      registrationNumber: "",
      rank: "",
      specialization: "",
      academicYear: undefined,
      dob: "",
      pob: "",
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
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      let startupIdToAffiliate: string | undefined = undefined;
      let finalStartupAffiliationName = values.startupAffiliation;

      if (values.startupAffiliation && values.role !== UserRole.ENTERPRISE) {
        const existingStartup = await getStartupByName(values.startupAffiliation);
        if (!existingStartup) {
           toast({
                title: "Startup Not Found",
                description: `The startup "${values.startupAffiliation}" does not exist. Please double-check the name or have the founder create it first.`,
                variant: "destructive"
            });
           await user.delete(); // Rollback user creation
           setIsSubmitting(false);
           return;
        } else {
          startupIdToAffiliate = existingStartup.id;
          finalStartupAffiliationName = existingStartup.name;
        }
      }

      const newUserPayload: Omit<AppUser, 'password'> = {
        id: user.uid,
        name: values.name,
        familyName: values.familyName,
        email: user.email!,
        role: values.role,
        faculty: values.faculty,
        department: values.department,
        startupAffiliation: finalStartupAffiliationName,
        startupId: startupIdToAffiliate,
        registrationNumber: values.registrationNumber,
        rank: values.rank,
        specialization: values.specialization,
        academicYear: values.academicYear,
        dob: values.dob,
        pob: values.pob,
        status: 'pending_approval',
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
      
      // Notify admins
       addNotification(
        'admins', // Special ID for admin channel
        `New user "${values.name} ${values.familyName}" registered as a ${values.role} and is awaiting approval.`,
        '/admin/users'
      );


      toast({
        title: t('registerForm.toast.registrationSubmitted.title'),
        description: t('registerForm.toast.registrationSubmitted.description'),
        variant: "default",
      });
      form.reset();
      
    } catch (error: any) {
       let message = t('registerForm.toast.registrationFailed.description');
        if (error.code === 'auth/email-already-in-use') {
            message = "This email address is already in use by another account.";
        }
      toast({
        title: t('registerForm.toast.registrationFailed.title'),
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  const affiliationLabelKey = selectedRole === UserRole.ENTERPRISE ? 'registerForm.label.enterpriseName' : 'registerForm.label.startupAffiliation';
  const affiliationPlaceholderKey = selectedRole === UserRole.ENTERPRISE ? 'registerForm.placeholder.enterpriseName' : 'registerForm.placeholder.startupAffiliation';
  const affiliationDescriptionKey = selectedRole === UserRole.ENTERPRISE ? 'registerForm.description.enterpriseName' : 'registerForm.description.startupAffiliation';


  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
      <CardHeader className="text-center">
        <h1 className="text-3xl font-bold text-primary">{t('registerForm.title')}</h1>
        <p className="mt-2 text-lg text-foreground/80">{t('registerForm.description')}</p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('registerForm.label.name')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('registerForm.placeholder.name')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="familyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('registerForm.label.familyName')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('registerForm.placeholder.familyName')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
                  <FormDescription>
                    {t('registerForm.description.password')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('registerForm.label.confirmPassword')}</FormLabel>
                  <FormControl>
                     <div className="relative">
                      <Input 
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder={t('registerForm.placeholder.confirmPassword')}
                        {...field} 
                        className="pr-10 rtl:pl-10 rtl:pr-3"
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-0 rtl:right-auto"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('registerForm.label.phoneNumber')}</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder={t('registerForm.placeholder.phoneNumber')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('registerForm.label.role')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('registerForm.placeholder.role')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(UserRole)
                        .filter(role => ![UserRole.ADMIN, UserRole.FACULTY_HEADMASTER, UserRole.FACULTY_VICE_HEADMASTER, UserRole.COLLEGE_HEADMASTER, UserRole.COLLEGE_VICE_HEADMASTER].includes(role)) 
                        .map((role) => (
                        <SelectItem key={role} value={role}>
                          {t(`registerForm.userRoles.${role.toLowerCase()}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                   {selectedRole === UserRole.ALUMNI && (
                    <FormDescription>
                      {t('registerForm.description.alumni')}
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
             {(selectedRole && selectedRole !== UserRole.ENTERPRISE) && (
              <FormField
                control={form.control}
                name="faculty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('registerForm.label.faculty')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('registerForm.placeholder.faculty')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {FACULTY_OPTIONS.map((faculty) => (
                          <SelectItem key={faculty.value} value={faculty.value}>
                            {t(faculty.value) || faculty.label} 
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {selectedRole === UserRole.DEPARTMENT_CHIEF && (
                 <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('registerForm.label.department')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('registerForm.placeholder.department')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
            )}

            {selectedRole === UserRole.STUDENT && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="dob"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('registerForm.label.dob')}</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pob"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('registerForm.label.pob')}</FormLabel>
                          <FormControl>
                            <Input placeholder={t('registerForm.placeholder.pob')} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="registrationNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('registerForm.label.registrationNumber')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('registerForm.placeholder.registrationNumber')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="academicYear"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t('registerForm.label.academicYear')}</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('registerForm.placeholder.academicYear')} />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="first">{t('registerForm.academicYear.first')}</SelectItem>
                                    <SelectItem value="second">{t('registerForm.academicYear.second')}</SelectItem>
                                    <SelectItem value="third">{t('registerForm.academicYear.third')}</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                </>
            )}

            {(selectedRole === UserRole.TEACHER || selectedRole === UserRole.DEPARTMENT_CHIEF) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="rank"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('registerForm.label.rank')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('registerForm.placeholder.rank')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="specialization"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('registerForm.label.specialization')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('registerForm.placeholder.specialization')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

             {(selectedRole === UserRole.STUDENT || selectedRole === UserRole.TEACHER) && (
                 <FormField
                  control={form.control}
                  name="startupAffiliation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t(affiliationLabelKey)}</FormLabel>
                      <FormControl>
                        <Input placeholder={t(affiliationPlaceholderKey)} {...field} />
                      </FormControl>
                      <FormDescription>
                        {t(affiliationDescriptionKey)}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            )}
            
            <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin rtl:ml-2 rtl:mr-0" />
                  {t('registerForm.button.registering')}
                </>
              ) : (
                t('registerForm.button.createAccount')
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
