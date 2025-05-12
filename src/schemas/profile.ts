
import { z } from "zod";

// Schema for profile picture (can be kept if handled on the same page or separately)
export const profilePictureSchema = z.object({
  profilePicture: z.any().optional(),
});
export type ProfilePictureFormData = z.infer<typeof profilePictureSchema>;

// Password validation schema to be reused
const passwordValidation = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character");

// Schema for the change password form
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: passwordValidation,
  confirmNewPassword: passwordValidation,
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "New passwords don't match.",
  path: ["confirmNewPassword"], // Point error to confirmNewPassword field
});

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
