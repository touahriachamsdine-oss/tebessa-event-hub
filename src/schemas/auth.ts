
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
  startupAffiliation: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match.",
  path: ["confirmPassword"],
}).refine((data) => {
    if (data.role === UserRole.ENTERPRISE) {
      // For enterprise, startupAffiliation (as Enterprise Name) is required.
      return !!data.startupAffiliation && data.startupAffiliation.length >= 2;
    }
    return true;
}, {
    message: "Enterprise Name must be at least 2 characters.",
    path: ["startupAffiliation"],
}).refine((data) => {
    if (data.role !== UserRole.ENTERPRISE) {
        // For non-enterprise roles, faculty is required.
        return !!data.faculty && data.faculty.length > 0 && FACULTY_OPTIONS.some(option => option.value === data.faculty);
    }
    return true;
}, {
    message: "Please select a faculty.",
    path: ["faculty"],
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
