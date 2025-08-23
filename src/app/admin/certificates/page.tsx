
"use client";

import React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Award, PlusCircle, Trash2, ArrowLeft, Users, User, Briefcase, BookOpen, GraduationCap, Building } from "lucide-react";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { certificateFormSchema, type CertificateFormData } from '@/schemas/certificate';
import { FACULTY_OPTIONS } from '@/constants';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CalendarIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

export default function GenerateCertificatePage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<CertificateFormData>({
    resolver: zodResolver(certificateFormSchema),
    defaultValues: {
      certificateNumber: "50/ح.أ.ج.ش.ع.ت/2025",
      signatoryName: "د. سوداني محمد الصالح",
      incubatorManagerOf: "جامعة الشهيد الشيخ العربي التبسي",
      incubatorAddress: "جامعة الشهيد الشيخ العربي التبسي، طريق قسنطينة تبسة 12002",
      incubatorLabelNumber: "2903233074",
      labelDeliveryDate: "30 مارس 2023",
      students: [{ fullName: "", dob: "", pob: "", registrationNumber: "", academicLevel: "ليسانس 3", specialization: "هندسة نظم المعلومات و البرمجيات", faculty: "كلية العلوم الدقيقة و علوم الطبيعة و الحياة" }],
      supervisors: [{ fullName: "", rank: "أستاذ محاضر أ", specialization: "SI", faculty: "كلية العلوم الدقيقة و علوم الطبيعة و الحياة" }],
      projectName: "",
      academicYear: "2024/2025",
      issuePlace: "تبسة",
      issueDate: new Date(),
    },
  });

  const { fields: studentFields, append: appendStudent, remove: removeStudent } = useFieldArray({
    control: form.control,
    name: "students",
  });

  const { fields: supervisorFields, append: appendSupervisor, remove: removeSupervisor } = useFieldArray({
    control: form.control,
    name: "supervisors",
  });

  const onSubmit = async (values: CertificateFormData) => {
    setIsSubmitting(true);
    try {
      const certificateData = {
          ...values,
          issueDate: format(values.issueDate, "yyyy/MM/dd"),
      };
      // In a real app, you'd send this to a backend.
      // For demo, we store in localStorage to pass to the view page.
      localStorage.setItem('certificateDataForPrinting', JSON.stringify(certificateData));
      
      toast({
        title: "Certificate Data Ready",
        description: "Redirecting to the printable certificate view.",
      });

      router.push('/admin/certificates/view');

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 animate-fade-in">
        <Button asChild variant="outline" className="mb-6">
            <Link href="/admin">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Admin
            </Link>
        </Button>
      <Card className="shadow-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Award className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">Generate Incubation Certificate</CardTitle>
              <CardDescription>Fill in the details to generate the certificate.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-8">
              
              {/* Certificate Header Info */}
              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="text-lg font-medium text-primary flex items-center"><Building className="mr-2 h-5 w-5" /> Incubator & Certificate Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="certificateNumber" render={({ field }) => (<FormItem><FormLabel>Certificate Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="signatoryName" render={({ field }) => (<FormItem><FormLabel>Signatory Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="incubatorManagerOf" render={({ field }) => (<FormItem><FormLabel>Incubator Manager Of</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="incubatorAddress" render={({ field }) => (<FormItem><FormLabel>Incubator Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="incubatorLabelNumber" render={({ field }) => (<FormItem><FormLabel>Incubator Label Number (optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="labelDeliveryDate" render={({ field }) => (<FormItem><FormLabel>Label Delivery Date</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
              </div>

              {/* Students Section */}
              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="text-lg font-medium text-primary flex items-center"><Users className="mr-2 h-5 w-5" /> Student Information</h3>
                {studentFields.map((field, index) => (
                  <div key={field.id} className="p-3 border rounded-md space-y-3 relative">
                     <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => removeStudent(index)}><Trash2 className="h-4 w-4" /></Button>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField control={form.control} name={`students.${index}.fullName`} render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`students.${index}.dob`} render={({ field }) => (<FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input {...field} placeholder="YYYY/MM/DD" /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`students.${index}.pob`} render={({ field }) => (<FormItem><FormLabel>Place of Birth</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`students.${index}.registrationNumber`} render={({ field }) => (<FormItem><FormLabel>Registration Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`students.${index}.academicLevel`} render={({ field }) => (<FormItem><FormLabel>Academic Level</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`students.${index}.specialization`} render={({ field }) => (<FormItem><FormLabel>Specialization</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                         <FormField control={form.control} name={`students.${index}.faculty`} render={({ field: selectField }) => (
                            <FormItem><FormLabel>Faculty</FormLabel>
                                <Select onValueChange={selectField.onChange} value={selectField.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select Faculty" /></SelectTrigger></FormControl>
                                <SelectContent>{FACULTY_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.label}>{opt.label}</SelectItem>)}</SelectContent>
                                </Select>
                            <FormMessage />
                          </FormItem>
                         )} />
                     </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendStudent({ fullName: "", dob: "", pob: "", registrationNumber: "", academicLevel: "ليسانس 3", specialization: "هندسة نظم المعلومات و البرمجيات", faculty: "كلية العلوم الدقيقة و علوم الطبيعة و الحياة" })}><PlusCircle className="mr-2 h-4 w-4" /> Add Student</Button>
              </div>

              {/* Supervisors Section */}
              <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="text-lg font-medium text-primary flex items-center"><User className="mr-2 h-5 w-5" /> Supervisor Information</h3>
                {supervisorFields.map((field, index) => (
                  <div key={field.id} className="p-3 border rounded-md space-y-3 relative">
                     <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => removeSupervisor(index)}><Trash2 className="h-4 w-4" /></Button>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField control={form.control} name={`supervisors.${index}.fullName`} render={({ field }) => (<FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`supervisors.${index}.rank`} render={({ field }) => (<FormItem><FormLabel>Rank</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`supervisors.${index}.specialization`} render={({ field }) => (<FormItem><FormLabel>Specialization</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField control={form.control} name={`supervisors.${index}.faculty`} render={({ field: selectField }) => (
                           <FormItem><FormLabel>Faculty</FormLabel>
                                <Select onValueChange={selectField.onChange} value={selectField.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select Faculty" /></SelectTrigger></FormControl>
                                <SelectContent>{FACULTY_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.label}>{opt.label}</SelectItem>)}</SelectContent>
                                </Select>
                            <FormMessage />
                          </FormItem>
                         )} />
                     </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendSupervisor({ fullName: "", rank: "أستاذ محاضر أ", specialization: "SI", faculty: "كلية العلوم الدقيقة و علوم الطبيعة و الحياة" })}><PlusCircle className="mr-2 h-4 w-4" /> Add Supervisor</Button>
              </div>

              {/* Project Info */}
              <div className="space-y-4 p-4 border rounded-lg">
                 <h3 className="text-lg font-medium text-primary flex items-center"><Briefcase className="mr-2 h-5 w-5" /> Project Information</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="projectName" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Project Name</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="academicYear" render={({ field }) => (<FormItem><FormLabel>Academic Year</FormLabel><FormControl><Input {...field} placeholder="YYYY/YYYY" /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="issuePlace" render={({ field }) => (<FormItem><FormLabel>Place of Issue</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField
                      control={form.control}
                      name="issueDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Date of Issue</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 </div>
              </div>


            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : "Generate Certificate"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
