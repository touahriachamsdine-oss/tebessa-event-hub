
import { z } from "zod";

export const startupProfileSchema = z.object({
  description: z.string().min(10, { message: "Description must be at least 10 characters." }).max(1000, { message: "Description must be less than 1000 characters."}),
  website: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  photoUrls: z.array(
      z.string().url({ message: "Each photo URL must be a valid URL." }).or(z.literal(''))
    ).max(5, { message: "You can add a maximum of 5 photo URLs." }).optional(),
});

export type StartupProfileFormData = z.infer<typeof startupProfileSchema>;

export const startupSubmissionSchema = z.object({
  name: z.string().min(3, { message: "Startup name must be at least 3 characters." }).max(50, { message: "Startup name must be less than 50 characters."}),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }).max(1500, { message: "Description cannot exceed 1500 characters."}),
  website: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  photoUrls: z.array(
    z.object({
      value: z.string().url({ message: "Each photo URL must be a valid URL." })
    })
  ).max(5, "You can add a maximum of 5 photos.").optional(),
  department: z.string().min(1, "Department is required."),
  projectType: z.enum(['classic', 'startup'], { required_error: "Project type is required." }),
  studentIds: z.array(z.string().email("Please enter a valid email for each student.")).min(1, "At least one student email is required.").max(6, "You can add a maximum of 6 students."),
  teacherIds: z.array(z.string().email("Please enter a valid email for each professor.")).min(1, "At least one professor email is required."),
});

export type StartupSubmissionFormData = z.infer<typeof startupSubmissionSchema>;
