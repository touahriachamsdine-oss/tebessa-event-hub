
import { z } from "zod";
import { FACULTY_OPTIONS } from "@/constants";

const studentInfoSchema = z.object({
  fullName: z.string().min(3, "Full name is required."),
  dob: z.string().min(1, "Date of birth is required."),
  pob: z.string().min(1, "Place of birth is required."),
  registrationNumber: z.string().min(1, "Registration number is required."),
  academicLevel: z.string().min(1, "Academic level is required."),
  specialization: z.string().min(1, "Specialization is required."),
  faculty: z.string().min(1, "Faculty is required.").refine(
    (value) => FACULTY_OPTIONS.some(option => option.label === value),
    { message: "Invalid faculty selected." }
  ),
});

const supervisorInfoSchema = z.object({
  fullName: z.string().min(3, "Full name is required."),
  rank: z.string().min(1, "Rank is required."),
  specialization: z.string().min(1, "Specialization is required."),
  faculty: z.string().min(1, "Faculty is required.").refine(
    (value) => FACULTY_OPTIONS.some(option => option.label === value),
    { message: "Invalid faculty selected." }
  ),
});

export const certificateFormSchema = z.object({
  certificateNumber: z.string().min(1, "Certificate number is required."),
  signatoryName: z.string().min(3, "Signatory name is required."),
  incubatorManagerOf: z.string().min(3, "This field is required."),
  incubatorAddress: z.string().min(10, "Incubator address is required."),
  incubatorLabelNumber: z.string().optional(),
  labelDeliveryDate: z.string().min(1, "Label delivery date is required."),
  students: z.array(studentInfoSchema).min(1, "At least one student is required."),
  supervisors: z.array(supervisorInfoSchema).min(1, "At least one supervisor is required."),
  projectName: z.string().min(10, "Project name is required."),
  academicYear: z.string().regex(/^\d{4}\/\d{4}$/, "Academic year must be in YYYY/YYYY format."),
  issueDate: z.date({ required_error: "Issue date is required." }),
  issuePlace: z.string().min(1, "Place of issue is required."),
});

export type CertificateFormData = z.infer<typeof certificateFormSchema>;
