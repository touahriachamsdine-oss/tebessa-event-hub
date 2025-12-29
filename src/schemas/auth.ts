

import { z } from "zod";
import { UserRole } from "@/types";
import { FACULTY_OPTIONS } from "@/constants";

const passwordValidation = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character");

export const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  familyName: z.string().min(2, { message: "Family name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: passwordValidation,
  confirmPassword: passwordValidation,
  phoneNumber: z.string().min(10, { message: "Phone number must be at least 10 digits." }).regex(/^\+?[0-9\s-()]*$/, "Invalid phone number format."),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: "Please select a role."}) }),
  faculty: z.string().optional(),
  department: z.string().optional(),
  startupAffiliation: z.string().optional(),
  registrationNumber: z.string().optional(),
  rank: z.string().optional(),
  specialization: z.string().optional(),
  academicYear: z.enum(['first', 'second', 'third']).optional(),
  dob: z.string().optional(),
  pob: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match.",
  path: ["confirmPassword"],
}).refine((data) => {
    if (data.role === UserRole.ENTERPRISE) {
      return !!data.startupAffiliation && data.startupAffiliation.length >= 2;
    }
    return true;
}, {
    message: "Enterprise Name must be at least 2 characters.",
    path: ["startupAffiliation"],
}).refine((data) => {
    if (data.role && ![UserRole.ENTERPRISE, UserRole.ADMIN, UserRole.FACULTY_HEADMASTER, UserRole.FACULTY_VICE_HEADMASTER].includes(data.role)) {
        return !!data.faculty && data.faculty.length > 0 && FACULTY_OPTIONS.some(option => option.value === data.faculty);
    }
    return true;
}, {
    message: "Please select a faculty.",
    path: ["faculty"],
}).refine(data => {
    if (data.role === UserRole.STUDENT) {
        return !!data.registrationNumber && data.registrationNumber.length > 0;
    }
    return true;
}, {
    message: "Registration number is required for students.",
    path: ["registrationNumber"],
}).refine(data => {
    if (data.role === UserRole.TEACHER || data.role === UserRole.DEPARTMENT_CHIEF) {
        return !!data.rank && data.rank.length > 0;
    }
    return true;
}, {
    message: "Rank is required for this role.",
    path: ["rank"],
}).refine(data => {
    if (data.role === UserRole.TEACHER || data.role === UserRole.DEPARTMENT_CHIEF) {
        return !!data.specialization && data.specialization.length > 0;
    }
    return true;
}, {
    message: "Specialization is required for this role.",
    path: ["specialization"],
}).refine(data => {
    if (data.role === UserRole.DEPARTMENT_CHIEF) {
        return !!data.department && data.department.length > 0;
    }
    return true;
}, {
    message: "Department is required for Department Chiefs.",
    path: ["department"],
}).refine(data => {
    if (data.role === UserRole.STUDENT) {
        return !!data.academicYear;
    }
    return true;
}, {
    message: "Academic year is required for students.",
    path: ["academicYear"],
}).refine(data => {
    if (data.role === UserRole.STUDENT) {
        return !!data.dob && data.dob.length > 0;
    }
    return true;
}, {
    message: "Date of birth is required for students.",
    path: ["dob"],
}).refine(data => {
    if (data.role === UserRole.STUDENT) {
        return !!data.pob && data.pob.length > 0;
    }
    return true;
}, {
    message: "Place of birth is required for students.",
    path: ["pob"],
});


export type RegisterFormData = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
